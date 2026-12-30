import type { AbcVisualParams, AudioTracks, NoteTimingEvent, TuneObject } from 'abcjs'
import { escapeHtml } from './utils'

const STAFF_LANGS = new Set(['staff', 'score', 'sheet', 'abc'])

export function isStaffLang(lang: string): boolean {
  return STAFF_LANGS.has(String(lang || '').toLowerCase())
}

const SERIF = '"Cormorant Garamond", "Noto Serif SC", serif'

const ABC_FORMAT: NonNullable<AbcVisualParams['format']> = {
  titlefont: `${SERIF} 20 bold`,
  subtitlefont: `${SERIF} 14`,
  composerfont: `${SERIF} 13 italic`,
  tempofont: `${SERIF} 13 bold`,
  gchordfont: `${SERIF} 12 bold`,
  annotationfont: `${SERIF} 12`,
  partsfont: `${SERIF} 14`,
  measurefont: `${SERIF} 12 italic`,
  repeatfont: `${SERIF} 12`,
}

/**
 * 输出五线谱占位块（markdown-it fence 管线用，纯字符串、无 DOM 依赖）。
 * 真正的 SVG 由 mountStaffScores 在浏览器里交给 abcjs 渲染。
 */
export function renderStaff(source: unknown): string {
  const raw = String(source ?? '').trim()
  if (!raw) return staffErrorHtml('内容为空')
  return (
    `<figure class="md-staff">` +
    `<div class="md-staff__canvas"></div>` +
    `<div class="md-staff__bar">` +
    `<button type="button" class="md-staff__play" aria-pressed="false">▶ 播放</button>` +
    `</div>` +
    `<pre class="md-staff__source" hidden>${escapeHtml(raw)}</pre>` +
    `</figure>\n`
  )
}

function staffErrorHtml(message: string, source?: string): string {
  const pre = source ? `<pre class="md-staff__source">${escapeHtml(source)}</pre>` : ''
  return (
    `<figure class="md-staff md-staff--error">` +
    `<p class="md-staff__error-title">五线谱无法渲染 · ${escapeHtml(message)}</p>` +
    pre +
    `</figure>\n`
  )
}

type AbcjsModule = typeof import('abcjs')

let abcjsPromise: Promise<AbcjsModule> | null = null

function loadAbcjs(): Promise<AbcjsModule> {
  if (!abcjsPromise) {
    abcjsPromise = import('abcjs')
      .then((mod) => {
        const ns = mod as AbcjsModule & { default?: AbcjsModule }
        if (typeof ns.renderAbc === 'function') return ns
        if (ns.default && typeof ns.default.renderAbc === 'function') return ns.default
        throw new Error('abcjs 导出缺少 renderAbc')
      })
      .catch((err: unknown) => {
        abcjsPromise = null
        throw err
      })
  }
  return abcjsPromise
}

// abcjs 把空行当作曲目结束（TuneBook 在首个空行处截断），单块只嵌入一首曲子，渲染前去掉空行
function normalizeAbc(source: string): string {
  return source
    .replace(/\r\n?/g, '\n')
    .replace(/\n[ \t]*\n+/g, '\n')
    .trim()
}

function showStaffError(figure: HTMLElement): void {
  figure.classList.add('md-staff--error')
  const canvas = figure.querySelector('.md-staff__canvas')
  canvas?.remove()
  figure.querySelector('.md-staff__bar')?.remove()
  const pre = figure.querySelector<HTMLElement>('.md-staff__source')
  if (pre) pre.hidden = false
  const title = document.createElement('p')
  title.className = 'md-staff__error-title'
  title.textContent = '五线谱无法渲染 · 请检查 ABC 记谱语法'
  figure.prepend(title)
}

/* --------------------------------------------------------------------------
 * 播放：用 Web Audio 回放本地 FluidR3_GM 钢琴采样（public/soundfonts/），
 * 播放线是一条半透明矩形，插在 SVG 最底层（音符后面），随进度在谱线上移动。
 * -------------------------------------------------------------------------- */

const SVG_NS = 'http://www.w3.org/2000/svg'
const PLAYHEAD_WIDTH = 6
const NOTES_LOOKAHEAD_SEC = 0.06
const NOTES_RELEASE_SEC = 0.2
const PIANO_BASE = `${import.meta.env.BASE_URL}soundfonts/FluidR3_GM/acoustic_grand_piano-mp3/`
const NOTE_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const MIN_PITCH = 21
const MAX_PITCH = 108

type AudioContextCtor = typeof AudioContext

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    AudioContext?: AudioContextCtor
    webkitAudioContext?: AudioContextCtor
  }
  return w.AudioContext ?? w.webkitAudioContext ?? null
}

