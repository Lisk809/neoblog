<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Link,
  ListTree,
  Mail,
  Type,
} from 'lucide-vue-next'
import ArticleProse from '../components/ArticleProse.vue'
import CategoryStamp from '../components/CategoryStamp.vue'
import RainToggle from '../components/RainToggle.vue'
import { formatDateCN, getAdjacentPosts, getPost } from '../lib/content'
import { getCategory, site } from '../data/site'
import { clamp, copyText, readStore, writeStore } from '../lib/utils'
import { useBookmarks } from '../composables/useBookmarks'
import { openPalette } from '../composables/usePalette'

type FontSize = 'sm' | 'md' | 'lg'

const FONT_ORDER: FontSize[] = ['sm', 'md', 'lg']
const FONT_LABEL: Record<FontSize, string> = { sm: '小', md: '标准', lg: '大' }
const FONT_KEY = 'neoblog:fontsize'
const HEADING_OFFSET = 92

const route = useRoute()
const { isBookmarked, toggleBookmark } = useBookmarks()

const post = computed(() => getPost(String(route.params.slug || '')))
const view = computed(() => {
  const p = post.value
  if (!p) return null
  return {
    post: p,
    category: getCategory(p.category),
    adjacent: getAdjacentPosts(p.slug),
  }
})

const articleRef = ref<HTMLElement | null>(null)
const progress = ref(0)
const activeId = ref('')
const tocOpen = ref(false)
const linkCopied = ref(false)
let linkTimer: ReturnType<typeof setTimeout> | null = null
let ticking = false

const storedSize = readStore<unknown>(FONT_KEY, 'md')
const fontSize = ref<FontSize>(storedSize === 'sm' || storedSize === 'lg' ? storedSize : 'md')

function cycleFont(): void {
  const next = FONT_ORDER[(FONT_ORDER.indexOf(fontSize.value) + 1) % FONT_ORDER.length] as FontSize
  fontSize.value = next
  writeStore(FONT_KEY, next)
  nextTick(updateOnScroll)
}

async function copyLink(): Promise<void> {
  const ok = await copyText(window.location.href)
  if (!ok) return
  linkCopied.value = true
  if (linkTimer) clearTimeout(linkTimer)
  linkTimer = setTimeout(() => {
    linkCopied.value = false
  }, 1800)
}

