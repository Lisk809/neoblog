import MarkdownIt from 'markdown-it'
import type Token from 'markdown-it/lib/token.mjs'
import anchor from 'markdown-it-anchor'
import footnote from 'markdown-it-footnote'
import { createHighlighterCore } from 'shiki/core'
import type { HighlighterCore, ShikiTransformer } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import themeVesper from 'shiki/themes/vesper.mjs'
import langJavaScript from 'shiki/langs/javascript.mjs'
import langTypeScript from 'shiki/langs/typescript.mjs'
import langCss from 'shiki/langs/css.mjs'
import langHtml from 'shiki/langs/html.mjs'
import langJson from 'shiki/langs/json.mjs'
import langBash from 'shiki/langs/bash.mjs'
import langMarkdown from 'shiki/langs/markdown.mjs'
import langVue from 'shiki/langs/vue.mjs'
import langYaml from 'shiki/langs/yaml.mjs'
import langPython from 'shiki/langs/python.mjs'
import { escapeHtml, countWords } from './utils'
import type { WordStats } from './utils'
import { isStaffLang, renderStaff } from './staff'

export interface TocItem {
  level: 2 | 3
  id: string
  text: string
}

export interface MarkdownEnv {
  toc: TocItem[]
}

export interface RenderResult {
  html: string
  toc: TocItem[]
  stats: WordStats
}

interface CodeBlock {
  code: string
  lang: string
  displayLang: string
  title: string
  lines: Set<number>
}

const LOADED_LANGS = new Set([
  'javascript',
  'typescript',
  'css',
  'html',
  'json',
  'shellscript',
  'markdown',
  'vue',
  'yaml',
  'python',
])

const LANG_ALIAS: Record<string, string> = {
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  sh: 'shellscript',
  bash: 'shellscript',
  zsh: 'shellscript',
  shell: 'shellscript',
  console: 'shellscript',
  yml: 'yaml',
  md: 'markdown',
  py: 'python',
  scss: 'css',
  less: 'css',
  htm: 'html',
}

const LANG_LABEL: Record<string, string> = {
  javascript: 'js',
  typescript: 'ts',
  css: 'css',
  html: 'html',
  json: 'json',
  shellscript: 'bash',
  markdown: 'md',
  vue: 'vue',
  yaml: 'yaml',
  python: 'py',
  text: 'text',
}

let highlighterPromise: Promise<HighlighterCore> | null = null

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [themeVesper],
      langs: [
        langJavaScript,
        langTypeScript,
        langCss,
        langHtml,
        langJson,
        langBash,
        langMarkdown,
        langVue,
        langYaml,
        langPython,
      ],
      engine: createJavaScriptRegexEngine(),
    })
  }
  return highlighterPromise
}

function slugifyHeading(str: string): string {
  const slug = String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s\-_]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'section'
}

function extractInlineText(inlineToken: Token | undefined): string {
  if (!inlineToken || !Array.isArray(inlineToken.children)) return ''
  let out = ''
  for (const child of inlineToken.children) {
    if (child.type === 'text' || child.type === 'code_inline') out += child.content
    else if (child.type === 'image') out += child.content || ''
    else if (child.type === 'softbreak' || child.type === 'hardbreak') out += ' '
  }
  return out.trim()
}

function parseFenceMeta(info: string): { title: string; lines: Set<number> } {
  const text = String(info || '')
  let title = ''
  const titleMatch = text.match(/title=(?:"([^"]*)"|'([^']*)')/)
  if (titleMatch) title = titleMatch[1] ?? titleMatch[2] ?? ''
  const lines = new Set<number>()
  const braceMatch = text.match(/\{([^}]*)\}/)
  if (braceMatch) {
    for (const part of braceMatch[1].split(',')) {
      const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
      if (!m) continue
      const start = Number(m[1])
      const end = m[2] ? Number(m[2]) : start
      if (start > end || end - start > 400) continue
      for (let n = start; n <= end; n++) lines.add(n)
    }
  }
  return { title, lines }
}

