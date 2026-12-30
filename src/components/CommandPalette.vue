<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Component } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Camera,
  CloudRain,
  Code,
  Feather,
  Image,
  Moon,
  Music2,
  PenLine,
  Pencil,
  Quote,
  Search,
  Sparkles,
} from 'lucide-vue-next'
import { getAllPosts, formatDate } from '../lib/content'
import { getCategory, type CategoryKey } from '../data/site'
import { photos } from '../data/photos'
import { usePalette } from '../composables/usePalette'
import { useTheme } from '../composables/useTheme'
import { useRain } from '../composables/useRain'
import { useSakura } from '../composables/useSakura'
import { lockScroll } from '../composables/useScrollLock'

interface PaletteItem {
  id: string
  group: string
  title: string
  hint?: string
  keywords?: string
  cat?: string
  icon: Component
  run: () => void
}

const router = useRouter()
const { open: paletteOpen, closePalette } = usePalette()
const { toggleTheme } = useTheme()
const { playing, toggleRain } = useRain()
const { sakuraOn, toggleSakura } = useSakura()

const query = ref('')
const activeIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const resultsRef = ref<HTMLElement | null>(null)
let releaseLock: (() => void) | null = null

function iconForCategory(key: CategoryKey): Component {
  if (key === 'verse') return Quote
  if (key === 'photo') return Camera
  if (key === 'music') return Music2
  return Code
}

function goOracle(): void {
  if (router.currentRoute.value.path === '/') {
    document.getElementById('oracle')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    router.push({ path: '/', hash: '#oracle' })
  }
}

function buildPosts(): PaletteItem[] {
  return getAllPosts().map((post) => {
    const cat = getCategory(post.category)
    return {
      id: `post-${post.slug}`,
      group: '文章',
      title: post.title,
      hint: `${cat.label} · ${formatDate(post.date)} · ${post.stats.minutes} 分钟`,
      keywords: `${post.tags.join(' ')} ${post.excerpt} ${cat.en} ${post.category}`,
      cat: post.category,
      icon: iconForCategory(post.category),
      run: () => router.push(`/writing/${post.slug}`),
    }
  })
}

function buildPhotos(): PaletteItem[] {
  return photos.map((photo) => ({
    id: `photo-${photo.slug}`,
    group: '光影',
    title: photo.title,
    hint: `${photo.location} · ${formatDate(photo.date)}`,
    keywords: `${photo.location} ${photo.caption} ${photo.camera} 摄影 照片`,
    cat: 'photo',
    icon: Camera,
    run: () => router.push(`/gallery?photo=${photo.slug}`),
  }))
}

function buildStatic(): PaletteItem[] {
  const pages: PaletteItem[] = [
    {
      id: 'page-home',
      group: '页面',
      title: '首页',
      hint: 'Home',
      keywords: 'home index 首页',
      icon: Feather,
      run: () => router.push('/'),
    },
    {
      id: 'page-writing',
      group: '页面',
      title: '文章',
      hint: 'Writings · 全部文字',
      keywords: 'writing posts 文章',
      icon: PenLine,
      run: () => router.push('/writing'),
    },
    {
      id: 'page-gallery',
      group: '页面',
      title: '光影',
      hint: 'Light · 照片与胶片',
      keywords: 'gallery photos 摄影 光影 照片',
      icon: Image,
      run: () => router.push('/gallery'),
    },
    {
      id: 'page-piano',
      group: '页面',
      title: '琴房',
      hint: 'Piano · 十六格八音盒',
      keywords: 'piano music box 琴房 八音盒 音乐 作曲',
      icon: Music2,
      run: () => router.push('/piano'),
    },
    {
      id: 'page-music',
      group: '页面',
      title: '音乐',
      hint: 'Music · Caravan 乐谱',
      keywords: 'music score sheet caravan 音乐 乐谱 五线谱 口哨 商队',
      icon: Music2,
      run: () => router.push('/music'),
    },
    {
      id: 'page-studio',
      group: '页面',
      title: '写作台',
      hint: 'Studio · Markdown 编辑器',
      keywords: 'studio markdown 写作台 编辑器 草稿',
      icon: Pencil,
      run: () => router.push('/studio'),
    },
    {
      id: 'page-about',
      group: '页面',
      title: '关于',
      hint: 'About · 关于 Lisk 与余白',
      keywords: 'about 关于 简介 lisk',
      icon: Sparkles,
      run: () => router.push('/about'),
    },
  ]
  const actions: PaletteItem[] = [
    {
      id: 'act-oracle',
      group: '动作',
      title: '抽一签',
      hint: '今日一签 · 二十四支签',
      keywords: 'oracle poem 签 诗 抽签 今日一签',
      icon: Quote,
      run: goOracle,
    },
    {
      id: 'act-rain',
      group: '动作',
      title: playing.value ? '关掉雨声' : '打开雨声',
      hint: 'Web Audio 实时合成 · 雨读',
      keywords: 'rain 雨 雨声 白噪音 雨读',
      icon: CloudRain,
      run: () => toggleRain(),
    },
    {
      id: 'act-sakura',
      group: '动作',
      title: sakuraOn.value ? '关掉樱吹雪' : '打开樱吹雪',
      hint: 'Sakura · 花瓣飘落',
      keywords: 'sakura 樱 樱吹雪 花瓣 二次元',
      icon: Sparkles,
      run: () => toggleSakura(),
    },
    {
      id: 'act-theme',
      group: '动作',
      title: '切换纸本 / 夜读主题',
      hint: 'Theme',
      keywords: 'theme dark night 主题 夜间 夜读 纸本',
      icon: Moon,
      run: () => toggleTheme(),
    },
  ]
  return [...pages, ...actions]
}

