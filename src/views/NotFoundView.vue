<script setup lang="ts">
import { ArrowUpRight, Search } from 'lucide-vue-next'
import { openPalette } from '../composables/usePalette'

const trails = [
  { label: '文章与手记', to: '/writing', note: '所有旧文都还在这里' },
  { label: '快门之间', to: '/gallery', note: '十二帧照片等着被点开' },
  { label: '十六格八音盒', to: '/piano', note: '或者干脆去敲一段旋律' },
]
</script>

<template>
  <div class="page not-found">
    <span class="not-found__watermark" aria-hidden="true">Lost?</span>
    <span class="not-found__halftone halftone" aria-hidden="true"></span>

    <div class="container not-found__inner">
      <div class="not-found__digits" aria-hidden="true">
        <span class="not-found__digit">4</span>
        <span class="not-found__zero">
          <span class="not-found__zero-seal" aria-hidden="true">余</span>
        </span>
        <span class="not-found__digit">4</span>
      </div>

      <p class="not-found__bubble">页面好像被风吹走了。</p>

      <p class="eyebrow not-found__eyebrow">404 · Not Found</p>
      <h1 class="not-found__title">这一页<span class="hand">走丢了</span></h1>
      <p class="not-found__desc">
        你要找的地址不在这里——也许被挪去了别的书架，也许从来只是笔误。
        别急，余白不大，几条路都通向亮着灯的地方。
      </p>

      <div class="not-found__actions">
        <RouterLink to="/" class="btn btn--solid">
          回到首页 <ArrowUpRight :size="15" :stroke-width="1.8" />
        </RouterLink>
        <button type="button" class="btn btn--ghost" @click="openPalette()">
          <Search :size="14" :stroke-width="1.8" /> 打开搜索
        </button>
      </div>

      <ul class="not-found__trails">
        <li v-for="t in trails" :key="t.to">
          <RouterLink :to="t.to" class="trail">
            <span class="trail__label">{{ t.label }}</span>
            <span class="trail__note">{{ t.note }}</span>
            <ArrowUpRight class="trail__arrow" :size="14" :stroke-width="1.7" />
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding-top: calc(var(--header-h) + 28px);
  padding-bottom: clamp(48px, 8vw, 96px);
  overflow: hidden;
}
.not-found__watermark {
  position: absolute;
  top: clamp(52px, 9vw, 96px);
  left: 50%;
  transform: translateX(-50%) rotate(-7deg);
  font-family: var(--font-script);
  font-size: clamp(7rem, 24vw, 15rem);
  line-height: 1;
  color: var(--accent);
  opacity: 0.07;
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
}
.not-found__halftone {
  position: absolute;
  right: -60px;
  bottom: -40px;
  width: clamp(180px, 30vw, 320px);
  aspect-ratio: 1;
  opacity: 0.5;
  pointer-events: none;
}
.not-found__inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.not-found__digits {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(2px, 1.4vw, 16px);
  font-family: var(--font-serif);
  font-weight: 600;
  font-size: clamp(5.2rem, 17vw, 10.5rem);
  line-height: 0.9;
  letter-spacing: -0.02em;
  color: var(--ink);
  font-variant-numeric: lining-nums tabular-nums;
  user-select: none;
}
.not-found__digit {
  display: block;
}
.not-found__digit:last-child {
  color: var(--accent);
}
.not-found__zero {
  position: relative;
  display: grid;
  place-items: center;
  width: clamp(5rem, 16.5vw, 10rem);
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--bg-soft);
  border: 1.5px dashed var(--line-strong);
  animation: zero-float 5.5s var(--ease) infinite;
}
.not-found__zero-seal {
  display: grid;
  place-items: center;
  width: 58%;
  aspect-ratio: 1;
  border-radius: 16px;
  background: var(--accent);
  color: var(--accent-ink);
  font-family: var(--font-serif);
  font-size: clamp(2rem, 6.4vw, 4.2rem);
  font-weight: 600;
  line-height: 1;
  box-shadow:
    0 12px 26px -14px color-mix(in srgb, var(--accent) 70%, transparent),
    0 2px 0 rgba(255, 255, 255, 0.25) inset;
  transform: rotate(-5deg);
}
@keyframes zero-float {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-9px) rotate(2deg); }
}

.not-found__bubble {
  position: relative;
  margin: 22px 0 0;
  padding: 9px 18px;
  border: 1px solid var(--line);
  border-radius: 18px 18px 18px 4px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  font-family: var(--font-serif);
  font-size: 14px;
  letter-spacing: 0.03em;
  color: var(--ink-soft);
  transform: rotate(-1.4deg);
}
.not-found__bubble::before {
  content: '';
  position: absolute;
  left: 26px;
  top: -6px;
  width: 10px;
  height: 10px;
  background: var(--bg-elevated);
  border-left: 1px solid var(--line);
  border-top: 1px solid var(--line);
  transform: rotate(45deg);
}

.not-found__eyebrow {
  margin: clamp(26px, 4vw, 40px) 0 12px;
  color: var(--accent);
}
.not-found__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(2.1rem, 1.4rem + 2.6vw, 3.3rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.2;
  color: var(--ink);
}
.not-found__title .hand {
  margin-left: 0.08em;
  font-size: 1.08em;
  font-weight: 400;
  color: var(--accent);
}
.not-found__desc {
  max-width: 44ch;
  margin: 16px 0 0;
  font-size: 15px;
  line-height: 1.9;
  color: var(--ink-muted);
}

.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 26px;
}

.not-found__trails {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  width: min(100%, 760px);
  margin: clamp(34px, 5vw, 48px) 0 0;
  padding: 0;
  list-style: none;
  text-align: left;
}
.trail {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 5px;
  height: 100%;
  padding: 15px 34px 15px 16px;
  border: 1px dashed var(--line-strong);
  border-radius: 10px;
  background: color-mix(in srgb, var(--bg-elevated) 70%, transparent);
  text-decoration: none;
  transition: border-color 0.25s, background-color 0.25s, transform 0.3s var(--ease);
}
.trail:hover {
  border-color: var(--accent);
  background: var(--bg-elevated);
  transform: translateY(-2px);
}
.trail__label {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--ink);
}
.trail:hover .trail__label {
  color: var(--accent);
}
.trail__note {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  line-height: 1.6;
  color: var(--ink-faint);
}
.trail__arrow {
  position: absolute;
  top: 16px;
  right: 12px;
  color: var(--ink-faint);
  transition: color 0.25s, transform 0.25s var(--ease);
}
.trail:hover .trail__arrow {
  color: var(--accent);
  transform: translate(2px, -2px);
}

@media (max-width: 720px) {
  .not-found__trails {
    grid-template-columns: 1fr;
  }
  .trail__note {
    font-size: 9px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .not-found__zero {
    animation: none;
  }
}
</style>