let sharedAudioCtx: AudioContext | null = null

function ensureAudioContext(): AudioContext | null {
  if (sharedAudioCtx) return sharedAudioCtx
  const Ctor = getAudioContextCtor()
  if (!Ctor) return null
  try {
    sharedAudioCtx = new Ctor()
  } catch (err) {
    console.warn('[staff] 创建音频上下文失败：', err instanceof Error ? err.message : err)
    return null
  }
  return sharedAudioCtx
}

function sampleNameForPitch(pitch: number): string {
  const p = Math.max(MIN_PITCH, Math.min(MAX_PITCH, Math.round(pitch)))
  return `${NOTE_NAMES[p % 12]}${Math.floor(p / 12) - 1}`
}

const sampleBuffers = new Map<string, AudioBuffer>()
const sampleLoading = new Map<string, Promise<AudioBuffer | null>>()

function loadSample(ctx: AudioContext, name: string): Promise<AudioBuffer | null> {
  const cached = sampleBuffers.get(name)
  if (cached) return Promise.resolve(cached)
  const pending = sampleLoading.get(name)
  if (pending) return pending
  const job = fetch(`${PIANO_BASE}${name}.mp3`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.arrayBuffer()
    })
    .then((data) => ctx.decodeAudioData(data))
    .then((buffer) => {
      sampleBuffers.set(name, buffer)
      return buffer
    })
    .catch((err: unknown) => {
      console.warn(`[staff] 钢琴采样 ${name} 加载失败：`, err instanceof Error ? err.message : err)
      return null
    })
    .finally(() => {
      sampleLoading.delete(name)
    })
  sampleLoading.set(name, job)
  return job
}

function isPositioned(ev: NoteTimingEvent | undefined): ev is NoteTimingEvent & { left: number } {
  return !!ev && typeof ev.left === 'number'
}

interface StaffPlayer {
  figure: HTMLElement
  stop: () => void
}

let activePlayer: StaffPlayer | null = null

/** 停止当前正在播放的五线谱（切换文章或离开页面时调用）。 */
export function stopStaffPlayback(): void {
  activePlayer?.stop()
}

