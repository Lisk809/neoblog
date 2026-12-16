<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { Component } from 'vue'
import { stringify as stringifyYaml } from 'yaml'
import {
  Bold,
  Check,
  Code,
  Copy,
  Download,
  Eye,
  FolderOpen,
  Heading2,
  Image,
  Italic,
  Link,
  List,
  ListOrdered,
  Minus,
  Pencil,
  Plus,
  Quote,
  Save,
  Trash2,
  X,
} from 'lucide-vue-next'
import ArticleProse from '../components/ArticleProse.vue'
import { renderMarkdown } from '../lib/markdown'
import type { TocItem } from '../lib/markdown'
import { countWords, copyText, escapeHtml, readStore, slugifyTitle, writeStore } from '../lib/utils'
import type { WordStats } from '../lib/utils'
import { categories, categoryMap, getCategory } from '../data/site'
import type { CategoryKey } from '../data/site'
import { lockScroll } from '../composables/useScrollLock'

interface StudioForm {
  title: string
  category: CategoryKey
  date: string
  tags: string
  cover: string
  excerpt: string
  body: string
}

interface Draft {
  id: string
  title: string
  updatedAt: number
  form: StudioForm
}

interface StudioSession {
  form: StudioForm
  draftId: string | null
  updatedAt: number
}

interface ToolButton {
  key: string
  label: string
  icon: Component
  run: () => void
}

const SESSION_KEY = 'neoblog:studio-session'
const DRAFTS_KEY = 'neoblog:drafts'

const pad2 = (n: number): string => String(n).padStart(2, '0')

function todayISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

const DEFAULT_BODY = [
  '## 开头',
  '',
  '这是写作台里的示例手稿。左边用 Markdown 写，右边会实时渲染成文章的样子——连代码高亮都和正式文章一致。',
  '',
  '> 留一点余白，读的人才能走进来。',
  '',
  '### 可以试试这些',
  '',
  '- **加粗**、*斜体*、[链接](https://example.com) 与 `行内代码`',
  '- 工具栏按钮可以快速插入小标题、引用、代码块与列表',
  '- 按 `Tab` 缩进；按 `⌘/Ctrl + S` 保存到草稿箱',
  '',
  '```js',
  'const margin = (text) => `  ${text}  `',
  'console.log(margin("余白"))',
  '```',
  '',
  '| 声部 | 关键词 |',
  '| --- | --- |',
  '| 代码 | Vite · Vue · TypeScript |',
  '| 诗文 | 留白 · 句读 |',
  '',
  '一段带脚注的句子[^1]。',
  '',
  '[^1]: 脚注也会被正确渲染。',
  '',
  '',
].join('\n')

function createDefaultForm(): StudioForm {
  return {
    title: '未命名手稿',
    category: 'code',
    date: todayISO(),
    tags: '',
    cover: '',
    excerpt: '',
    body: DEFAULT_BODY,
  }
}

function isCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(categoryMap, value)
}

function normalizeForm(raw: unknown): StudioForm | null {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as Record<string, unknown>
  const base = createDefaultForm()
  return {
    title: typeof data.title === 'string' ? data.title : base.title,
    category: isCategoryKey(data.category) ? data.category : base.category,
    date: typeof data.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : base.date,
    tags: typeof data.tags === 'string' ? data.tags : '',
    cover: typeof data.cover === 'string' ? data.cover : '',
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    body: typeof data.body === 'string' ? data.body : '',
  }
}

function normalizeDraft(raw: unknown): Draft | null {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as Record<string, unknown>
  const form = normalizeForm(data.form)
  if (!form) return null
  return {
    id: typeof data.id === 'string' && data.id ? data.id : `draft-${Date.now()}`,
    title: typeof data.title === 'string' && data.title ? data.title : form.title,
    updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
    form,
  }
}

/* ---------- 状态 ---------- */
const form = reactive<StudioForm>(createDefaultForm())
const currentDraftId = ref<string | null>(null)
const savedAt = ref(0)
const dirty = ref(false)
const drafts = ref<Draft[]>([])
const drawerOpen = ref(false)
const pane = ref<'edit' | 'preview'>('edit')
const copiedMd = ref(false)
const toast = ref('')

let applying = false
let sessionTimer: number | null = null
let previewTimer: number | null = null
let toastTimer: number | null = null
let copiedTimer: number | null = null
let renderToken = 0
let unlockDrawer: (() => void) | null = null

