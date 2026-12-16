import { ref } from 'vue'

/**
 * 雨声白噪音：纯 Web Audio 实时合成，模块级单例，跨页面持续播放。
 * 粉红噪声循环 × 三层滤波（body / hiss / low）+ 随机雨滴 + 指数淡入淡出。
 */

const TARGET_GAIN = 0.55

const playing = ref(false)

let ctx: AudioContext | null = null
let master: GainNode | null = null
let dropBuffer: AudioBuffer | null = null
let dropTimer: ReturnType<typeof setTimeout> | null = null
let stopTimer: ReturnType<typeof setTimeout> | null = null

interface LayerOptions {
  type: BiquadFilterType
  frequency: number
  q: number
  gain: number
  pan: number
}

function createPinkNoise(audioCtx: AudioContext, seconds = 4): AudioBuffer {
  const length = Math.floor(audioCtx.sampleRate * seconds)
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.969 * b2 + white * 0.153852
    b3 = 0.8665 * b3 + white * 0.3104856
    b4 = 0.55 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.016898
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
  }
  return buffer
}

function createDropBuffer(audioCtx: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(audioCtx.sampleRate * 0.09))
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    const t = i / length
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 6)
  }
  return buffer
}

function createLayer(audioCtx: AudioContext, destination: AudioNode, buffer: AudioBuffer, options: LayerOptions): void {
  const source = audioCtx.createBufferSource()
  source.buffer = buffer
  source.loop = true

  const filter = audioCtx.createBiquadFilter()
  filter.type = options.type
  filter.frequency.value = options.frequency
  filter.Q.value = options.q

  const level = audioCtx.createGain()
  level.gain.value = options.gain

  let tail: AudioNode = level
  filter.connect(level)
  if (typeof audioCtx.createStereoPanner === 'function') {
    const panner = audioCtx.createStereoPanner()
    panner.pan.value = options.pan
    level.connect(panner)
    tail = panner
  }
  tail.connect(destination)
  source.connect(filter)
  source.start()
}

function ensureContext(): void {
  if (ctx) return
  const AudioCtx: typeof AudioContext | undefined =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) throw new Error('当前浏览器不支持 Web Audio')
  const audioCtx = new AudioCtx()
  ctx = audioCtx

  const output = audioCtx.createGain()
  output.gain.value = 0
  output.connect(audioCtx.destination)
  master = output

  const noise = createPinkNoise(audioCtx)
  const drops = createDropBuffer(audioCtx)
  dropBuffer = drops

  // 三层雨幕：远处的雨幕（body）、细碎的雨丝（hiss）、低沉的空气声（low）
  createLayer(audioCtx, output, noise, { type: 'bandpass', frequency: 1000, q: 0.55, gain: 0.5, pan: 0.08 })
  createLayer(audioCtx, output, noise, { type: 'highpass', frequency: 3200, q: 0.4, gain: 0.16, pan: -0.18 })
  createLayer(audioCtx, output, noise, { type: 'lowpass', frequency: 180, q: 0.6, gain: 0.45, pan: 0.14 })
}

function scheduleDrops(): void {
  const audioCtx = ctx
  const buffer = dropBuffer
  const output = master
  if (!playing.value || !audioCtx || !buffer || !output) return
  try {
    const drop = audioCtx.createBufferSource()
    drop.buffer = buffer

    const panner = typeof audioCtx.createStereoPanner === 'function' ? audioCtx.createStereoPanner() : null
    if (panner) panner.pan.value = Math.random() * 2 - 1

    const gain = audioCtx.createGain()
    const now = audioCtx.currentTime
    const peak = 0.05 + Math.random() * 0.12
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)

    if (panner) {
      drop.connect(panner)
      panner.connect(gain)
    } else {
      drop.connect(gain)
    }
    gain.connect(output)
    drop.start(now)
    drop.stop(now + 0.12)
  } catch {
    /* 忽略单滴雨的调度失败 */
  }
  dropTimer = setTimeout(scheduleDrops, 90 + Math.random() * 420)
}

export function setRain(on: boolean): void {
  if (on === playing.value) return

  if (on) {
    try {
      ensureContext()
    } catch (err) {
      console.warn('[useRain]', err instanceof Error ? err.message : err)
      playing.value = false
      return
    }
    const audioCtx = ctx
    const output = master
    if (!audioCtx || !output) return
    if (stopTimer) {
      clearTimeout(stopTimer)
      stopTimer = null
    }
    playing.value = true
    const now = audioCtx.currentTime
    output.gain.cancelScheduledValues(now)
    output.gain.setValueAtTime(Math.max(output.gain.value, 0.0001), now)
    output.gain.setTargetAtTime(TARGET_GAIN, now, 0.8)
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {})
    if (!dropTimer) scheduleDrops()
    return
  }

  playing.value = false
  if (dropTimer) {
    clearTimeout(dropTimer)
    dropTimer = null
  }
  const audioCtx = ctx
  const output = master
  if (!audioCtx || !output) return
  const now = audioCtx.currentTime
  output.gain.cancelScheduledValues(now)
  output.gain.setValueAtTime(Math.max(output.gain.value, 0.0001), now)
  output.gain.setTargetAtTime(0, now, 0.8)
  stopTimer = setTimeout(() => {
    stopTimer = null
    if (!playing.value && ctx && ctx.state === 'running') ctx.suspend().catch(() => {})
  }, 3200)
}

export function toggleRain(): void {
  setRain(!playing.value)
}

export function useRain() {
  return { playing, setRain, toggleRain }
}