const groups = computed(() => {
  const q = query.value.trim().toLowerCase()
  const all = [...buildPosts(), ...buildPhotos(), ...buildStatic()]
  let matched: PaletteItem[]
  if (q) {
    matched = all.filter((item) =>
      `${item.title} ${item.hint || ''} ${item.keywords || ''} ${item.group}`.toLowerCase().includes(q),
    )
  } else {
    const byGroup = (name: string, limit: number) => all.filter((item) => item.group === name).slice(0, limit)
    matched = [...byGroup('文章', 5), ...byGroup('光影', 4), ...byGroup('页面', 7), ...byGroup('动作', 5)]
  }
  const order = ['文章', '光影', '页面', '动作']
  let cursor = 0
  return order
    .map((name) => {
      const items = matched
        .filter((item) => item.group === name)
        .map((item) => ({ item, index: cursor++ }))
      return { name, items }
    })
    .filter((group) => group.items.length > 0)
})

const flat = computed<PaletteItem[]>(() => groups.value.flatMap((group) => group.items.map((entry) => entry.item)))

watch(query, () => {
  activeIndex.value = 0
})

watch(paletteOpen, (isOpen) => {
  if (isOpen) {
    query.value = ''
    activeIndex.value = 0
    if (!releaseLock) releaseLock = lockScroll()
    nextTick(() => {
      inputRef.value?.focus()
      window.setTimeout(() => {
        if (paletteOpen.value && document.activeElement !== inputRef.value) inputRef.value?.focus()
      }, 60)
    })
  } else if (releaseLock) {
    releaseLock()
    releaseLock = null
  }
})

