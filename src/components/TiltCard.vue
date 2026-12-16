<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    maxTilt?: number
  }>(),
  { maxTilt: 9 },
)

const rootRef = ref<HTMLElement | null>(null)
const cardRef = ref<HTMLElement | null>(null)
const active = ref(false)

let rafId = 0
let targetRx = 0
let targetRy = 0
let currentRx = 0
let currentRy = 0
let targetMx = 50
let targetMy = 50
let currentMx = 50
let currentMy = 50

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function apply(): void {
  const el = cardRef.value
  if (!el) return
  el.style.setProperty('--rx', `${currentRx.toFixed(2)}deg`)
  el.style.setProperty('--ry', `${currentRy.toFixed(2)}deg`)
  el.style.setProperty('--mx', `${currentMx.toFixed(2)}%`)
  el.style.setProperty('--my', `${currentMy.toFixed(2)}%`)
}

function tick(): void {
  rafId = 0
  const ease = 0.14
  currentRx += (targetRx - currentRx) * ease
  currentRy += (targetRy - currentRy) * ease
  currentMx += (targetMx - currentMx) * ease
  currentMy += (targetMy - currentMy) * ease
  apply()

  const settled =
    Math.abs(targetRx - currentRx) < 0.02 &&
    Math.abs(targetRy - currentRy) < 0.02 &&
    Math.abs(targetMx - currentMx) < 0.05 &&
    Math.abs(targetMy - currentMy) < 0.05
  if (!settled) rafId = requestAnimationFrame(tick)
}

function schedule(): void {
  if (!rafId) rafId = requestAnimationFrame(tick)
}

function onPointerEnter(event: PointerEvent): void {
  if (prefersReducedMotion() || event.pointerType === 'touch') return
  active.value = true
  schedule()
}

function onPointerMove(event: PointerEvent): void {
  if (prefersReducedMotion() || event.pointerType === 'touch') return
  const root = rootRef.value
  if (!root) return
  const rect = root.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
  const ny = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1)
  active.value = true
  targetRy = (nx - 0.5) * 2 * props.maxTilt
  targetRx = (0.5 - ny) * 2 * props.maxTilt
  targetMx = nx * 100
  targetMy = ny * 100
  schedule()
}

function onPointerLeave(): void {
  active.value = false
  targetRx = 0
  targetRy = 0
  targetMx = 50
  targetMy = 50
  schedule()
}

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = 0
})
</script>

<template>
  <div
    ref="rootRef"
    class="tilt-card"
    @pointerenter="onPointerEnter"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @pointercancel="onPointerLeave"
  >
    <div class="tilt-card__float">
      <span class="tilt-card__aura" aria-hidden="true"></span>
      <div ref="cardRef" class="tilt-card__body" :class="{ 'is-active': active }">
        <span class="tilt-card__glare" aria-hidden="true"></span>
        <div class="tilt-card__content">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@property --tilt-sheen {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

.tilt-card {
  --rx: 0deg;
  --ry: 0deg;
  --mx: 50%;
  --my: 50%;
  position: relative;
  isolation: isolate;
}

.tilt-card__float {
  position: relative;
  animation: tilt-float 6.5s ease-in-out infinite;
}

.tilt-card__aura {
  position: absolute;
  inset: -12% -8%;
  z-index: 0;
  border-radius: 28px;
  background:
    radial-gradient(58% 60% at 16% 20%, color-mix(in srgb, var(--accent) 65%, transparent), transparent 72%),
    radial-gradient(55% 55% at 88% 12%, color-mix(in srgb, var(--gold) 72%, transparent), transparent 72%),
    radial-gradient(62% 62% at 60% 100%, color-mix(in srgb, var(--sky) 55%, transparent), transparent 72%);
  filter: blur(26px);
  opacity: 0.45;
  transition: opacity 0.5s var(--ease);
  pointer-events: none;
}

.tilt-card:hover .tilt-card__aura {
  opacity: 0.75;
}

.tilt-card__body {
  position: relative;
  z-index: 1;
  border: 1px solid transparent;
  border-radius: 16px;
  background:
    linear-gradient(150deg, color-mix(in srgb, var(--bg-elevated) 92%, #fff), var(--bg-elevated)) padding-box,
    conic-gradient(
        from var(--tilt-sheen),
        transparent 0deg,
        color-mix(in srgb, var(--accent) 78%, transparent) 55deg,
        color-mix(in srgb, var(--gold) 92%, transparent) 115deg,
        color-mix(in srgb, var(--sky) 72%, transparent) 175deg,
        transparent 240deg,
        transparent 360deg
      )
      border-box;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.55) inset,
    0 18px 34px -20px rgba(28, 26, 23, 0.5),
    0 10px 26px -16px color-mix(in srgb, var(--accent) 40%, transparent);
  transform: perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));
  overflow: hidden;
  will-change: transform;
  transition: box-shadow 0.4s var(--ease);
  animation: tilt-sheen 9s linear infinite;
}

.tilt-card__body.is-active {
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.6) inset,
    0 24px 44px -20px rgba(28, 26, 23, 0.55),
    0 16px 40px -14px color-mix(in srgb, var(--accent) 55%, transparent),
    0 0 0 1px color-mix(in srgb, var(--gold) 38%, transparent);
}

.tilt-card__glare {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  background:
    radial-gradient(
      240px circle at var(--mx) var(--my),
      rgba(255, 255, 255, 0.85),
      rgba(255, 255, 255, 0.22) 32%,
      transparent 62%
    ),
    linear-gradient(
      115deg,
      transparent 32%,
      color-mix(in srgb, var(--gold) 30%, transparent) 47%,
      color-mix(in srgb, var(--accent) 22%, transparent) 53%,
      transparent 70%
    );
  mix-blend-mode: soft-light;
  opacity: 0;
  transition: opacity 0.4s var(--ease);
  pointer-events: none;
}

.tilt-card__body.is-active .tilt-card__glare {
  opacity: 1;
}

[data-theme='night'] .tilt-card__glare {
  mix-blend-mode: screen;
  opacity: 0;
}

[data-theme='night'] .tilt-card__body.is-active .tilt-card__glare {
  opacity: 0.6;
}

.tilt-card__content {
  position: relative;
  z-index: 2;
}

@keyframes tilt-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -10px, 0);
  }
}

@keyframes tilt-sheen {
  to {
    --tilt-sheen: 360deg;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tilt-card__float,
  .tilt-card__body {
    animation: none;
  }
}
</style>