function attachPlayback(abcjs: AbcjsModule, figure: HTMLElement, tune: TuneObject): void {
  const foundButton = figure.querySelector<HTMLButtonElement>('.md-staff__play')
  const foundSvg = figure.querySelector<SVGSVGElement>('.md-staff__canvas svg')
  if (!foundButton || !foundSvg) return
  const button: HTMLButtonElement = foundButton
  const svg: SVGSVGElement = foundSvg

  if (!getAudioContextCtor()) {
    button.disabled = true
    button.textContent = '此浏览器不支持音频播放'
    return
  }

  let prepared = false
  let noteTimings: NoteTimingEvent[] = []
  let audioTracks: AudioTracks | null = null
  let requiredSamples: string[] = []
  let secPerUnit = 0
  let totalMs = 0
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let sources: AudioScheduledSourceNode[] = []
  let playhead: SVGRectElement | null = null
  let raf = 0
  let startAt = 0
  let playing = false
  let cursor = 0
  let viewW = 0
  let viewH = 0

  const player: StaffPlayer = { figure, stop: () => stop() }

  function prepare(): boolean {
    if (prepared) return true
    try {
      const bpm = tune.getBpm()
      // 多谱表乐谱的伴奏已写在声部里，不再叠加 abcjs 由和弦标记自动生成的伴奏轨
      const multiStaff = tune.lines.some((line) => (line.staff?.length ?? 0) > 1)
      const audio = tune.setUpAudio({ qpm: bpm, chordsOff: multiStaff })
      noteTimings = new abcjs.TimingCallbacks(tune, { qpm: bpm }).noteTimings
      const meter = tune.getMeterFraction()
      const meterSize = meter.den ? meter.num / meter.den : 1
      secPerUnit = tune.millisecondsPerMeasure(audio.tempo) / 1000 / meterSize
      totalMs = noteTimings.length > 0 ? noteTimings[noteTimings.length - 1].milliseconds : 0
      if (!(totalMs > 0) || !(secPerUnit > 0)) throw new Error('无法计算乐曲时长')
      const names = new Set<string>()
      for (const track of audio.tracks) {
        for (const ev of track) {
          if (ev.cmd === 'note' && typeof ev.pitch === 'number') {
            names.add(sampleNameForPitch(ev.pitch))
          }
        }
      }
      requiredSamples = [...names]
      audioTracks = audio
      prepared = true
      return true
    } catch (err) {
      console.warn('[staff] 播放准备失败：', err instanceof Error ? err.message : err)
      noteTimings = []
      audioTracks = null
      requiredSamples = []
      return false
    }
  }

  function schedule(t0: number, masterNode: GainNode): void {
    if (!ctx || !audioTracks) return
    for (const track of audioTracks.tracks) {
      for (const ev of track) {
        if (ev.cmd !== 'note') continue
        const pitch = ev.pitch
        if (typeof pitch !== 'number') continue
        const buffer = sampleBuffers.get(sampleNameForPitch(pitch))
        if (!buffer) continue
        const start = t0 + ev.start * secPerUnit
        const dur = Math.max(0.08, (ev.duration || 0.25) * secPerUnit)
        const end = start + dur
        const src = ctx.createBufferSource()
        src.buffer = buffer
        const gain = ctx.createGain()
        const peak = Math.max(0.03, Math.min(0.85, ((ev.volume || 90) / 127) * 0.85))
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.008)
        const sustainEnd = Math.max(start + 0.009, end)
        gain.gain.setValueAtTime(peak, sustainEnd)
        gain.gain.exponentialRampToValueAtTime(0.0001, sustainEnd + NOTES_RELEASE_SEC)
        src.connect(gain)
        gain.connect(masterNode)
        src.start(start)
        src.stop(sustainEnd + NOTES_RELEASE_SEC + 0.05)
        sources.push(src)
      }
    }
  }

  function start(audioCtx: AudioContext): void {
    const t0 = audioCtx.currentTime + NOTES_LOOKAHEAD_SEC
    startAt = t0
    cursor = 0
    playing = true
    const vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number)
    viewW = vb.length === 4 && vb[2] > 0 ? vb[2] : 0
    viewH = vb.length === 4 && vb[3] > 0 ? vb[3] : 0
    master = audioCtx.createGain()
    master.gain.value = 0.7
    master.connect(audioCtx.destination)
    schedule(t0, master)
    playhead = document.createElementNS(SVG_NS, 'rect')
    playhead.setAttribute('class', 'md-staff__playhead')
    playhead.setAttribute('rx', '3')
    playhead.setAttribute('visibility', 'hidden')
    svg.insertBefore(playhead, svg.firstChild)
    button.textContent = '■ 停止'
    button.classList.add('is-playing')
    button.setAttribute('aria-pressed', 'true')
    raf = requestAnimationFrame(tick)
  }

  function tick(): void {
    if (!playing || !ctx) return
    const elapsed = (ctx.currentTime - startAt) * 1000
    if (elapsed >= totalMs) {
      stop()
      return
    }
    renderPlayhead(elapsed)
    raf = requestAnimationFrame(tick)
  }

  function renderPlayhead(elapsedMs: number): void {
    if (!playhead) return
    while (cursor < noteTimings.length - 1 && noteTimings[cursor + 1].milliseconds <= elapsedMs) cursor++
    let cur = cursor
    while (cur >= 0 && !isPositioned(noteTimings[cur])) cur--
    if (cur < 0) {
      // 还未到第一个可定位事件（如开头的弱起/小节线），先停在第一个音符处
      cur = 0
      while (cur < noteTimings.length && !isPositioned(noteTimings[cur])) cur++
      if (cur >= noteTimings.length) return
    }
    const ev = noteTimings[cur]
    if (!isPositioned(ev)) return
    let next = Math.max(cursor, cur) + 1
    while (next < noteTimings.length && !isPositioned(noteTimings[next])) next++
    const nx = next < noteTimings.length ? noteTimings[next] : undefined
    const x0 = ev.left
    const x1 = ev.endX ?? x0
    const ms0 = ev.milliseconds
    const ms1 = isPositioned(nx) ? nx.milliseconds : totalMs
    const span = ms1 - ms0
    const ratio = span > 0 ? Math.min(1, Math.max(0, (elapsedMs - ms0) / span)) : 1
    let x = x0 + (x1 - x0) * ratio
    if (viewW > 0) x = Math.min(viewW - PLAYHEAD_WIDTH / 2, Math.max(PLAYHEAD_WIDTH / 2, x))
    const top = ev.top ?? 0
    const height = Math.abs(ev.height ?? 0)
    const y = Math.max(0, top - 3)
    let h = height + 6
    if (viewH > 0 && y + h > viewH) h = Math.max(8, viewH - y)
    playhead.setAttribute('x', (x - PLAYHEAD_WIDTH / 2).toFixed(1))
    playhead.setAttribute('y', y.toFixed(1))
    playhead.setAttribute('width', String(PLAYHEAD_WIDTH))
    playhead.setAttribute('height', h.toFixed(1))
    playhead.setAttribute('visibility', 'visible')
  }

  function stop(): void {
    playing = false
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
    if (playhead) {
      playhead.remove()
      playhead = null
    }
    const oldMaster = master
    const oldSources = sources
    master = null
    sources = []
    if (oldMaster) {
      if (ctx) {
        const now = ctx.currentTime
        try {
          oldMaster.gain.cancelScheduledValues(now)
          oldMaster.gain.setTargetAtTime(0, now, 0.02)
        } catch {
          /* 音频上下文可能已关闭 */
        }
      }
      setTimeout(() => {
        for (const src of oldSources) {
          try {
            src.stop()
          } catch {
            /* 已停止 */
          }
          try {
            src.disconnect()
          } catch {
            /* 已断开 */
          }
        }
        try {
          oldMaster.disconnect()
        } catch {
          /* 已断开 */
        }
      }, 90)
    }
    if (activePlayer === player) activePlayer = null
    button.textContent = '▶ 播放'
    button.classList.remove('is-playing')
    button.setAttribute('aria-pressed', 'false')
  }

  function toggle(): void {
    if (playing) {
      stop()
      return
    }
    const audioCtx = ensureAudioContext()
    if (!audioCtx) {
      button.disabled = true
      button.textContent = '此浏览器不支持音频播放'
      return
    }
    ctx = audioCtx
    button.disabled = true
    button.textContent = '准备中…'
    audioCtx
      .resume()
      .then(async () => {
        if (!figure.isConnected || playing) return
        if (!prepare()) {
          button.textContent = '无法播放'
          return
        }
        if (requiredSamples.some((name) => !sampleBuffers.has(name))) {
          button.textContent = '载入音色…'
          const loaded = await Promise.all(requiredSamples.map((name) => loadSample(audioCtx, name)))
          if (!figure.isConnected || playing) return
          if (!loaded.some(Boolean)) {
            button.textContent = '无法播放'
            return
          }
        }
        if (activePlayer && activePlayer !== player) activePlayer.stop()
        start(audioCtx)
        activePlayer = player
      })
      .catch((err: unknown) => {
        console.warn('[staff] 播放失败：', err instanceof Error ? err.message : err)
        button.textContent = '▶ 播放'
      })
      .finally(() => {
        if (figure.isConnected) button.disabled = false
      })
  }

  button.addEventListener('click', toggle)
}

