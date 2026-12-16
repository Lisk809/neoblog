import { parse as parseYaml } from 'yaml'
import { renderMarkdown } from './markdown'
import type { TocItem } from './markdown'
import { countWords, deriveExcerpt } from './utils'
import type { WordStats } from './utils'
import { categoryMap } from '../data/site'
import type { CategoryKey } from '../data/site'

export interface Post {
  slug: string
  title: string
  date: string
  category: CategoryKey
  excerpt: string
  tags: string[]
  cover: string
  coverAlt: string
  featured: boolean
  html: string
  toc: TocItem[]
  stats: WordStats
}

export interface AdjacentPosts {
  newer: Post | null
  older: Post | null
}

interface RawPost {
  path: string
  raw: string
}

interface CompiledPost {
  slug: string
  title: string
  date: string
  category: CategoryKey
  excerpt: string
  tags: string[]
  cover: string
  coverAlt: string
  featured: boolean
  html: string
  toc: TocItem[]
  stats: WordStats
}

const rawPosts = import.meta.glob<string>('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function splitFrontmatter(raw: unknown): { data: Record<string, unknown>; body: string } {
  const text = String(raw ?? '').replace(/^\uFEFF/, '')
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) return { data: {}, body: text }
  let data: Record<string, unknown> = {}
  try {
    const parsed: unknown = parseYaml(match[1])
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      data = parsed as Record<string, unknown>
    }
  } catch (err) {
    console.warn('[content] frontmatter 解析失败：', err instanceof Error ? err.message : err)
  }
  return { data, body: match[2] || '' }
}

function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear()
    const m = String(value.getMonth() + 1).padStart(2, '0')
    const d = String(value.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  const str = String(value ?? '').trim()
  const m = str.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
  return str
}

function normalizeList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean)
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(/[,，]/)
      .map((v) => v.trim())
      .filter(Boolean)
  }
  return []
}

function isCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(categoryMap, value)
}

let posts: Post[] = []
let loadPromise: Promise<Post[]> | null = null

async function compileAll(): Promise<Post[]> {
  const entries: RawPost[] = Object.entries(rawPosts).map(([path, raw]) => ({ path, raw }))
  const compiled = await Promise.all(
    entries.map(async ({ path, raw }): Promise<CompiledPost | null> => {
      const file = path.split('/').pop() || ''
      const slug = file.replace(/\.md$/i, '')
      const { data, body } = splitFrontmatter(raw)
      if (data.draft === true) return null
      const category: CategoryKey = isCategoryKey(data.category) ? data.category : 'code'
      const { html, toc } = await renderMarkdown(body)
      const stats = countWords(body)
      return {
        slug,
        title: String(data.title || slug),
        date: normalizeDate(data.date),
        category,
        excerpt: String(data.excerpt || deriveExcerpt(body)),
        tags: normalizeList(data.tags),
        cover: data.cover ? String(data.cover) : '',
        coverAlt: String(data.coverAlt || ''),
        featured: data.featured === true,
        html,
        toc,
        stats,
      }
    }),
  )
  return compiled
    .filter((p): p is CompiledPost => p !== null)
    .sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1))
}

/** 在挂载应用之前调用一次；之后所有 getPost / getAllPosts 都可同步读取 */
export function loadContent(): Promise<Post[]> {
  if (!loadPromise) {
    loadPromise = compileAll().then((list) => {
      posts = list
      return posts
    })
  }
  return loadPromise
}

export function getAllPosts(): Post[] {
  return posts
}

export function getPost(slug: string): Post | null {
  return posts.find((p) => p.slug === slug) || null
}

export function getPostsByCategory(category: CategoryKey): Post[] {
  return posts.filter((p) => p.category === category)
}

export function getFeaturedPost(): Post | null {
  return posts.find((p) => p.featured) || posts[0] || null
}

/** 按时间顺序返回相邻文章：newer 更新的一篇，older 更早的一篇 */
export function getAdjacentPosts(slug: string): AdjacentPosts {
  const index = posts.findIndex((p) => p.slug === slug)
  if (index === -1) return { newer: null, older: null }
  return {
    newer: index > 0 ? posts[index - 1] : null,
    older: index < posts.length - 1 ? posts[index + 1] : null,
  }
}

export function countByCategory(): Record<CategoryKey, number> {
  const counts: Record<CategoryKey, number> = { code: 0, verse: 0, photo: 0, music: 0 }
  for (const post of posts) counts[post.category] += 1
  return counts
}

export function formatDate(iso: string): string {
  return String(iso || '').replace(/-/g, '.')
}

export function formatDateCN(iso: string): string {
  const parts = String(iso || '').split('-')
  if (parts.length < 3) return String(iso || '')
  return `${parts[0]} 年 ${Number(parts[1])} 月 ${Number(parts[2])} 日`
}