function resolveLang(langToken: string): string {
  const token = String(langToken || '').toLowerCase()
  if (!token) return 'text'
  if (LOADED_LANGS.has(token)) return token
  return LANG_ALIAS[token] || 'text'
}

function labelFor(lang: string, langToken: string): string {
  if (lang === 'text') return langToken || 'text'
  return LANG_LABEL[lang] || lang
}

async function highlightBlock({ code, lang, displayLang, title, lines }: CodeBlock): Promise<string> {
  let body: string
  try {
    const highlighter = await getHighlighter()
    const transformers: ShikiTransformer[] = lines.size
      ? [
          {
            name: 'line-highlight',
            line(node, line) {
              if (lines.has(line)) this.addClassToHast(node, 'line-hl')
            },
          },
        ]
      : []
    body = highlighter.codeToHtml(code, {
      lang,
      theme: 'vesper',
      transformers,
    })
  } catch (err) {
    console.warn('[markdown] Shiki 高亮失败，回退为纯文本：', err instanceof Error ? err.message : err)
    body = `<pre class="shiki-fallback"><code>${escapeHtml(code)}</code></pre>`
  }
  const titleHtml = title ? `<span class="code-title">${escapeHtml(title)}</span>` : ''
  return (
    `<div class="code-block" data-lang="${escapeHtml(lang)}">` +
    `<div class="code-head">` +
    `<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>` +
    `<span class="code-lang">${escapeHtml(displayLang || labelFor(lang, lang))}</span>` +
    titleHtml +
    `<button type="button" class="code-copy" aria-label="复制代码">复制</button>` +
    `</div>` +
    `<div class="code-body">${body}</div>` +
    `</div>\n`
  )
}

function createRenderer(): MarkdownIt {
  const md = new MarkdownIt({
    html: false,
    linkify: true,
    typographer: true,
    breaks: false,
  })

  md.use(anchor, {
    level: [2, 3],
    slugify: slugifyHeading,
  })
  md.use(footnote)

  // 独占一段的图片升级为 <figure>，便于配图注
  md.core.ruler.after('inline', 'yubai_figure', (state) => {
    const tokens = state.tokens
    for (let i = 0; i + 2 < tokens.length; i++) {
      const open = tokens[i]
      const inline = tokens[i + 1]
      const close = tokens[i + 2]
      if (open.type !== 'paragraph_open' || inline.type !== 'inline' || close.type !== 'paragraph_close') continue
      if (open.hidden) continue
      const meaningful = (inline.children || []).filter(
        (t) => !(t.type === 'text' && !t.content.trim()) && t.type !== 'softbreak',
      )
      if (meaningful.length !== 1 || meaningful[0].type !== 'image') continue
      open.tag = 'figure'
      open.attrSet('class', 'md-figure')
      close.tag = 'figure'
      inline.meta = { ...(inline.meta || {}), figure: true }
    }
  })

  md.renderer.rules.paragraph_open = (tokens, idx, options, _env, self) => {
    if (tokens[idx].tag === 'figure') return '<figure class="md-figure">'
    return self.renderToken(tokens, idx, options)
  }

  md.renderer.rules.paragraph_close = (tokens, idx, options, _env, self) => {
    const token = tokens[idx]
    if (token.tag === 'figure') {
      const inline = tokens[idx - 1]
      const img = (inline?.children || []).find((t) => t.type === 'image')
      const alt = img ? img.content || '' : ''
      const title = img?.attrGet ? img.attrGet('title') || '' : ''
      const caption = title || alt
      return (caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : '') + '</figure>\n'
    }
    return self.renderToken(tokens, idx, options)
  }

  md.renderer.rules.image = (tokens, idx) => {
    const token = tokens[idx]
    const src = token.attrGet('src') || ''
    const alt = token.content || ''
    const title = token.attrGet('title') || ''
    return (
      `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"` +
      (title ? ` title="${escapeHtml(title)}"` : '') +
      ` loading="lazy" decoding="async" />`
    )
  }

  md.renderer.rules.link_open = (tokens, idx, options, _env, self) => {
    const href = tokens[idx].attrGet('href') || ''
    if (/^https?:\/\//i.test(href)) {
      tokens[idx].attrSet('target', '_blank')
      tokens[idx].attrSet('rel', 'noopener noreferrer')
    }
    return self.renderToken(tokens, idx, options)
  }

  md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const toc = (env as Partial<MarkdownEnv> | undefined)?.toc
    if (Array.isArray(toc) && (token.tag === 'h2' || token.tag === 'h3')) {
      const inline = tokens[idx + 1]
      toc.push({
        level: token.tag === 'h2' ? 2 : 3,
        id: token.attrGet('id') || '',
        text: extractInlineText(inline),
      })
    }
    return self.renderToken(tokens, idx, options)
  }

  md.renderer.rules.fence = (tokens, idx) => {
    const meta = tokens[idx].meta || {}
    if (Number.isInteger(meta.staffIndex)) return `<div data-staff-slot="${meta.staffIndex}"></div>\n`
    const index = Number.isInteger(meta.codeIndex) ? meta.codeIndex : -1
    return `<div data-code-slot="${index}"></div>\n`
  }

  return md
}