/**
 * 扫描 root 里尚未渲染的 .md-staff 占位块，用 abcjs 渲染为 SVG。
 * abcjs 体积较大，按需动态加载；重复调用只处理新块。
 */
export async function mountStaffScores(root: ParentNode): Promise<void> {
  if (activePlayer && !activePlayer.figure.isConnected) activePlayer.stop()
  if (!root.querySelector('.md-staff:not([data-staff-ready])')) return

  let abcjs: AbcjsModule
  try {
    abcjs = await loadAbcjs()
  } catch (err) {
    console.warn('[staff] abcjs 加载失败：', err instanceof Error ? err.message : err)
    root.querySelectorAll<HTMLElement>('.md-staff:not([data-staff-ready])').forEach((figure) => {
      figure.dataset.staffReady = 'true'
      showStaffError(figure)
    })
    return
  }

  const figures = root.querySelectorAll<HTMLElement>('.md-staff:not([data-staff-ready])')
  for (const figure of figures) {
    if (!figure.isConnected) continue
    figure.dataset.staffReady = 'true'
    const canvas = figure.querySelector<HTMLElement>('.md-staff__canvas')
    const pre = figure.querySelector<HTMLElement>('.md-staff__source')
    if (!canvas) continue
    const source = normalizeAbc(pre?.textContent || '')
    const width = canvas.clientWidth > 0 ? canvas.clientWidth : 720
    const staffwidth = Math.max(280, Math.min(760, Math.round(width)))
    try {
      const tunes = abcjs.renderAbc(canvas, source, {
        add_classes: true,
        responsive: 'resize',
        staffwidth,
        paddingtop: 2,
        paddingbottom: 2,
        paddingleft: 0,
        paddingright: 0,
        wrap: { preferredMeasuresPerLine: 0, minSpacing: 1.6, maxSpacing: 2.6 },
        format: ABC_FORMAT,
      })
      const tune = tunes[0]
      const failed =
        !tune || (Array.isArray(tune.warnings) && tune.warnings.length > 0) || !canvas.querySelector('svg')
      if (failed) showStaffError(figure)
      else attachPlayback(abcjs, figure, tune)
    } catch (err) {
      console.warn('[staff] abcjs 渲染失败：', err instanceof Error ? err.message : err)
      showStaffError(figure)
    }
  }
}
