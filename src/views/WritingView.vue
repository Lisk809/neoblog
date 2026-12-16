<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowUpRight, Bookmark, BookmarkCheck, Search, X } from 'lucide-vue-next'
import CategoryStamp from '../components/CategoryStamp.vue'
import { countByCategory, formatDate, getAllPosts } from '../lib/content'
import { categories, categoryMap } from '../data/site'
import type { CategoryKey } from '../data/site'
import { useBookmarks } from '../composables/useBookmarks'

type FilterKey = 'all' | CategoryKey

const route = useRoute()
const router = useRouter()
const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks()

const posts = getAllPosts()
const counts = countByCategory()
const totalWords = posts.reduce((sum, p) => sum + p.stats.count, 0)

const activeCategory = ref<FilterKey>('all')
const keyword = ref('')
const onlyBookmarks = ref(false)

function isFilterKey(value: unknown): value is FilterKey {
  return value === 'all' || (typeof value === 'string' && Object.prototype.hasOwnProperty.call(categoryMap, value))
}

watch(
  () => route.query.category,
  (value) => {
    const key = Array.isArray(value) ? value[0] : value
    activeCategory.value = isFilterKey(key) ? key : 'all'
  },
  { immediate: true },
)

function selectCategory(key: FilterKey): void {
  activeCategory.value = key
  const query: Record<string, string> = {}
  for (const [k, v] of Object.entries(route.query)) {
    if (typeof v === 'string' && k !== 'category') query[k] = v
  }
  if (key !== 'all') query.category = key
  router.replace({ path: '/writing', query })
}

const bookmarkCount = computed(() => posts.filter((p) => bookmarks.value.includes(p.slug)).length)

