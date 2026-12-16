<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, Music2, Play, RotateCcw, Shuffle, Square } from 'lucide-vue-next'
import { readStore, writeStore } from '../lib/utils'

/* ---------- 音高 ---------- */
interface NoteDef {
  name: string
  label: string
  octave: number
  midi: number
  freq: number
}

const NOTE_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const SEMITONES = [0, 2, 4, 5, 7, 9, 11]
const STEPS = 16

function buildNotes(): NoteDef[] {
  const ascending: NoteDef[] = []
  for (let octave = 4; octave <= 6; octave++) {
    for (let i = 0; i < NOTE_NAMES.length; i++) {
      if (octave === 6 && i > 0) break
      const midi = 12 * (octave + 1) + (SEMITONES[i] as number)
      ascending.push({
        name: `${NOTE_NAMES[i]}${octave}`,
        label: NOTE_NAMES[i] as string,
        octave,
        midi,
        freq: 440 * 2 ** ((midi - 69) / 12),
      })
    }
  }
  return ascending.reverse()
}

const NOTES: NoteDef[] = buildNotes()
const ROW_OF: Record<string, number> = {}
NOTES.forEach((note, index) => {
  ROW_OF[note.name] = index
})

function createGrid(): boolean[][] {
  return Array.from({ length: NOTES.length }, () => Array.from({ length: STEPS }, () => false))
}

/* ---------- 预设 ---------- */
interface Preset {
  key: string
  label: string
  title: string
  pattern: string[]
}

const PRESETS: Preset[] = [
  {
    key: 'morning',
    label: '晨间',
    title: '晨间练习',
    pattern: [
      '................',
      '............x...',
      '....x...x.......',
      'x............x.x',
      '.........x......',
      '.x.x.x.x........',
      '..............x.',
      '..x...x...x.....',
      '..............x.',
      '......x...x.....',
      '..x.........x...',
      '........x.......',
      '....x...........',
      '................',
      'x...............',
    ],
  },
  {
    key: 'rainy',
    label: '雨夜',
    title: '雨夜',
    pattern: [
      '................',
      '................',
      '...x...x........',
      '...............x',
      '.......x........',
      '..x........x....',
      '..............x.',
      '.x....x...x.....',
      '.............x..',
      'x....x..........',
      '.........x..x...',
      '....x...........',
      '.........x......',
      '................',
      '........x.......',
    ],
  },
  {
    key: 'twinkle',
    label: '小星星',
    title: '小星星',
    pattern: [
      '................',
      '................',
      '....xx..........',
      '..xx..xx........',
      '........xx......',
      '..........xx....',
      '............xx..',
      'xx............x.',
      '................',
      '................',
      '......x.....x...',
      '........x.......',
      '....x...........',
      '................',
      'x.............x.',
    ],
  },
]

/* ---------- 随机小品 ---------- */
const PROGRESSIONS: string[][] = [
  ['C', 'Am', 'F', 'G'],
  ['C', 'F', 'C', 'G'],
  ['Am', 'F', 'C', 'G'],
  ['C', 'Am', 'Dm', 'G'],
  ['Am', 'F', 'G', 'C'],
  ['C', 'Em', 'F', 'G'],
]

const CHORDS: Record<string, string[]> = {
  C: ['C4', 'E4', 'G4', 'C5', 'E5', 'G5'],
  Am: ['A4', 'C5', 'E5', 'A5'],
  F: ['F4', 'A4', 'C5', 'F5', 'A5'],
  G: ['G4', 'B4', 'D5', 'G5', 'B5'],
  Dm: ['D4', 'F4', 'A4', 'D5', 'F5', 'A5'],
  Em: ['E4', 'G4', 'B4', 'E5', 'G5', 'B5'],
}