function scrollActiveIntoView(): void {
  nextTick(() => {
    const el = resultsRef.value?.querySelector<HTMLElement>(`[data-idx="${activeIndex.value}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  })
}

function moveActive(delta: number): void {
  const list = flat.value
  if (!list.length) return
  activeIndex.value = (activeIndex.value + delta + list.length) % list.length
  scrollActiveIntoView()
}

function runItem(item: PaletteItem): void {
  closePalette()
  item.run()
}

function runActive(): void {
  const item = flat.value[activeIndex.value]
  if (item) runItem(item)
}

function onInputKeydown(event: KeyboardEvent): void {
  if (event.isComposing) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveActive(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveActive(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    runActive()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    closePalette()
  }
}

function onWindowKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && paletteOpen.value) closePalette()
}

onMounted(() => window.addEventListener('keydown', onWindowKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onWindowKeydown)
  if (releaseLock) {
    releaseLock()
    releaseLock = null
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="palette">
      <div v-if="paletteOpen" class="palette-overlay" @mousedown.self="closePalette">
        <div class="palette" role="dialog" aria-modal="true" aria-label="搜索与命令面板">
          <div class="palette__search">
            <Search :size="18" :stroke-width="1.6" class="palette__search-icon" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              class="palette__input"
              placeholder="搜索文章、照片、页面，或输入动作…"
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-results"
              aria-autocomplete="list"
              :aria-activedescendant="flat[activeIndex] ? `palette-item-${flat[activeIndex].id}` : undefined"
              autocomplete="off"
              spellcheck="false"
              @keydown="onInputKeydown"
            />
            <kbd>Esc</kbd>
          </div>

          <div id="palette-results" ref="resultsRef" class="palette__results" role="listbox">
            <template v-if="groups.length">
              <div v-for="group in groups" :key="group.name" class="palette__group">
                <p class="palette__group-title">
                  {{ group.name }} <span>{{ group.items.length }}</span>
                </p>
                <button
                  v-for="entry in group.items"
                  :id="`palette-item-${entry.item.id}`"
                  :key="entry.item.id"
                  type="button"
                  role="option"
                  :aria-selected="entry.index === activeIndex"
                  class="palette__item"
                  :class="{ 'is-active': entry.index === activeIndex }"
                  :data-cat="entry.item.cat"
                  :data-idx="entry.index"
                  @mouseenter="activeIndex = entry.index"
                  @click="runItem(entry.item)"
                >
                  <span class="palette__item-icon">
                    <component :is="entry.item.icon" :size="16" :stroke-width="1.6" />
                  </span>
                  <span class="palette__item-main">
                    <span class="palette__item-title">{{ entry.item.title }}</span>
                    <span v-if="entry.item.hint" class="palette__item-hint">{{ entry.item.hint }}</span>
                  </span>
                  <ArrowRight :size="14" :stroke-width="1.8" class="palette__item-arrow" />
                </button>
              </div>
            </template>
            <div v-else class="palette__empty">
              <p class="palette__empty-title">没有找到「{{ query.trim() }}」</p>
              <p class="palette__empty-hint">试试搜「雨」「照片」「诗」，或者直接输入「雨声」「主题」「抽签」。</p>
            </div>
          </div>

          <div class="palette__foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
            <span><kbd>↵</kbd> 打开</span>
            <span><kbd>Esc</kbd> 关闭</span>
            <span class="palette__foot-brand hand" aria-hidden="true">Margin</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.palette-overlay {
  position: fixed;
  inset: 0;
  z-index: 220;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(56px, 11vh, 130px) 16px 24px;
  overflow-y: auto;
  background: rgba(12, 11, 9, 0.52);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
.palette {
  width: min(640px, 100%);
  display: flex;
  flex-direction: column;
  max-height: min(72vh, 620px);
  border: 1px solid var(--line-strong);
  border-radius: 16px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
  overflow: hidden;
  color: var(--ink);
}
.palette__search {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 18px;
  border-bottom: 1px solid var(--line);
}
.palette__search-icon {
  flex: none;
  color: var(--ink-muted);
}
.palette__input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-family: var(--font-sans);
  font-size: 15px;
  letter-spacing: 0.01em;
  color: var(--ink);
}
.palette__input::placeholder {
  color: var(--ink-faint);
}
.palette__search kbd {
  flex: none;
}

.palette__results {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px 8px 10px;
  overscroll-behavior: contain;
}
.palette__group + .palette__group {
  margin-top: 6px;
}
.palette__group-title {
  margin: 10px 10px 5px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.palette__group-title span {
  margin-left: 4px;
  opacity: 0.7;
}
.palette__item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s var(--ease);
}
.palette__item.is-active {
  background: var(--bg-soft);
}
.palette__item-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--bg-soft) 80%, transparent);
  color: var(--ink-muted);
  transition: background-color 0.15s var(--ease), color 0.15s var(--ease);
}
.palette__item.is-active .palette__item-icon {
  background: var(--cat, var(--ink));
  color: #fbf6ec;
}
[data-theme='night'] .palette__item.is-active .palette__item-icon {
  color: #17140f;
}
.palette__item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.palette__item-title {
  font-family: var(--font-serif);
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.palette__item-hint {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.palette__item-arrow {
  flex: none;
  color: var(--cat, var(--accent));
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.15s var(--ease), transform 0.15s var(--ease);
}
.palette__item.is-active .palette__item-arrow {
  opacity: 1;
  transform: translateX(0);
}
.palette__empty {
  padding: 42px 20px 46px;
  text-align: center;
}
.palette__empty-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: 600;
}
.palette__empty-hint {
  margin: 8px auto 0;
  max-width: 36ch;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink-muted);
}
.palette__foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 14px;
  padding: 9px 16px;
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-soft) 55%, transparent);
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
}
.palette__foot span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.palette__foot-brand {
  margin-left: auto;
  font-size: 17px;
  letter-spacing: 0.02em;
  color: var(--accent);
  opacity: 0.85;
}

.palette-enter-active,
.palette-leave-active {
  transition: opacity 0.22s var(--ease);
}
.palette-enter-active .palette,
.palette-leave-active .palette {
  transition: transform 0.24s var(--ease), opacity 0.24s var(--ease);
}
.palette-enter-from,
.palette-leave-to {
  opacity: 0;
}
.palette-enter-from .palette,
.palette-leave-to .palette {
  transform: translateY(-10px) scale(0.98);
  opacity: 0;
}
</style>