function snapshotForm(): StudioForm {
  return {
    title: form.title,
    category: form.category,
    date: form.date,
    tags: form.tags,
    cover: form.cover,
    excerpt: form.excerpt,
    body: form.body,
  }
}

/* ---------- 恢复会话与草稿 ---------- */
function restoreSession(): void {
  const stored = readStore<unknown>(SESSION_KEY, null)
  if (!stored || typeof stored !== 'object') return
  const data = stored as Record<string, unknown>
  const restored = normalizeForm(data.form)
  if (restored) Object.assign(form, restored)
  if (typeof data.draftId === 'string') currentDraftId.value = data.draftId
  if (typeof data.updatedAt === 'number') savedAt.value = data.updatedAt
}

function loadDrafts(): void {
  const stored = readStore<unknown>(DRAFTS_KEY, [])
  if (!Array.isArray(stored)) return
  drafts.value = stored.map(normalizeDraft).filter((d): d is Draft => d !== null)
}

restoreSession()
loadDrafts()

function persistDrafts(): void {
  writeStore(DRAFTS_KEY, drafts.value)
}

function persistSession(): void {
  const session: StudioSession = {
    form: snapshotForm(),
    draftId: currentDraftId.value,
    updatedAt: Date.now(),
  }
  writeStore(SESSION_KEY, session)
  savedAt.value = session.updatedAt
}

/* ---------- 提示 ---------- */
function showToast(message: string): void {
  toast.value = message
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toast.value = ''
  }, 2200)
}

/* ---------- 预览渲染 ---------- */
const previewHtml = ref('')
const previewToc = ref<TocItem[]>([])
const rendering = ref(false)

const stats = computed<WordStats>(() => countWords(form.body))
const hasContent = computed(() => form.body.trim().length > 0)

async function runPreview(token: number): Promise<void> {
  const source = form.body
  try {
    const result = await renderMarkdown(source)
    if (token !== renderToken) return
    previewHtml.value = result.html
    previewToc.value = result.toc
  } catch (err) {
    if (token !== renderToken) return
    previewHtml.value = `<p>预览渲染失败：${escapeHtml(err instanceof Error ? err.message : String(err))}</p>`
    previewToc.value = []
  } finally {
    if (token === renderToken) rendering.value = false
  }
}

function schedulePreview(): void {
  if (previewTimer) window.clearTimeout(previewTimer)
  rendering.value = true
  const token = ++renderToken
  previewTimer = window.setTimeout(() => {
    void runPreview(token)
  }, 320)
}

watch(
  form,
  () => {
    if (!applying) dirty.value = true
    if (sessionTimer) window.clearTimeout(sessionTimer)
    sessionTimer = window.setTimeout(persistSession, 700)
  },
  { deep: true },
)

watch(
  () => form.body,
  () => schedulePreview(),
)

rendering.value = true
void runPreview(++renderToken)