const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return posts.filter((p) => {
    if (activeCategory.value !== 'all' && p.category !== activeCategory.value) return false
    if (onlyBookmarks.value && !bookmarks.value.includes(p.slug)) return false
    if (q) {
      const haystack = `${p.title} ${p.excerpt} ${p.tags.join(' ')}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
})

const hasFilter = computed(() => activeCategory.value !== 'all' || !!keyword.value.trim() || onlyBookmarks.value)

function resetFilters(): void {
  keyword.value = ''
  onlyBookmarks.value = false
  selectCategory('all')
}
</script>

<template>
  <div class="page writing-view">
    <header class="page-head">
      <div class="container page-head__inner">
        <p class="eyebrow page-head__eyebrow">Writings · 文章</p>
        <h1 class="page-head__title">文章与<span class="hand">手记</span></h1>
        <p class="page-head__desc">
          {{ posts.length }} 篇文字，约 {{ totalWords }} 字：前端手记、诗文随笔、光影札记与乐章碎念。
          可以按声部筛选，也可以把喜欢的篇目收进「收藏」——只存在你自己的浏览器里。
        </p>
      </div>
      <span class="page-head__watermark" aria-hidden="true">Writings</span>
    </header>

    <div class="writing-toolbar">
      <div class="container writing-toolbar__inner">
        <div class="writing-pills" role="group" aria-label="按声部筛选">
          <button
            type="button"
            class="filter-pill"
            :class="{ 'is-active': activeCategory === 'all' }"
            :aria-pressed="activeCategory === 'all'"
            @click="selectCategory('all')"
          >
            全部 <span class="filter-pill__count">{{ posts.length }}</span>
          </button>
          <button
            v-for="c in categories"
            :key="c.key"
            type="button"
            class="filter-pill"
            :data-cat="c.key"
            :class="{ 'is-active': activeCategory === c.key }"
            :aria-pressed="activeCategory === c.key"
            @click="selectCategory(c.key)"
          >
            {{ c.label }} <span class="filter-pill__count">{{ counts[c.key] }}</span>
          </button>
        </div>

        <div class="writing-tools">
          <label class="writing-search">
            <Search :size="15" :stroke-width="1.7" />
            <input v-model="keyword" type="search" placeholder="搜索标题、摘要或标签…" aria-label="搜索文章" />
            <button v-if="keyword" type="button" aria-label="清空搜索" @click="keyword = ''">
              <X :size="13" :stroke-width="1.8" />
            </button>
          </label>
          <button
            type="button"
            class="bookmark-toggle"
            :class="{ 'is-on': onlyBookmarks }"
            :aria-pressed="onlyBookmarks"
            @click="onlyBookmarks = !onlyBookmarks"
          >
            <BookmarkCheck v-if="onlyBookmarks" :size="15" :stroke-width="1.7" />
            <Bookmark v-else :size="15" :stroke-width="1.7" />
            只看收藏 <span>{{ bookmarkCount }}</span>
          </button>
        </div>
      </div>
    </div>

    <section class="container writing-list-wrap" aria-live="polite">
      <p class="writing-count">
        <template v-if="hasFilter">筛选出 <strong>{{ filtered.length }}</strong> 篇</template>
        <template v-else>共 <strong>{{ filtered.length }}</strong> 篇 · 按时间倒序</template>
      </p>

      <TransitionGroup v-if="filtered.length" name="post-list" tag="div" class="post-list">
        <article v-for="(post, i) in filtered" :key="post.slug" class="post-row" :data-cat="post.category">
          <RouterLink :to="`/writing/${post.slug}`" class="post-row__link">
            <span class="post-row__no">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="post-row__main">
              <div class="post-row__meta">
                <CategoryStamp :category="post.category" size="sm" />
                <span class="post-row__date">{{ formatDate(post.date) }}</span>
                <span>{{ post.stats.minutes }} 分钟</span>
                <span>{{ post.stats.count }} 字</span>
              </div>
              <h2 class="post-row__title">{{ post.title }}</h2>
              <p class="post-row__excerpt">{{ post.excerpt }}</p>
              <div class="post-row__tags">
                <span v-for="tag in post.tags" :key="tag">#{{ tag }}</span>
              </div>
            </div>
            <span class="post-row__arrow" aria-hidden="true">
              <ArrowUpRight :size="18" :stroke-width="1.6" />
            </span>
          </RouterLink>
          <button
            type="button"
            class="icon-btn post-row__bookmark"
            :class="{ 'is-on': isBookmarked(post.slug) }"
            :aria-pressed="isBookmarked(post.slug)"
            :aria-label="isBookmarked(post.slug) ? `取消收藏《${post.title}》` : `收藏《${post.title}》`"
            :title="isBookmarked(post.slug) ? '取消收藏' : '收藏'"
            @click="toggleBookmark(post.slug)"
          >
            <BookmarkCheck v-if="isBookmarked(post.slug)" :size="16" :stroke-width="1.7" />
            <Bookmark v-else :size="16" :stroke-width="1.7" />
          </button>
        </article>
      </TransitionGroup>

      <div v-else class="writing-empty">
        <h2 class="writing-empty__title">没有符合条件的文章</h2>
        <p class="writing-empty__desc">换个关键词，或者把筛选条件都清掉再看看。</p>
        <button type="button" class="btn btn--solid" @click="resetFilters">清空筛选</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-head__title .hand {
  margin: 0 0.04em;
  font-size: 1.12em;
  font-weight: 400;
  color: var(--accent);
}

.writing-toolbar {
  position: sticky;
  top: var(--header-h);
  z-index: 40;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 86%, transparent);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}
.writing-toolbar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 20px;
  padding-top: 12px;
  padding-bottom: 12px;
}
.writing-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.writing-tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.writing-search {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--bg-elevated);
  color: var(--ink-muted);
  transition: border-color 0.2s;
}
.writing-search:focus-within {
  border-color: var(--line-strong);
}
.writing-search input {
  width: clamp(120px, 18vw, 190px);
  border: 0;
  outline: none;
  background: transparent;
  font-family: var(--font-sans);
  font-size: 12.5px;
  color: var(--ink);
}
.writing-search input::placeholder {
  color: var(--ink-faint);
}
.writing-search input::-webkit-search-cancel-button {
  display: none;
}
.writing-search button {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--bg-soft);
  color: var(--ink-muted);
  cursor: pointer;
}
.bookmark-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 12px;
  letter-spacing: 0.02em;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}
.bookmark-toggle span {
  font-family: var(--font-mono);
  font-size: 10px;
  opacity: 0.75;
}
.bookmark-toggle:hover {
  color: var(--ink);
  border-color: var(--line-strong);
}
.bookmark-toggle.is-on {
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 55%, transparent);
  background: color-mix(in srgb, var(--accent) 9%, transparent);
}

.writing-list-wrap {
  padding-top: 26px;
  padding-bottom: clamp(48px, 7vw, 96px);
}
.writing-count {
  margin: 0 0 10px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.writing-count strong {
  font-weight: 500;
  color: var(--accent);
}

.post-list {
  position: relative;
}
.post-row {
  display: flex;
  align-items: center;
  gap: 4px;
  border-bottom: 1px solid var(--line);
  border-radius: 8px;
  transition: background-color 0.25s var(--ease);
}
.post-row:hover {
  background: color-mix(in srgb, var(--bg-soft) 55%, transparent);
}
.post-row__link {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: flex-start;
  gap: clamp(10px, 2vw, 20px);
  padding: 22px 10px 22px 6px;
}
.post-row__no {
  flex: none;
  width: 26px;
  padding-top: 3px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--cat);
}
.post-row__main {
  flex: 1;
  min-width: 0;
}
.post-row__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 12px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
}
.post-row__date {
  color: var(--ink-muted);
}
.post-row__title {
  margin: 11px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.28rem, 1.05rem + 0.9vw, 1.68rem);
  font-weight: 600;
  line-height: 1.34;
  letter-spacing: 0.005em;
  color: var(--ink);
  transition: color 0.25s;
}
.post-row:hover .post-row__title {
  color: var(--cat);
}
.post-row__excerpt {
  margin: 8px 0 0;
  max-width: 72ch;
  font-size: 13.5px;
  line-height: 1.82;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.post-row__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-top: 10px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
}
.post-row__arrow {
  flex: none;
  margin-top: 2px;
  color: var(--ink-faint);
  opacity: 0;
  transform: translate(-4px, 4px);
  transition: opacity 0.25s, transform 0.3s var(--ease), color 0.25s;
}
.post-row:hover .post-row__arrow {
  opacity: 1;
  transform: translate(0, 0);
  color: var(--cat);
}
.post-row__bookmark {
  flex: none;
  width: 36px;
  height: 36px;
  margin-right: 6px;
  color: var(--ink-faint);
}
.post-row__bookmark:hover {
  color: var(--ink);
}
.post-row__bookmark.is-on {
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 55%, transparent);
  background: color-mix(in srgb, var(--accent) 9%, transparent);
}

.post-list-enter-active,
.post-list-leave-active,
.post-list-move {
  transition: opacity 0.35s var(--ease), transform 0.35s var(--ease);
}
.post-list-enter-from,
.post-list-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.writing-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: clamp(50px, 8vw, 90px) 16px 30px;
}
.writing-empty__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 600;
}
.writing-empty__desc {
  margin: 8px 0 22px;
  font-size: 13.5px;
  color: var(--ink-muted);
}

@media (max-width: 720px) {
  .writing-toolbar__inner {
    align-items: stretch;
    flex-direction: column;
  }
  .writing-tools {
    justify-content: space-between;
  }
  .writing-search {
    flex: 1;
  }
  .writing-search input {
    width: 100%;
    flex: 1;
  }
  .post-row__arrow {
    display: none;
  }
  .post-row__no {
    width: 20px;
  }
}
</style>