const md = createRenderer()

/**
 * 把 Markdown 渲染为 HTML。
 * 代码块先输出占位符，再异步交给 Shiki 高亮后写回。
 */
export async function renderMarkdown(source: unknown): Promise<RenderResult> {
  const src = String(source ?? '')
  const env: MarkdownEnv = { toc: [] }
  const tokens = md.parse(src, env)
  const blocks: CodeBlock[] = []
  const staffBlocks: string[] = []

  for (const token of tokens) {
    if (token.type !== 'fence') continue
    const info = token.info ? md.utils.unescapeAll(token.info).trim() : ''
    const langToken = (info.split(/\s+/)[0] || '').toLowerCase()
    if (isStaffLang(langToken)) {
      token.meta = { ...(token.meta || {}), staffIndex: staffBlocks.length }
      staffBlocks.push(token.content)
      continue
    }
    const lang = resolveLang(langToken)
    const { title, lines } = parseFenceMeta(info)
    token.meta = { ...(token.meta || {}), codeIndex: blocks.length }
    blocks.push({
      code: token.content.endsWith('\n') ? token.content.slice(0, -1) : token.content,
      lang,
      displayLang: labelFor(lang, langToken),
      title,
      lines,
    })
  }

  let html = md.renderer.render(tokens, md.options, env)

  staffBlocks.forEach((staffSource, i) => {
    html = html.replace(`<div data-staff-slot="${i}"></div>`, () => renderStaff(staffSource))
  })

  if (blocks.length) {
    const slots = await Promise.all(blocks.map((block) => highlightBlock(block)))
    slots.forEach((slotHtml, i) => {
      html = html.replace(`<div data-code-slot="${i}"></div>`, () => slotHtml)
    })
  }

  return { html, toc: env.toc, stats: countWords(src) }
}

export function renderMarkdownSync(source: unknown): string {
  // 仅用于短文本（如列表摘要）：代码块保留占位符，五线谱是同步渲染的
  const env: MarkdownEnv = { toc: [] }
  const tokens = md.parse(String(source ?? ''), env)
  const staffBlocks: string[] = []
  for (const token of tokens) {
    if (token.type !== 'fence') continue
    const info = token.info ? md.utils.unescapeAll(token.info).trim() : ''
    const langToken = (info.split(/\s+/)[0] || '').toLowerCase()
    if (isStaffLang(langToken)) {
      token.meta = { ...(token.meta || {}), staffIndex: staffBlocks.length }
      staffBlocks.push(token.content)
    }
  }
  let html = md.renderer.render(tokens, md.options, env)
  staffBlocks.forEach((staffSource, i) => {
    html = html.replace(`<div data-staff-slot="${i}"></div>`, () => renderStaff(staffSource))
  })
  return html
}