function randomPiece(): boolean[][] {
  const g = createGrid()
  const prog = PROGRESSIONS[Math.floor(Math.random() * PROGRESSIONS.length)] as string[]
  prog.forEach((chord, bar) => {
    const tones = CHORDS[chord] || (CHORDS.C as string[])
    const base = bar * 4
    const bassRow = ROW_OF[tones[0] as string]
    if (bassRow !== undefined && g[bassRow]) g[bassRow]![base] = true
    if (tones[2] && Math.random() < 0.5) {
      const row = ROW_OF[tones[2] as string]
      if (row !== undefined && g[row]) g[row]![base + 2] = true
    }
    for (let s = 1; s <= 3; s++) {
      if (Math.random() > (s === 2 ? 0.4 : 0.68)) continue
      const pick = tones[1 + Math.floor(Math.random() * (tones.length - 1))] as string
      const row = ROW_OF[pick]
      if (row !== undefined && g[row]) g[row]![base + s] = true
    }
    if (tones.length > 3 && Math.random() < 0.55) {
      const row = ROW_OF[tones[tones.length - 1] as string]
      if (row !== undefined && g[row]) g[row]![base + 3] = true
    }
  })
  const finalTones = CHORDS[prog[3] as string] || (CHORDS.C as string[])
  const finalRow = ROW_OF[finalTones[0] as string]
  if (finalRow !== undefined && g[finalRow]) g[finalRow]![STEPS - 1] = true
  return g
}

/* ---------- 速度 ---------- */
interface Tempo {
  name: string
  label: string
  bpm: number
}

const TEMPOS: Tempo[] = [
  { name: 'Adagio', label: '柔板', bpm: 66 },
  { name: 'Andante', label: '行板', bpm: 84 },
  { name: 'Moderato', label: '中板', bpm: 100 },
  { name: 'Allegretto', label: '小快板', bpm: 120 },
  { name: 'Allegro', label: '快板', bpm: 144 },
]

/* ---------- 状态 ---------- */
const STORE_KEY = 'neoblog:piano'

interface StoredPiano {
  title: string
  tempoIndex: number
  grid: boolean[][]
}

const title = ref('未命名小品')
const tempoIndex = ref(2)
const grid = ref<boolean[][]>(createGrid())
const playing = ref(false)
const activeCol = ref(-1)
const hoverCol = ref(-1)
const paintMode = ref(false)
const savedAt = ref('')
const notice = ref('')

const tempo = computed<Tempo>(() => TEMPOS[tempoIndex.value] || (TEMPOS[2] as Tempo))
const savedText = computed(() => notice.value || savedAt.value)

function isValidGrid(value: unknown): value is boolean[][] {
  if (!Array.isArray(value) || value.length !== NOTES.length) return false
  return value.every(
    (row) => Array.isArray(row) && row.length === STEPS && row.every((cell) => typeof cell === 'boolean'),
  )
}

function applyPattern(pattern: string[]): void {
  const next = createGrid()
  for (let row = 0; row < NOTES.length; row++) {
    const line = pattern[row] || ''
    const target = next[row] as boolean[]
    for (let col = 0; col < STEPS; col++) target[col] = line[col] === 'x'
  }
  grid.value = next
}

function loadPreset(key: string): void {
  const preset = PRESETS.find((p) => p.key === key)
  if (!preset) return
  title.value = preset.title
  applyPattern(preset.pattern)
  savedAt.value = ''
}

function gridMatches(pattern: string[]): boolean {
  for (let row = 0; row < NOTES.length; row++) {
    const line = pattern[row] || ''
    const gridRow = grid.value[row]
    for (let col = 0; col < STEPS; col++) {
      if (Boolean(gridRow?.[col]) !== (line[col] === 'x')) return false
    }
  }
  return true
}

const activePreset = computed(() => PRESETS.find((p) => gridMatches(p.pattern))?.key || '')

function hydrate(): void {
  const stored = readStore<unknown>(STORE_KEY, null)
  if (stored && typeof stored === 'object') {
    const data = stored as Partial<StoredPiano>
    if (typeof data.title === 'string') title.value = data.title
    if (
      typeof data.tempoIndex === 'number' &&
      Number.isInteger(data.tempoIndex) &&
      data.tempoIndex >= 0 &&
      data.tempoIndex < TEMPOS.length
    ) {
      tempoIndex.value = data.tempoIndex
    }
    if (isValidGrid(data.grid)) {
      grid.value = data.grid.map((row) => row.slice())
      return
    }
  }
  loadPreset('morning')
}
hydrate()

/* ---------- 草稿自动保存 ---------- */
let saveTimer: number | null = null