function scrollToHeading(id: string): void {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - HEADING_OFFSET
  window.scrollTo({ top, behavior: 'smooth' })
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${id}`)
  activeId.value = id
  tocOpen.value = false
}

function updateOnScroll(): void {
  const p = post.value
  const el = articleRef.value
  if (!p || !el) return
  const rect = el.getBoundingClientRect()
  const start = window.scrollY + rect.top
  const line = window.scrollY + window.innerHeight * 0.5
  progress.value = clamp(rect.height > 0 ? (line - start) / rect.height : 0, 0, 1)

  let current = p.toc.length ? p.toc[0]!.id : ''
  for (const item of p.toc) {
    const heading = document.getElementById(item.id)
    if (!heading) continue
    if (heading.getBoundingClientRect().top <= HEADING_OFFSET + 48) current = item.id
    else break
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && p.toc.length) {
    current = p.toc[p.toc.length - 1]!.id
  }
  activeId.value = current
}

function onScroll(): void {
  if (ticking) return
  ticking = true
  window.requestAnimationFrame(() => {
    ticking = false
    updateOnScroll()
  })
}

watch(
  post,
  (p) => {
    if (p) document.title = `${p.title} · ${site.title}`
    tocOpen.value = false
    progress.value = 0
    activeId.value = p && p.toc.length ? p.toc[0]!.id : ''
    nextTick(updateOnScroll)
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  updateOnScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (linkTimer) clearTimeout(linkTimer)
})
</script>

<template>
  <div v-if="!view" class="page article-missing">
    <div class="container container--narrow article-missing__inner">
      <p class="eyebrow">404 · 文章走丢了</p>
      <h1 class="article-missing__title">这篇手记还没有写出来，<br />或者还躺在草稿箱里。</h1>
      <p class="article-missing__desc">回到文章列表找找别的吧，也许那一篇正等着你。</p>
      <div class="article-missing__actions">
        <RouterLink to="/writing" class="btn btn--solid">全部文章</RouterLink>
        <button type="button" class="btn btn--ghost" @click="openPalette()">打开搜索</button>
      </div>
    </div>
  </div>

  <article v-else class="page article-view" :data-cat="view.post.category">
    <div class="article-progress" aria-hidden="true">
      <span :style="{ transform: `scaleX(${progress})` }"></span>
    </div>

    <header class="container container--narrow article-head">
      <RouterLink to="/writing" class="article-head__back">
        <ArrowLeft :size="14" :stroke-width="1.8" /> 全部文章
      </RouterLink>

      <div class="article-head__stamp">
        <CategoryStamp :category="view.post.category" en size="md" />
      </div>
      <h1 class="article-head__title">{{ view.post.title }}</h1>
      <p class="article-head__excerpt">{{ view.post.excerpt }}</p>

      <div class="article-head__meta">
        <span><CalendarDays :size="13" :stroke-width="1.7" /> {{ formatDateCN(view.post.date) }}</span>
        <span><Clock :size="13" :stroke-width="1.7" /> {{ view.post.stats.minutes }} 分钟</span>
        <span>{{ view.post.stats.count }} 字</span>
        <span class="article-head__voice">{{ view.category.numeral }} · {{ view.category.tagline }}</span>
      </div>

      <div class="article-head__tools">
        <button
          type="button"
          class="icon-btn"
          :class="{ 'is-on': isBookmarked(view.post.slug) }"
          :aria-pressed="isBookmarked(view.post.slug)"
          :aria-label="isBookmarked(view.post.slug) ? '取消收藏' : '收藏这篇文章'"
          :title="isBookmarked(view.post.slug) ? '已收藏' : '收藏'"
          @click="toggleBookmark(view.post.slug)"
        >
          <BookmarkCheck v-if="isBookmarked(view.post.slug)" :size="16" :stroke-width="1.7" />
          <Bookmark v-else :size="16" :stroke-width="1.7" />
        </button>
        <button
          type="button"
          class="icon-btn"
          :class="{ 'is-on': linkCopied }"
          :aria-label="linkCopied ? '链接已复制' : '复制文章链接'"
          :title="linkCopied ? '链接已复制' : '复制文章链接'"
          @click="copyLink"
        >
          <Check v-if="linkCopied" :size="16" :stroke-width="1.8" />
          <Link v-else :size="16" :stroke-width="1.7" />
        </button>
        <button
          type="button"
          class="font-toggle"
          aria-label="切换正文字号"
          title="切换正文字号"
          @click="cycleFont"
        >
          <Type :size="15" :stroke-width="1.7" /> {{ FONT_LABEL[fontSize] }}
        </button>
        <RainToggle />
        <div class="article-head__tags">
          <span v-for="tag in view.post.tags" :key="tag">#{{ tag }}</span>
        </div>
      </div>
    </header>

    <figure v-if="view.post.cover" class="container article-cover">
      <div class="article-cover__frame">
        <img :src="view.post.cover" :alt="view.post.coverAlt || view.post.title" width="1600" height="900" />
      </div>
      <figcaption v-if="view.post.coverAlt">{{ view.post.coverAlt }}</figcaption>
    </figure>

    <div class="container article-layout">
      <div class="article-main">
        <div v-if="view.post.toc.length" class="article-toc-mobile">
          <button
            type="button"
            class="article-toc-mobile__btn"
            :aria-expanded="tocOpen"
            aria-controls="article-toc-mobile-list"
            @click="tocOpen = !tocOpen"
          >
            <ListTree :size="15" :stroke-width="1.7" />
            <span class="article-toc-mobile__label">目录</span>
            <span class="article-toc-mobile__count">{{ view.post.toc.length }} 节</span>
            <ChevronDown :size="15" :stroke-width="1.7" class="article-toc-mobile__chev" :class="{ 'is-open': tocOpen }" />
          </button>
          <div v-show="tocOpen" id="article-toc-mobile-list" class="article-toc-mobile__list">
            <button
              v-for="item in view.post.toc"
              :key="item.id"
              type="button"
              :class="{ 'is-sub': item.level === 3, 'is-active': activeId === item.id }"
              @click="scrollToHeading(item.id)"
            >
              {{ item.text }}
            </button>
          </div>
        </div>

        <div ref="articleRef" class="article-shell" :data-size="fontSize">
          <ArticleProse :html="view.post.html" :category="view.post.category" />
        </div>

        <footer class="article-end">
          <div class="article-end__seal" aria-hidden="true">余</div>
          <p class="article-end__note">
            写于 {{ formatDateCN(view.post.date) }} · 收录于「{{ view.category.label }}」声部
          </p>
          <div class="article-end__actions">
            <button
              type="button"
              class="btn btn--sm"
              :class="isBookmarked(view.post.slug) ? 'btn--accent' : 'btn--ghost'"
              @click="toggleBookmark(view.post.slug)"
            >
              <BookmarkCheck v-if="isBookmarked(view.post.slug)" :size="14" :stroke-width="1.7" />
              <Bookmark v-else :size="14" :stroke-width="1.7" />
              {{ isBookmarked(view.post.slug) ? '已收藏' : '收藏这篇' }}
            </button>
            <button type="button" class="btn btn--sm btn--ghost" @click="copyLink">
              <Check v-if="linkCopied" :size="14" :stroke-width="1.8" />
              <Link v-else :size="14" :stroke-width="1.7" />
              {{ linkCopied ? '已复制链接' : '复制链接' }}
            </button>
            <a
              class="btn btn--sm btn--ghost"
              :href="`mailto:${site.email}?subject=${encodeURIComponent(`关于《${view.post.title}》`)}`"
            >
              <Mail :size="14" :stroke-width="1.7" /> 写信给我
            </a>
          </div>
        </footer>

        <nav class="article-adjacent" aria-label="相邻文章">
          <RouterLink
            v-if="view.adjacent.newer"
            :to="`/writing/${view.adjacent.newer.slug}`"
            class="adjacent-card"
            :data-cat="view.adjacent.newer.category"
          >
            <span class="adjacent-card__label"><ArrowLeft :size="13" :stroke-width="1.8" /> 上一篇 · Newer</span>
            <span class="adjacent-card__title">{{ view.adjacent.newer.title }}</span>
          </RouterLink>
          <span v-else class="adjacent-card adjacent-card--empty">已经是最新一篇了。</span>

          <RouterLink
            v-if="view.adjacent.older"
            :to="`/writing/${view.adjacent.older.slug}`"
            class="adjacent-card adjacent-card--right"
            :data-cat="view.adjacent.older.category"
          >
            <span class="adjacent-card__label">下一篇 · Older <ArrowRight :size="13" :stroke-width="1.8" /></span>
            <span class="adjacent-card__title">{{ view.adjacent.older.title }}</span>
          </RouterLink>
          <span v-else class="adjacent-card adjacent-card--empty adjacent-card--right">这是最早的一篇了。</span>
        </nav>
      </div>

      <aside v-if="view.post.toc.length" class="article-side">
        <nav class="article-toc" aria-label="文章目录">
          <p class="article-toc__title">
            目录 <span>{{ Math.round(progress * 100) }}%</span>
          </p>
          <div class="article-toc__bar" aria-hidden="true">
            <span :style="{ transform: `scaleX(${progress})` }"></span>
          </div>
          <ul class="article-toc__list">
            <li v-for="item in view.post.toc" :key="item.id">
              <button
                type="button"
                :class="{ 'is-sub': item.level === 3, 'is-active': activeId === item.id }"
                @click="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </button>
            </li>
          </ul>
        </nav>
      </aside>
    </div>
  </article>
</template>

<style scoped>
/* ---------- 阅读进度 ---------- */
.article-progress {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 130;
  height: 2px;
  pointer-events: none;
}
.article-progress span {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: 0 50%;
  background: linear-gradient(90deg, var(--cat, var(--accent)), var(--gold));
}

/* ---------- 头部 ---------- */
.article-head {
  padding-top: clamp(26px, 4vw, 48px);
}
.article-head__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--ink-muted);
  transition: color 0.2s, gap 0.25s var(--ease);
}
.article-head__back:hover {
  color: var(--cat);
  gap: 9px;
}
.article-head__stamp {
  margin-top: clamp(22px, 3vw, 34px);
}
.article-head__title {
  margin: 16px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(2rem, 1.5rem + 2.6vw, 3.35rem);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.012em;
  color: var(--ink);
  text-wrap: balance;
}
.article-head__excerpt {
  margin: 18px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.02rem, 0.96rem + 0.3vw, 1.18rem);
  line-height: 1.8;
  color: var(--ink-muted);
  max-width: 62ch;
}
.article-head__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-top: 22px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-muted);
}
.article-head__meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}
.article-head__voice {
  color: var(--cat);
  letter-spacing: 0.06em;
}
.article-head__tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}
.article-head__tools .icon-btn {
  width: 36px;
  height: 36px;
  color: var(--ink-muted);
}
.article-head__tools .icon-btn:hover {
  color: var(--ink);
}
.article-head__tools .icon-btn.is-on {
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 9%, transparent);
}
.font-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 12px;
  letter-spacing: 0.03em;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}
.font-toggle:hover {
  color: var(--ink);
  border-color: var(--line-strong);
}
.article-head__tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
}

/* ---------- 封面 ---------- */
.article-cover {
  margin-top: clamp(26px, 4vw, 44px);
}
.article-cover__frame {
  aspect-ratio: 21 / 8;
  min-height: 190px;
  max-height: 470px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-soft);
  box-shadow: var(--shadow-md);
}
.article-cover__frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.article-cover figcaption {
  margin-top: 10px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
  text-align: right;
}
.article-cover figcaption::before {
  content: '— ';
}

/* ---------- 布局 ---------- */
.article-layout {
  display: grid;
  grid-template-columns: minmax(0, 720px) 220px;
  justify-content: center;
  gap: clamp(28px, 5vw, 64px);
  padding-top: clamp(32px, 5vw, 56px);
  padding-bottom: clamp(48px, 7vw, 96px);
}
.article-main {
  min-width: 0;
}

.article-shell[data-size='sm'] {
  --prose-scale: 0.92;
}
.article-shell[data-size='md'] {
  --prose-scale: 1;
}
.article-shell[data-size='lg'] {
  --prose-scale: 1.12;
}
.article-shell :deep(.article-body) {
  font-size: calc(clamp(1.04rem, 0.99rem + 0.28vw, 1.16rem) * var(--prose-scale));
}

/* ---------- 移动端目录 ---------- */
.article-toc-mobile {
  display: none;
  margin-bottom: 24px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
}
.article-toc-mobile__btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 12px 14px;
  border: 0;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 13px;
  cursor: pointer;
}
.article-toc-mobile__label {
  font-weight: 500;
  letter-spacing: 0.06em;
}
.article-toc-mobile__count {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ink-faint);
}
.article-toc-mobile__chev {
  margin-left: auto;
  color: var(--ink-muted);
  transition: transform 0.25s var(--ease);
}
.article-toc-mobile__chev.is-open {
  transform: rotate(180deg);
}
.article-toc-mobile__list {
  display: flex;
  flex-direction: column;
  padding: 4px 8px 10px;
  border-top: 1px solid var(--line);
}
.article-toc-mobile__list button {
  padding: 8px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-serif);
  font-size: 14px;
  line-height: 1.5;
  text-align: left;
  cursor: pointer;
}
.article-toc-mobile__list button.is-sub {
  padding-left: 24px;
  font-size: 13px;
  opacity: 0.85;
}
.article-toc-mobile__list button.is-active {
  color: var(--cat);
  background: color-mix(in srgb, var(--cat) 8%, transparent);
}

/* ---------- 侧边目录 ---------- */
.article-side {
  min-width: 0;
}
.article-toc {
  position: sticky;
  top: calc(var(--header-h) + 28px);
  max-height: calc(100vh - var(--header-h) - 56px);
  overflow-y: auto;
  padding-left: 16px;
  border-left: 1px solid var(--line);
  scrollbar-width: thin;
}
.article-toc__title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin: 0 0 10px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ink-muted);
}
.article-toc__title span {
  font-weight: 400;
  letter-spacing: 0.06em;
  color: var(--cat);
  font-variant-numeric: tabular-nums;
}
.article-toc__bar {
  height: 2px;
  margin-bottom: 12px;
  border-radius: 2px;
  background: var(--line);
  overflow: hidden;
}
.article-toc__bar span {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: 0 50%;
  background: var(--cat);
}
.article-toc__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.article-toc__list button {
  position: relative;
  display: block;
  width: 100%;
  padding: 6px 0 6px 2px;
  border: 0;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-serif);
  font-size: 13.5px;
  line-height: 1.5;
  text-align: left;
  cursor: pointer;
  transition: color 0.2s, padding-left 0.25s var(--ease);
}
.article-toc__list button:hover {
  color: var(--ink);
}
.article-toc__list button.is-sub {
  padding-left: 14px;
  font-size: 12.5px;
  color: var(--ink-faint);
}
.article-toc__list button.is-active {
  padding-left: 10px;
  color: var(--cat);
  font-weight: 600;
}
.article-toc__list button.is-sub.is-active {
  padding-left: 20px;
}
.article-toc__list button.is-active::before {
  content: '';
  position: absolute;
  left: -17px;
  top: 50%;
  width: 3px;
  height: 16px;
  margin-top: -8px;
  border-radius: 2px;
  background: var(--cat);
}

/* ---------- 文末 ---------- */
.article-end {
  position: relative;
  margin-top: clamp(38px, 5vw, 56px);
  padding: 26px 24px 24px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
  text-align: center;
}
.article-end__seal {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin: -46px auto 14px;
  border-radius: 7px;
  background: #c44a31;
  color: #fbf6ec;
  font-family: var(--font-serif);
  font-size: 21px;
  font-weight: 700;
  transform: rotate(4deg);
  box-shadow: inset 0 0 0 1px rgba(255, 250, 240, 0.3), 0 8px 16px -8px rgba(0, 0, 0, 0.45);
}
.article-end__note {
  margin: 0 0 16px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--ink-muted);
}
.article-end__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.article-adjacent {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}
.adjacent-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 18px 20px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
  transition: transform 0.3s var(--ease), border-color 0.25s, box-shadow 0.3s;
}
a.adjacent-card:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--cat, var(--accent)) 50%, transparent);
  box-shadow: var(--shadow-sm);
}
.adjacent-card--right {
  text-align: right;
  align-items: flex-end;
}
.adjacent-card__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--cat, var(--ink-faint));
}
.adjacent-card__title {
  font-family: var(--font-serif);
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.45;
  color: var(--ink);
}
a.adjacent-card:hover .adjacent-card__title {
  color: var(--cat, var(--accent));
}
.adjacent-card--empty {
  justify-content: center;
  border-style: dashed;
  background: transparent;
  color: var(--ink-faint);
  font-size: 12.5px;
  min-height: 88px;
}

/* ---------- 缺失文章 ---------- */
.article-missing__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-top: clamp(60px, 10vw, 120px);
  padding-bottom: clamp(60px, 10vw, 120px);
}
.article-missing__title {
  margin: 14px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.6rem, 1.2rem + 2vw, 2.4rem);
  font-weight: 600;
  line-height: 1.35;
}
.article-missing__desc {
  margin: 14px 0 24px;
  color: var(--ink-muted);
  font-size: 14.5px;
  line-height: 1.8;
}
.article-missing__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

@media (max-width: 1024px) {
  .article-layout {
    grid-template-columns: minmax(0, 720px);
  }
  .article-side {
    display: none;
  }
  .article-toc-mobile {
    display: block;
  }
}
@media (max-width: 640px) {
  .article-head__tags {
    margin-left: 0;
    width: 100%;
    padding-top: 6px;
  }
  .article-cover__frame {
    aspect-ratio: 16 / 9;
  }
  .article-adjacent {
    grid-template-columns: minmax(0, 1fr);
  }
  .article-end {
    padding: 24px 14px 18px;
  }
}
</style>
