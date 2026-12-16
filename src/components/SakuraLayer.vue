<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSakura } from '../composables/useSakura'

interface Petal {
  x: number
  y: number
  size: number
  speedY: number
  speedX: number
  drift: number
  driftSpeed: number
  rot: number
  rotSpeed: number
  flip: number
  flipSpeed: number
  color: string
  alpha: number
}

const { sakuraOn } = useSakura()
const canvasRef = ref<HTMLCanvasElement | null>(null)

const COLORS = ['#e79aa6', '#f0b3bc', '#f7d3d8', '#e6a4b0', '#f3c6cb']

let ctx: CanvasRenderingContext2D | null = null
let raf = 0
let running = false
let w = 0
let h = 0
let dpr = 1
let petals: Petal[] = []

function makePetal(initial: boolean): Petal {
  return {
    x: Math.random() * w,
    y: initial ? Math.random() * h : -24 - Math.random() * 80,
    size: 5 + Math.random() * 7,
    speedY: 0.35 + Math.random() * 0.8,
    speedX: -0.55 + Math.random() * 1.25,
    drift: Math.random() * Math.PI * 2,
    driftSpeed: 0.004 + Math.random() * 0.012,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: -0.012 + Math.random() * 0.024,
    flip: Math.random() * Math.PI * 2,
    flipSpeed: 0.01 + Math.random() * 0.026,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    alpha: 0.42 + Math.random() * 0.42,
  }
}

function spawn(initial: boolean): void {
  const count = Math.min(34, Math.max(12, Math.round(window.innerWidth / 46)))
  petals = Array.from({ length: count }, () => makePetal(initial))
}

function resize(): void {
  const canvas = canvasRef.value
  if (!canvas) return
  w = window.innerWidth
  h = window.innerHeight
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(w * dpr)
  canvas.height = Math.floor(h * dpr)
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (!petals.length) spawn(true)
}

function drawPetal(g: CanvasRenderingContext2D, p: Petal): void {
  const s = p.size
  g.save()
  g.translate(p.x, p.y)
  g.rotate(p.rot)
  g.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(p.flip)))
  g.beginPath()
  g.moveTo(0, -s)
  g.bezierCurveTo(s * 0.95, -s * 0.62, s * 0.78, s * 0.42, s * 0.14, s * 0.72)
  g.lineTo(0, s * 0.48)
  g.lineTo(-s * 0.14, s * 0.72)
  g.bezierCurveTo(-s * 0.78, s * 0.42, -s * 0.95, -s * 0.62, 0, -s)
  g.fillStyle = p.color
  g.globalAlpha = p.alpha
  g.fill()
  g.restore()
}

function tick(): void {
  const g = ctx
  if (!g) return
  g.clearRect(0, 0, w, h)
  for (const p of petals) {
    p.drift += p.driftSpeed
    p.x += p.speedX + Math.sin(p.drift) * 0.55
    p.y += p.speedY
    p.rot += p.rotSpeed
    p.flip += p.flipSpeed
    if (p.y > h + 26 || p.x < -44 || p.x > w + 44) {
      Object.assign(p, makePetal(false), { x: Math.random() * w, y: -24 })
    }
    drawPetal(g, p)
  }
  g.globalAlpha = 1
  raf = requestAnimationFrame(tick)
}

function start(): void {
  const canvas = canvasRef.value
  if (!canvas || running) return
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = canvas.getContext('2d')
  if (!ctx) return
  resize()
  spawn(true)
  running = true
  window.addEventListener('resize', resize)
  raf = requestAnimationFrame(tick)
}

function stop(): void {
  running = false
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resize)
  if (ctx) ctx.clearRect(0, 0, w, h)
  petals = []
}

watch(sakuraOn, (on) => {
  if (on) start()
  else stop()
})

onMounted(() => {
  if (sakuraOn.value) start()
})

onBeforeUnmount(stop)
</script>

<template>
  <div class="sakura-layer" aria-hidden="true" v-show="sakuraOn">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>

<style scoped>
.sakura-layer {
  position: fixed;
  inset: 0;
  z-index: 80;
  overflow: hidden;
  pointer-events: none;
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