function persist(): void {
  const payload: StoredPiano = { title: title.value, tempoIndex: tempoIndex.value, grid: grid.value }
  writeStore(STORE_KEY, payload)
  const d = new Date()
  savedAt.value = `本机已存 · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

watch(
  [title, tempoIndex, grid],
  () => {
    if (saveTimer) window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(persist, 400)
  },
  { deep: true },
)

/* ---------- Web Audio ---------- */
interface AudioChain {
  ctx: AudioContext
  bus: GainNode
}

const PARTIALS: [number, number, number][] = [
  [1, 1, 2.4],
  [2, 0.4, 1.5],
  [3, 0.18, 0.95],
  [4.02, 0.12, 0.55],
]

const LOOKAHEAD_MS = 25
const SCHEDULE_AHEAD = 0.12

let chain: AudioChain | null = null
let lookaheadTimer: number | null = null
let rafId: number | null = null
let nextStepTime = 0
let nextStepIndex = 0
let noticeTimer: number | null = null
const uiQueue: { col: number; time: number }[] = []

function warn(message: string): void {
  notice.value = message
  if (noticeTimer) window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    notice.value = ''
  }, 3600)
}

function ensureAudio(): AudioChain {
  if (chain) {
    if (chain.ctx.state === 'suspended') void chain.ctx.resume()
    return chain
  }
  const Ctor: typeof AudioContext | undefined =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) throw new Error('Web Audio 不可用')
  const ctx = new Ctor()
  const bus = ctx.createGain()
  bus.gain.value = 0.9

  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -18
  comp.knee.value = 18
  comp.ratio.value = 3
  comp.attack.value = 0.004
  comp.release.value = 0.25
  bus.connect(comp)
  comp.connect(ctx.destination)

  const delay = ctx.createDelay(1)
  delay.delayTime.value = 0.28
  const feedback = ctx.createGain()
  feedback.gain.value = 0.24
  const wet = ctx.createGain()
  wet.gain.value = 0.2
  bus.connect(delay)
  delay.connect(feedback)
  feedback.connect(delay)
  delay.connect(wet)
  wet.connect(comp)

  chain = { ctx, bus }
  return chain
}

function playNote(freq: number, time: number, velocity = 1): void {
  if (!chain) return
  const { ctx, bus } = chain
  const voice = ctx.createGain()
  voice.gain.setValueAtTime(0.0001, time)
  voice.gain.exponentialRampToValueAtTime(0.34 * velocity, time + 0.006)
  voice.gain.exponentialRampToValueAtTime(0.0001, time + 2.4)
  voice.connect(bus)

  for (const [mult, amp, decay] of PARTIALS) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq * mult
    const partialGain = ctx.createGain()
    partialGain.gain.setValueAtTime(0.0001, time)
    partialGain.gain.exponentialRampToValueAtTime(amp, time + 0.004)
    partialGain.gain.exponentialRampToValueAtTime(0.0001, time + decay)
    osc.connect(partialGain)
    partialGain.connect(voice)
    if (mult === 1) {
      osc.onended = () => voice.disconnect()
    }
    osc.start(time)
    osc.stop(time + decay + 0.05)
  }
}

function scheduleStep(step: number, time: number): void {
  if (!chain) return
  for (let row = 0; row < NOTES.length; row++) {
    if (grid.value[row]?.[step]) {
      const note = NOTES[row]
      if (note) playNote(note.freq, time, 0.95)
    }
  }
  uiQueue.push({ col: step, time })
}

function scheduler(): void {
  if (!chain || !playing.value) return
  const ctx = chain.ctx
  while (nextStepTime < ctx.currentTime + SCHEDULE_AHEAD) {
    scheduleStep(nextStepIndex, nextStepTime)
    nextStepTime += 60 / tempo.value.bpm
    nextStepIndex = (nextStepIndex + 1) % STEPS
  }
}

function uiTick(): void {
  if (!chain) return
  const now = chain.ctx.currentTime
  while (uiQueue.length && (uiQueue[0] as { col: number; time: number }).time <= now + 0.02) {
    const item = uiQueue.shift()
    if (item) activeCol.value = item.col
  }
  if (playing.value) rafId = window.requestAnimationFrame(uiTick)
}

function startPlayback(): void {
  try {
    const { ctx } = ensureAudio()
    if (ctx.state === 'suspended') void ctx.resume()
    playing.value = true
    nextStepIndex = 0
    nextStepTime = ctx.currentTime + 0.08
    uiQueue.length = 0
    scheduler()
    if (lookaheadTimer) window.clearInterval(lookaheadTimer)
    lookaheadTimer = window.setInterval(scheduler, LOOKAHEAD_MS)
    if (rafId) window.cancelAnimationFrame(rafId)
    rafId = window.requestAnimationFrame(uiTick)
  } catch {
    playing.value = false
    warn('这台设备暂时发不出声音（Web Audio 不可用）')
  }
}

function stopPlayback(): void {
  playing.value = false
  if (lookaheadTimer) {
    window.clearInterval(lookaheadTimer)
    lookaheadTimer = null
  }
  if (rafId) {
    window.cancelAnimationFrame(rafId)
    rafId = null
  }
  uiQueue.length = 0
  activeCol.value = -1
}

function togglePlay(): void {
  if (playing.value) stopPlayback()
  else startPlayback()
}

function previewNote(rowIndex: number): void {
  const note = NOTES[rowIndex]
  if (!note) return
  try {
    const { ctx } = ensureAudio()
    playNote(note.freq, ctx.currentTime + 0.02, 0.8)
  } catch {
    /* 无法发声时保持安静 */
  }
}

/* ---------- 编辑 ---------- */
let paintValue = true

function toggleCell(row: number, col: number): void {
  const line = grid.value[row]
  if (!line) return
  const next = !line[col]
  line[col] = next
  if (next && !playing.value) previewNote(row)
}

function onCellPointerDown(event: PointerEvent, row: number, col: number): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  const line = grid.value[row]
  if (!line) return
  const next = !line[col]
  line[col] = next
  paintValue = next
  paintMode.value = event.pointerType === 'mouse'
  if (next && !playing.value) previewNote(row)
  if (event.pointerType === 'mouse') event.preventDefault()
}

function onCellPointerEnter(row: number, col: number): void {
  hoverCol.value = col
  if (!paintMode.value) return
  const line = grid.value[row]
  if (!line || line[col] === paintValue) return
  line[col] = paintValue
  if (paintValue && !playing.value) previewNote(row)
}

function onCellClick(event: MouseEvent, row: number, col: number): void {
  if (event.detail === 0) toggleCell(row, col)
}

function endPaint(): void {
  paintMode.value = false
}

function clearGrid(): void {
  if (playing.value) stopPlayback()
  grid.value = createGrid()
}

function randomize(): void {
  title.value = '随机小品'
  grid.value = randomPiece()
  savedAt.value = ''
}

function cycleTempo(): void {
  tempoIndex.value = (tempoIndex.value + 1) % TEMPOS.length
}

onMounted(() => {
  window.addEventListener('pointerup', endPaint)
  window.addEventListener('pointercancel', endPaint)
})

onBeforeUnmount(() => {
  stopPlayback()
  window.removeEventListener('pointerup', endPaint)
  window.removeEventListener('pointercancel', endPaint)
  if (saveTimer) window.clearTimeout(saveTimer)
  if (noticeTimer) window.clearTimeout(noticeTimer)
  const payload: StoredPiano = { title: title.value, tempoIndex: tempoIndex.value, grid: grid.value }
  writeStore(STORE_KEY, payload)
})
</script>

<template>
  <div class="page piano-view">
    <header class="page-head">
      <div class="container page-head__inner">
        <p class="eyebrow page-head__eyebrow">Piano · 琴房</p>
        <h1 class="page-head__title">十六格<span class="hand">八音盒</span></h1>
        <p class="page-head__desc">
          不用乐理，也不用下载任何音源：点亮格子，就有一段四小节的旋律。
          声音由 Web Audio 当场合成，草稿自己存在这台设备里。
        </p>
      </div>
      <span class="page-head__watermark" aria-hidden="true">Piano</span>
    </header>

    <section class="container piano-stage" aria-label="八音盒编辑器">
      <div class="piano-panel" v-reveal>
        <div class="piano-panel__top">
          <label class="piano-title">
            <span class="piano-title__eyebrow">Title · 曲名</span>
            <input v-model="title" type="text" maxlength="24" class="piano-title__input" aria-label="曲名" />
          </label>
          <div class="piano-panel__controls">
            <button type="button" class="piano-tempo" title="点击切换速度" @click="cycleTempo">
              <Music2 :size="14" :stroke-width="1.7" />
              <span>{{ tempo.name }} · {{ tempo.label }}</span>
              <i>♩ = {{ tempo.bpm }}</i>
            </button>
            <button type="button" class="btn piano-play" :class="{ 'is-playing': playing }" @click="togglePlay">
              <Square v-if="playing" :size="13" :stroke-width="1.8" fill="currentColor" />
              <Play v-else :size="15" :stroke-width="1.7" fill="currentColor" />
              {{ playing ? '停止' : '播放' }}
            </button>
          </div>
        </div>

        <div class="piano-panel__bar">
          <div class="piano-presets" role="group" aria-label="预设旋律">
            <span class="piano-presets__label">Presets</span>
            <button
              v-for="p in PRESETS"
              :key="p.key"
              type="button"
              class="piano-preset"
              :class="{ 'is-active': activePreset === p.key }"
              @click="loadPreset(p.key)"
            >
              {{ p.label }}
            </button>
            <span class="piano-presets__divider" aria-hidden="true"></span>
            <button type="button" class="piano-preset piano-preset--action" @click="randomize">
              <Shuffle :size="13" :stroke-width="1.8" /> 随机一首
            </button>
            <button type="button" class="piano-preset piano-preset--action" @click="clearGrid">
              <RotateCcw :size="13" :stroke-width="1.8" /> 清空
            </button>
          </div>
          <p class="piano-saved" aria-live="polite">{{ savedText }}</p>
        </div>

        <div class="piano-grid-wrap">
          <div class="piano-grid" @pointerleave="hoverCol = -1">
            <div class="piano-grid__row piano-grid__row--head">
              <span class="piano-grid__corner">Note</span>
              <span
                v-for="c in STEPS"
                :key="c"
                class="piano-grid__beat"
                :class="{ 'is-bar-b': c > 8, 'is-sep': c > 1 && (c - 1) % 4 === 0 }"
              >
                {{ ((c - 1) % 4) + 1 }}
              </span>
            </div>

            <div v-for="(note, row) in NOTES" :key="note.name" class="piano-grid__row">
              <button
                type="button"
                class="piano-grid__label"
                :class="{ 'is-c': note.label === 'C' }"
                :title="`试听 ${note.name}`"
                :aria-label="`试听 ${note.name}`"
                @click="previewNote(row)"
              >
                {{ note.name }}
              </button>
              <button
                v-for="col in STEPS"
                :key="col"
                type="button"
                class="piano-cell"
                :class="{
                  'is-on': grid[row]?.[col - 1],
                  'is-bar-b': col > 8,
                  'is-sep': col > 1 && (col - 1) % 4 === 0,
                  'is-playing': playing && activeCol === col - 1,
                  'is-hover': hoverCol === col - 1,
                }"
                :aria-pressed="Boolean(grid[row]?.[col - 1])"
                :aria-label="`${note.name} 第 ${col} 步`"
                @pointerdown="onCellPointerDown($event, row, col - 1)"
                @pointerenter="onCellPointerEnter(row, col - 1)"
                @click="onCellClick($event, row, col - 1)"
              ></button>
            </div>
          </div>
        </div>

        <div class="piano-legend">
          <p class="piano-hint">
            点亮格子写旋律 · 按住拖动可以连续涂写 · 点左侧音名试听 ·
            每格一拍，16 步 = 4 小节 × 4 拍
          </p>
          <p class="piano-live" :class="{ 'is-on': playing }">
            <span class="piano-live__dot" aria-hidden="true"></span>
            {{ playing ? `正在播放 · 第 ${activeCol >= 0 ? activeCol + 1 : '–'} 步` : '准备就绪' }}
          </p>
        </div>
      </div>
    </section>

    <section class="container piano-info">
      <div class="piano-info__grid">
        <article class="info-card" v-reveal>
          <span class="info-card__no">01</span>
          <h2 class="info-card__title">怎么读</h2>
          <p class="info-card__text">
            横轴是时间：16 步 = 4 小节 × 4 拍，每一格是一拍（四分音符）；纵轴是音高，从 C4 到 C6 共十五个白键。
            前两小节是朱红色，后两小节换成金色——像翻过一页乐谱。
          </p>
        </article>
        <article class="info-card" v-reveal="90">
          <span class="info-card__no">02</span>
          <h2 class="info-card__title">怎么响</h2>
          <p class="info-card__text">
            没有音频文件。每个音都由 Web Audio 实时合成：正弦基频叠加二、三、四次泛音，再经过一点延迟混响与压缩，
            听起来才像八音盒的金属齿片被拨动。
          </p>
        </article>
        <article class="info-card" v-reveal="180">
          <span class="info-card__no">03</span>
          <h2 class="info-card__title">去哪听</h2>
          <p class="info-card__text">
            写好的旋律会自动存在这台设备里，下次打开还在。想读点关于音乐的文字，
            可以去乐章声部看看《听巴赫的下午》和《四小节小步舞曲》。
          </p>
        </article>
      </div>

      <div class="piano-foot">
        <blockquote class="piano-quote" v-reveal>
          <p>「八音盒的每个音只有一次机会，所以它比谁都懂得珍惜余音。」</p>
          <cite>—— 余白《作曲碎念》</cite>
        </blockquote>
        <RouterLink to="/writing?category=music" class="btn btn--ghost" v-reveal="80">
          翻阅乐章声部 <ArrowRight :size="15" :stroke-width="1.7" />
        </RouterLink>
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

/* ---------- 面板 ---------- */
.piano-stage {
  padding-top: clamp(26px, 4vw, 44px);
}
.piano-panel {
  position: relative;
  padding: clamp(18px, 2.6vw, 30px);
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
}
.piano-panel::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 3px;
  border-radius: 14px 14px 0 0;
  background: linear-gradient(90deg, var(--accent) 0 50%, var(--gold) 50% 100%);
}
.piano-panel__top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px 20px;
}
.piano-title {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1 1 220px;
  min-width: 0;
}
.piano-title__eyebrow {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.piano-title__input {
  width: 100%;
  max-width: 380px;
  padding: 2px 0 6px;
  border: 0;
  border-bottom: 1px dashed var(--line-strong);
  outline: none;
  background: transparent;
  font-family: var(--font-serif);
  font-size: clamp(1.4rem, 1.15rem + 1vw, 1.95rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--ink);
  transition: border-color 0.2s;
}
.piano-title__input:focus {
  border-bottom-color: var(--accent);
  border-bottom-style: solid;
}
.piano-panel__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.piano-tempo {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 42px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-soft);
  font-family: var(--font-sans);
  font-size: 12px;
  letter-spacing: 0.03em;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background-color 0.2s;
}
.piano-tempo:hover {
  color: var(--ink);
  border-color: var(--line-strong);
  background: var(--bg-soft);
}
.piano-tempo i {
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.04em;
  color: var(--accent);
}
.piano-play {
  height: 42px;
  padding: 0 20px;
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
  font-size: 13.5px;
  letter-spacing: 0.08em;
}
.piano-play:hover {
  background: color-mix(in srgb, var(--accent) 86%, #000);
  border-color: color-mix(in srgb, var(--accent) 86%, #000);
  color: var(--accent-ink);
}
.piano-play.is-playing {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--bg-elevated);
}
.piano-play.is-playing:hover {
  background: color-mix(in srgb, var(--ink) 86%, var(--bg));
  border-color: color-mix(in srgb, var(--ink) 86%, var(--bg));
}

.piano-panel__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}
.piano-presets {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.piano-presets__label {
  margin-right: 4px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.piano-presets__divider {
  width: 1px;
  height: 18px;
  margin: 0 4px;
  background: var(--line-strong);
}
.piano-preset {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 12px;
  letter-spacing: 0.04em;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}
.piano-preset:hover {
  color: var(--ink);
  border-color: var(--line-strong);
}
.piano-preset.is-active {
  color: var(--accent-ink);
  border-color: var(--accent);
  background: var(--accent);
}
.piano-preset--action {
  color: var(--ink-muted);
  border-style: dashed;
}
.piano-saved {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
  white-space: nowrap;
}

/* ---------- 网格 ---------- */
.piano-grid-wrap {
  margin-top: 20px;
  overflow-x: auto;
  padding: 2px 2px 8px;
  scrollbar-width: thin;
}
.piano-grid {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 580px;
}
.piano-grid__row {
  display: grid;
  grid-template-columns: 46px repeat(16, minmax(0, 1fr));
  gap: 4px;
  align-items: stretch;
}
.piano-grid__row--head {
  margin-bottom: 2px;
}
.piano-grid__corner {
  align-self: center;
  font-family: var(--font-mono);
  font-size: 8.5px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.piano-grid__beat {
  display: grid;
  place-items: center;
  height: 16px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
}
.piano-grid__beat.is-bar-b {
  color: color-mix(in srgb, var(--gold) 75%, var(--ink-muted));
}
.piano-grid__beat.is-sep {
  margin-left: 6px;
}
.piano-grid__label {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 8px 0 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.03em;
  cursor: pointer;
  transition: color 0.15s, background-color 0.15s;
}
.piano-grid__label:hover {
  color: var(--accent);
  background: var(--bg-soft);
}
.piano-grid__label.is-c {
  color: var(--ink);
  font-weight: 500;
}
.piano-grid__label.is-c:hover {
  color: var(--accent);
}

.piano-cell {
  position: relative;
  height: 30px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 5px;
  background: var(--bg-soft);
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 0.12s ease, box-shadow 0.15s ease, transform 0.1s ease;
}
.piano-cell.is-sep {
  margin-left: 6px;
}
.piano-cell:hover {
  background: color-mix(in srgb, var(--accent) 16%, var(--bg-soft));
}
.piano-cell.is-bar-b:hover {
  background: color-mix(in srgb, var(--gold) 22%, var(--bg-soft));
}
.piano-cell.is-hover:not(.is-on) {
  background: color-mix(in srgb, var(--accent) 12%, var(--bg-soft));
}
.piano-cell.is-bar-b.is-hover:not(.is-on) {
  background: color-mix(in srgb, var(--gold) 16%, var(--bg-soft));
}
.piano-cell:active {
  transform: scale(0.94);
}
.piano-cell.is-on {
  background: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 70%, #000);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 4px 10px -6px color-mix(in srgb, var(--accent) 80%, transparent);
}
.piano-cell.is-bar-b.is-on {
  background: var(--gold);
  border-color: color-mix(in srgb, var(--gold) 68%, #000);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 4px 10px -6px color-mix(in srgb, var(--gold) 80%, transparent);
}
.piano-cell.is-playing {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 60%, transparent);
}
.piano-cell.is-bar-b.is-playing {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--gold) 65%, transparent);
}
.piano-cell.is-on.is-playing {
  filter: brightness(1.12);
}

.piano-legend {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-top: 12px;
}
.piano-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--ink-muted);
}
.piano-live {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  color: var(--ink-faint);
  white-space: nowrap;
}
.piano-live__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ink-faint);
  opacity: 0.6;
}
.piano-live.is-on {
  color: var(--accent);
}
.piano-live.is-on .piano-live__dot {
  background: var(--accent);
  opacity: 1;
  animation: live-pulse 1s ease-in-out infinite;
}
@keyframes live-pulse {
  0%,
  100% {
    transform: scale(0.8);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.15);
    opacity: 1;
  }
}

/* ---------- 说明 ---------- */
.piano-info {
  padding-top: clamp(34px, 5vw, 60px);
  padding-bottom: clamp(48px, 7vw, 96px);
}
.piano-info__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(12px, 2vw, 22px);
}
.info-card {
  padding: 22px 22px 24px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
}
.info-card__no {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
  color: var(--accent);
}
.info-card__title {
  margin: 12px 0 0;
  font-family: var(--font-serif);
  font-size: 1.3rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.info-card__text {
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.85;
  color: var(--ink-muted);
}

.piano-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px 32px;
  margin-top: clamp(26px, 4vw, 44px);
  padding: clamp(22px, 3vw, 32px);
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg-soft);
}
.piano-quote {
  flex: 1 1 340px;
  margin: 0;
}
.piano-quote p {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1.08rem, 0.98rem + 0.5vw, 1.3rem);
  font-weight: 500;
  line-height: 1.7;
  color: var(--ink);
}
.piano-quote cite {
  display: block;
  margin-top: 8px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
}

@media (max-width: 900px) {
  .piano-info__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 600px) {
  .piano-panel {
    padding: 16px 12px 18px;
  }
  .piano-panel__bar {
    align-items: flex-start;
    flex-direction: column;
  }
  .piano-grid {
    min-width: 540px;
  }
  .piano-grid__row {
    grid-template-columns: 40px repeat(16, minmax(0, 1fr));
    gap: 3px;
  }
  .piano-cell {
    height: 28px;
  }
  .piano-grid__label {
    font-size: 9px;
    padding-right: 4px;
  }
  .piano-foot {
    padding: 20px 16px;
  }
}
</style>