/* ---------- 草稿箱 ---------- */
function formatTime(ts: number): string {
  if (!ts) return '尚未保存'
  const d = new Date(ts)
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function timeOnly(ts: number): string {
  const d = new Date(ts)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function wordCountOf(draft: Draft): number {
  return countWords(draft.form.body).count
}

function excerptOf(draft: Draft): string {
  const plain = draft.form.body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_~`()[\]!-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!plain) return '（空白手稿）'
  return plain.length > 56 ? `${plain.slice(0, 56)}…` : plain
}

function saveDraft(): void {
  const title = form.title.trim() || '未命名手稿'
  const id = currentDraftId.value || `draft-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  const draft: Draft = { id, title, updatedAt: Date.now(), form: snapshotForm() }
  drafts.value = [draft, ...drafts.value.filter((d) => d.id !== id)]
  currentDraftId.value = id
  persistDrafts()
  dirty.value = false
  if (sessionTimer) window.clearTimeout(sessionTimer)
  persistSession()
  showToast(`草稿《${title}》已保存`)
}

function loadDraft(draft: Draft): void {
  if (dirty.value && !window.confirm('当前手稿有未保存的修改，确定要打开这份草稿吗？')) return
  applying = true
  Object.assign(form, { ...draft.form })
  currentDraftId.value = draft.id
  dirty.value = false
  savedAt.value = draft.updatedAt
  pane.value = 'edit'
  nextTick(() => {
    applying = false
  })
  drawerOpen.value = false
  showToast(`已载入草稿《${draft.title}》`)
}

function deleteDraft(id: string): void {
  drafts.value = drafts.value.filter((d) => d.id !== id)
  persistDrafts()
  if (currentDraftId.value === id) {
    currentDraftId.value = null
    dirty.value = true
  }
  showToast('草稿已删除')
}

function newDraft(): void {
  if (dirty.value && !window.confirm('当前手稿有未保存的修改，确定要新建吗？')) return
  applying = true
  Object.assign(form, createDefaultForm())
  currentDraftId.value = null
  dirty.value = false
  savedAt.value = 0
  pane.value = 'edit'
  nextTick(() => {
    applying = false
  })
  showToast('新建了一份空白手稿')
}

watch(drawerOpen, (open) => {
  if (open) {
    if (!unlockDrawer) unlockDrawer = lockScroll()
  } else if (unlockDrawer) {
    unlockDrawer()
    unlockDrawer = null
  }
})

/* ---------- 编辑器工具栏 ---------- */
const textareaRef = ref<HTMLTextAreaElement | null>(null)

function replaceRange(start: number, end: number, text: string, selectFrom?: number, selectTo?: number): void {
  const value = form.body
  form.body = value.slice(0, start) + text + value.slice(end)
  const from = start + (selectFrom ?? text.length)
  const to = start + (selectTo ?? text.length)
  nextTick(() => {
    const ta = textareaRef.value
    if (!ta) return
    ta.focus()
    ta.setSelectionRange(from, to)
  })
}

function wrapSelection(before: string, after: string, placeholder: string): void {
  const el = textareaRef.value
  if (!el) return
  const start = el.selectionStart
  const end = el.selectionEnd
  const selected = form.body.slice(start, end)
  const inner = selected || placeholder
  replaceRange(start, end, `${before}${inner}${after}`, before.length, before.length + inner.length)
}

function insertBlock(before: string, after: string, placeholder: string): void {
  const el = textareaRef.value
  if (!el) return
  const start = el.selectionStart
  const end = el.selectionEnd
  const value = form.body
  const prefix = start > 0 && value[start - 1] !== '\n' ? `\n${before}` : before
  const selected = value.slice(start, end)
  const inner = selected || placeholder
  const from = start + prefix.length
  replaceRange(start, end, `${prefix}${inner}${after}`, from, from + inner.length)
}

const tools: ToolButton[] = [
  { key: 'h2', label: '小标题', icon: Heading2, run: () => insertBlock('## ', '\n', '小标题') },
  { key: 'bold', label: '加粗', icon: Bold, run: () => wrapSelection('**', '**', '加粗文字') },
  { key: 'italic', label: '斜体', icon: Italic, run: () => wrapSelection('*', '*', '斜体文字') },
  { key: 'quote', label: '引用', icon: Quote, run: () => insertBlock('> ', '\n', '引用一句话') },
  { key: 'code', label: '代码块', icon: Code, run: () => insertBlock('```ts\n', '\n```\n', '// 在这里写代码') },
  { key: 'link', label: '链接', icon: Link, run: () => wrapSelection('[', '](https://)', '链接文字') },
  { key: 'image', label: '图片', icon: Image, run: () => wrapSelection('![', '](图片地址 "图注")', '图片描述') },
  { key: 'list', label: '无序列表', icon: List, run: () => insertBlock('- ', '\n', '列表项') },
  { key: 'olist', label: '有序列表', icon: ListOrdered, run: () => insertBlock('1. ', '\n', '列表项') },
  { key: 'hr', label: '分隔线', icon: Minus, run: () => insertBlock('---\n', '', '') },
]

function onTextareaKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Tab' || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return
  const el = textareaRef.value
  if (!el) return
  event.preventDefault()
  replaceRange(el.selectionStart, el.selectionEnd, '  ', 2, 2)
}

/* ---------- 复制与导出 ---------- */
function buildMarkdown(): string {
  const tags = form.tags
    .split(/[,，]/)
    .map((t) => t.trim().replace(/^#/, ''))
    .filter(Boolean)
  const frontmatter: Record<string, unknown> = {
    title: form.title.trim() || '未命名手稿',
    date: form.date || todayISO(),
    category: form.category,
  }
  if (tags.length) frontmatter.tags = tags
  if (form.cover.trim()) frontmatter.cover = form.cover.trim()
  if (form.excerpt.trim()) frontmatter.excerpt = form.excerpt.trim()
  return `---\n${stringifyYaml(frontmatter, { lineWidth: 0 }).trimEnd()}\n---\n\n${form.body.trim()}\n`
}

async function copyMarkdown(): Promise<void> {
  const ok = await copyText(buildMarkdown())
  if (!ok) {
    showToast('复制失败，请手动选择文本复制')
    return
  }
  copiedMd.value = true
  showToast('Markdown 已复制到剪贴板')
  if (copiedTimer) window.clearTimeout(copiedTimer)
  copiedTimer = window.setTimeout(() => {
    copiedMd.value = false
  }, 1800)
}

function exportMarkdown(): void {
  const blob = new Blob([buildMarkdown()], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${slugifyTitle(form.title) || 'draft'}.md`
  a.click()
  URL.revokeObjectURL(url)
  showToast('已导出 .md 文件')
}

function categoryLabel(key: CategoryKey): string {
  return getCategory(key).label
}

/* ---------- 键盘与生命周期 ---------- */
function onWindowKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    saveDraft()
  }
}

onMounted(() => window.addEventListener('keydown', onWindowKeydown))

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onWindowKeydown)
  if (sessionTimer) window.clearTimeout(sessionTimer)
  if (previewTimer) window.clearTimeout(previewTimer)
  if (toastTimer) window.clearTimeout(toastTimer)
  if (copiedTimer) window.clearTimeout(copiedTimer)
  if (unlockDrawer) {
    unlockDrawer()
    unlockDrawer = null
  }
})
</script>

<template>
  <div class="page studio-view">
    <header class="page-head">
      <div class="container page-head__inner">
        <p class="eyebrow page-head__eyebrow">Studio · 写作台</p>
        <h1 class="page-head__title">落笔<span class="hand">之前</span></h1>
        <p class="page-head__desc">
          一个只属于本机的 Markdown 写作台：左边写，右边实时预览，连 Shiki 代码高亮都和正式文章一模一样。
          草稿只存在这台设备里，放心写。
        </p>
      </div>
      <span class="page-head__watermark" aria-hidden="true">Studio</span>
    </header>

    <div class="studio-topbar">
      <div class="container studio-topbar__inner">
        <div class="studio-state">
          <span class="studio-state__dot" :class="{ 'is-dirty': dirty }" aria-hidden="true"></span>
          <span class="studio-state__text">{{ dirty ? '有未归档的修改' : '当前手稿已归档' }}</span>
          <span class="studio-state__time">{{ savedAt ? `本机暂存 · ${timeOnly(savedAt)}` : '尚未保存' }}</span>
        </div>
        <div class="studio-actions">
          <button type="button" class="btn btn--ghost btn--sm" @click="newDraft">
            <Plus :size="14" :stroke-width="1.8" /> 新建
          </button>
          <button type="button" class="btn btn--ghost btn--sm" @click="drawerOpen = true">
            <FolderOpen :size="14" :stroke-width="1.7" /> 草稿箱
            <span v-if="drafts.length" class="studio-badge">{{ drafts.length }}</span>
          </button>
          <button type="button" class="btn btn--ghost btn--sm" @click="copyMarkdown">
            <Check v-if="copiedMd" :size="14" :stroke-width="1.8" />
            <Copy v-else :size="14" :stroke-width="1.7" />
            {{ copiedMd ? '已复制' : '复制 Markdown' }}
          </button>
          <button type="button" class="btn btn--ghost btn--sm" @click="exportMarkdown">
            <Download :size="14" :stroke-width="1.7" /> 导出 .md
          </button>
          <button type="button" class="btn btn--accent btn--sm" @click="saveDraft">
            <Save :size="14" :stroke-width="1.7" /> 保存草稿
          </button>
        </div>
      </div>
    </div>

    <section class="container studio-meta" aria-label="文章信息">
      <label class="field field--title">
        <span class="field__label">标题 <i>Title</i></span>
        <input v-model="form.title" type="text" maxlength="60" placeholder="给这篇手稿起个名字" />
      </label>
      <label class="field">
        <span class="field__label">声部 <i>Category</i></span>
        <select v-model="form.category">
          <option v-for="c in categories" :key="c.key" :value="c.key">{{ c.numeral }} · {{ c.label }} {{ c.en }}</option>
        </select>
      </label>
      <label class="field">
        <span class="field__label">日期 <i>Date</i></span>
        <input v-model="form.date" type="date" />
      </label>
      <label class="field">
        <span class="field__label">标签 <i>Tags</i></span>
        <input v-model="form.tags" type="text" placeholder="用逗号分隔：Vite, CSS" />
      </label>
      <label class="field">
        <span class="field__label">封面 <i>Cover</i></span>
        <input v-model="form.cover" type="text" placeholder="/photos/desk.webp" />
      </label>
      <label class="field field--excerpt">
        <span class="field__label">摘要 <i>Excerpt</i></span>
        <textarea
          v-model="form.excerpt"
          rows="2"
          placeholder="一两句话，留在文章列表里（留空会自动从正文截取）"
        ></textarea>
      </label>
    </section>

    <section class="container studio-editor" aria-label="Markdown 编辑器">
      <div class="studio-mobile-tabs" role="tablist" aria-label="切换编辑与预览">
        <button
          type="button"
          role="tab"
          :aria-selected="pane === 'edit'"
          :class="{ 'is-active': pane === 'edit' }"
          @click="pane = 'edit'"
        >
          <Pencil :size="13" :stroke-width="1.7" /> 编辑
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="pane === 'preview'"
          :class="{ 'is-active': pane === 'preview' }"
          @click="pane = 'preview'"
        >
          <Eye :size="13" :stroke-width="1.7" /> 预览
        </button>
      </div>

      <div class="studio-panes" :class="{ 'is-mobile-preview': pane === 'preview' }">
        <div class="studio-pane studio-pane--edit">
          <div class="studio-pane__head">
            <span class="studio-pane__title"><Pencil :size="13" :stroke-width="1.7" /> Markdown</span>
            <span class="studio-pane__meta">{{ stats.count }} 字 · 约 {{ stats.minutes }} 分钟</span>
          </div>
          <div class="studio-toolbar" role="toolbar" aria-label="Markdown 工具栏">
            <button
              v-for="tool in tools"
              :key="tool.key"
              type="button"
              class="studio-tool"
              :title="tool.label"
              :aria-label="tool.label"
              @click="tool.run()"
            >
              <component :is="tool.icon" :size="15" :stroke-width="1.7" />
            </button>
          </div>
          <textarea
            ref="textareaRef"
            v-model="form.body"
            class="studio-textarea"
            spellcheck="false"
            aria-label="Markdown 正文"
            placeholder="在这里写下你的手稿…"
            @keydown="onTextareaKeydown"
          ></textarea>
        </div>

        <div class="studio-pane studio-pane--preview">
          <div class="studio-pane__head">
            <span class="studio-pane__title"><Eye :size="13" :stroke-width="1.7" /> 预览</span>
            <span class="studio-pane__meta">
              <template v-if="rendering">渲染中…</template>
              <template v-else>实时渲染 · {{ previewToc.length }} 个小标题</template>
            </span>
          </div>
          <div class="studio-preview" :data-cat="form.category">
            <ArticleProse v-if="hasContent" :html="previewHtml" :category="form.category" />
            <div v-else class="studio-preview__empty">
              <p>这里还是一片余白。</p>
              <span>在左边写点什么，它就会出现在这里。</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <Teleport to="body">
      <Transition name="drawer">
        <div v-if="drawerOpen" class="drafts-overlay" @mousedown.self="drawerOpen = false">
          <aside class="drafts" role="dialog" aria-modal="true" aria-label="草稿箱">
            <header class="drafts__head">
              <div>
                <p class="eyebrow">Drafts · 草稿箱</p>
                <h2 class="drafts__title">本机草稿 <span>{{ drafts.length }}</span></h2>
              </div>
              <button type="button" class="icon-btn" aria-label="关闭草稿箱" @click="drawerOpen = false">
                <X :size="18" :stroke-width="1.7" />
              </button>
            </header>

            <div v-if="drafts.length" class="drafts__list">
              <article
                v-for="d in drafts"
                :key="d.id"
                class="draft-item"
                :class="{ 'is-current': d.id === currentDraftId }"
              >
                <button type="button" class="draft-item__main" @click="loadDraft(d)">
                  <span class="draft-item__title">{{ d.title }}</span>
                  <span class="draft-item__meta">
                    {{ formatTime(d.updatedAt) }} · {{ wordCountOf(d) }} 字 · {{ categoryLabel(d.form.category) }}
                  </span>
                  <span class="draft-item__excerpt">{{ excerptOf(d) }}</span>
                </button>
                <button
                  type="button"
                  class="icon-btn draft-item__del"
                  :aria-label="`删除草稿《${d.title}》`"
                  title="删除草稿"
                  @click="deleteDraft(d.id)"
                >
                  <Trash2 :size="15" :stroke-width="1.7" />
                </button>
              </article>
            </div>
            <div v-else class="drafts__empty">
              <FolderOpen :size="32" :stroke-width="1.3" />
              <p>草稿箱还是空的</p>
              <span>点上方「保存草稿」，手稿就会收在这里。</span>
            </div>

            <footer class="drafts__foot">
              草稿只保存在这台设备的浏览器里（localStorage），不会上传到任何地方。
            </footer>
          </aside>
        </div>
      </Transition>
    </Teleport>

    <Teleport to="body">
      <Transition name="toast">
        <div v-if="toast" class="studio-toast" role="status">{{ toast }}</div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.page-head__title .hand {
  margin: 0 0.04em;
  font-size: 1.12em;
  font-weight: 400;
  color: var(--accent);
}

/* ---------- 顶栏 ---------- */
.studio-topbar {
  position: sticky;
  top: var(--header-h);
  z-index: 40;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}
.studio-topbar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 18px;
  padding-top: 11px;
  padding-bottom: 11px;
}
.studio-state {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-muted);
}
.studio-state__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4e9a7a;
  box-shadow: 0 0 0 3px color-mix(in srgb, #4e9a7a 20%, transparent);
}
.studio-state__dot.is-dirty {
  background: var(--gold);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--gold) 22%, transparent);
}
.studio-state__text {
  color: var(--ink-soft);
}
.studio-state__time {
  color: var(--ink-faint);
}
.studio-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.studio-badge {
  display: inline-grid;
  place-items: center;
  min-width: 17px;
  height: 17px;
  margin-left: 2px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--accent);
  color: var(--accent-ink);
  font-family: var(--font-mono);
  font-size: 9px;
  line-height: 1;
}

/* ---------- 元信息 ---------- */
.studio-meta {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px 16px;
  padding-top: clamp(20px, 3vw, 32px);
}
.field {
  grid-column: span 2;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.field--title {
  grid-column: span 4;
}
.field--excerpt {
  grid-column: 1 / -1;
}
.field__label {
  display: flex;
  align-items: baseline;
  gap: 7px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-muted);
}
.field__label i {
  font-style: normal;
  font-weight: 400;
  font-size: 8.5px;
  letter-spacing: 0.14em;
  color: var(--ink-faint);
}
.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  outline: none;
  background: var(--bg-elevated);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 13px;
  line-height: 1.6;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.field input::placeholder,
.field textarea::placeholder {
  color: var(--ink-faint);
}
.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: color-mix(in srgb, var(--accent) 60%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 12%, transparent);
}
.field textarea {
  resize: vertical;
  min-height: 62px;
}
.field--title input {
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

/* ---------- 编辑器 ---------- */
.studio-editor {
  padding-top: 18px;
  padding-bottom: clamp(48px, 7vw, 96px);
}
.studio-mobile-tabs {
  display: none;
  gap: 4px;
  width: fit-content;
  margin-bottom: 10px;
  padding: 3px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--bg-elevated);
}
.studio-mobile-tabs button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 12px;
  cursor: pointer;
}
.studio-mobile-tabs button.is-active {
  background: var(--ink);
  color: var(--bg-elevated);
}

.studio-panes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  height: clamp(480px, 66vh, 760px);
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}
.studio-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.studio-pane--edit {
  border-right: 1px solid var(--line);
}
.studio-pane--preview {
  background: var(--bg);
}
.studio-pane__head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-soft) 55%, transparent);
}
.studio-pane__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-soft);
}
.studio-pane__meta {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
  white-space: nowrap;
}
.studio-toolbar {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--line);
}
.studio-tool {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-muted);
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;
}
.studio-tool:hover {
  background: var(--bg-soft);
  color: var(--ink);
}
.studio-textarea {
  flex: 1;
  min-height: 0;
  width: 100%;
  padding: 18px 20px 30px;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 13.5px;
  line-height: 1.85;
  tab-size: 2;
  caret-color: var(--accent);
}
.studio-textarea::placeholder {
  color: var(--ink-faint);
}
.studio-preview {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px clamp(16px, 3vw, 34px) 40px;
  overscroll-behavior: contain;
}
.studio-preview :deep(.article-body) {
  font-size: 15px;
  line-height: 1.9;
}
.studio-preview :deep(.article-body h2) {
  scroll-margin-top: 0;
}
.studio-preview__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 100%;
  text-align: center;
  color: var(--ink-faint);
}
.studio-preview__empty p {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--ink-muted);
}
.studio-preview__empty span {
  font-size: 12.5px;
}

/* ---------- 草稿箱 ---------- */
.drafts-overlay {
  position: fixed;
  inset: 0;
  z-index: 230;
  display: flex;
  justify-content: flex-end;
  background: rgba(12, 11, 9, 0.52);
  -webkit-backdrop-filter: blur(5px);
  backdrop-filter: blur(5px);
}
.drafts {
  display: flex;
  flex-direction: column;
  width: min(420px, 92vw);
  height: 100%;
  border-left: 1px solid var(--line-strong);
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
  color: var(--ink);
}
.drafts__head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 16px 16px 22px;
  border-bottom: 1px solid var(--line);
}
.drafts__head .icon-btn {
  color: var(--ink-muted);
}
.drafts__title {
  margin: 8px 0 0;
  font-family: var(--font-serif);
  font-size: 1.45rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.drafts__title span {
  margin-left: 4px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  color: var(--accent);
}
.drafts__list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.draft-item {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  border-bottom: 1px solid var(--line);
  transition: background-color 0.2s;
}
.draft-item:hover {
  background: color-mix(in srgb, var(--bg-soft) 50%, transparent);
}
.draft-item.is-current {
  background: color-mix(in srgb, var(--accent) 7%, transparent);
}
.draft-item__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 15px 4px 15px 22px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.draft-item__title {
  font-family: var(--font-serif);
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.draft-item.is-current .draft-item__title::after {
  content: ' · 当前';
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 400;
  letter-spacing: 0.1em;
  color: var(--accent);
}
.draft-item__meta {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.05em;
  color: var(--ink-faint);
}
.draft-item__excerpt {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.draft-item__del {
  flex: none;
  width: 34px;
  height: 34px;
  margin: 11px 10px 0 0;
  color: var(--ink-faint);
}
.draft-item__del:hover {
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
}
.drafts__empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 30px;
  text-align: center;
  color: var(--ink-faint);
}
.drafts__empty p {
  margin: 8px 0 0;
  font-family: var(--font-serif);
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--ink-muted);
}
.drafts__empty span {
  font-size: 12px;
}
.drafts__foot {
  flex: none;
  padding: 14px 22px max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-soft) 55%, transparent);
  font-family: var(--font-mono);
  font-size: 9.5px;
  line-height: 1.7;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
}

/* ---------- 提示 ---------- */
.studio-toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  z-index: 240;
  max-width: min(86vw, 420px);
  padding: 10px 20px;
  border-radius: 999px;
  background: var(--ink);
  color: var(--bg-elevated);
  font-size: 12.5px;
  letter-spacing: 0.03em;
  box-shadow: var(--shadow-md);
  transform: translateX(-50%);
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.28s var(--ease);
}
.drawer-enter-active .drafts,
.drawer-leave-active .drafts {
  transition: transform 0.32s var(--ease);
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}
.drawer-enter-from .drafts,
.drawer-leave-to .drafts {
  transform: translateX(100%);
}
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s var(--ease), transform 0.25s var(--ease);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 10px);
}

/* ---------- 响应式 ---------- */
@media (max-width: 900px) {
  .studio-mobile-tabs {
    display: inline-flex;
  }
  .studio-panes {
    grid-template-columns: minmax(0, 1fr);
  }
  .studio-panes.is-mobile-preview .studio-pane--edit {
    display: none;
  }
  .studio-panes:not(.is-mobile-preview) .studio-pane--preview {
    display: none;
  }
  .studio-pane--edit {
    border-right: 0;
  }
}
@media (max-width: 720px) {
  .studio-meta {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .field {
    grid-column: span 1;
  }
  .field--title,
  .field--excerpt {
    grid-column: 1 / -1;
  }
  .studio-state__time {
    display: none;
  }
}
</style>
