<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, Copy, Shuffle } from 'lucide-vue-next'
import { poemKinds, poems } from '../data/poems'
import type { Poem } from '../data/poems'
import { copyText } from '../lib/utils'

const current = ref<Poem | null>(null)
const index = ref(0)
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const pad = (n: number): string => String(n).padStart(2, '0')

function dateSeed(): number {
  const d = new Date()
  const key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
  return key % poems.length
}

function show(nextIndex: number): void {
  const poem = poems[nextIndex]
  if (!poem) return
  index.value = nextIndex
  current.value = poem
  copied.value = false
}

function draw(): void {
  const total = poems.length
  if (total < 2) return
  let next = Math.floor(Math.random() * total)
  if (next === index.value) next = (next + 1 + Math.floor(Math.random() * (total - 1))) % total
  show(next)
}

async function copyPoem(): Promise<void> {
  const poem = current.value
  if (!poem) return
  const text = `${poem.lines.join('\n')}\n—— ${poem.author}${poem.source ? ` ${poem.source}` : ''}`
  const ok = await copyText(text)
  if (!ok) return
  copied.value = true
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
  }, 1800)
}

onMounted(() => {
  if (poems.length) show(dateSeed())
})

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <section id="oracle" class="oracle" aria-labelledby="oracle-title">
    <span class="oracle__script" aria-hidden="true">Fortune</span>
    <div class="oracle__halftone" aria-hidden="true"></div>
    <div class="container oracle__inner">
      <div class="oracle__intro" v-reveal>
        <p class="oracle__eyebrow">Interlude · 今日一签</p>
        <h2 id="oracle-title" class="oracle__title">离开之前，<br />抽一支<span class="hand">签</span>吧。</h2>
        <p class="oracle__desc">
          二十四支签，四声部：古典诗词、次元台词、乐思札记，以及余白的原创短句。每天第一次打开，先得到的是同一支——直到你再抽一次。
        </p>
        <p class="oracle__note">古典诗词与外国诗原文属公有领域；未注明译者的中文译文为本站自译。</p>
      </div>

      <div class="oracle__stage" v-reveal="120">
        <Transition name="draw" mode="out-in">
          <article v-if="current" :key="index" class="oracle-card" :data-kind="current.kind">
            <span class="oracle-card__tape" aria-hidden="true"></span>
            <header class="oracle-card__head">
              <span class="oracle-card__kind">{{ poemKinds[current.kind].label }} · {{ poemKinds[current.kind].en }}</span>
              <span class="oracle-card__no">第 {{ pad(index + 1) }} 签 <i>/ {{ pad(poems.length) }}</i></span>
            </header>
            <blockquote class="oracle-card__lines">
              <p v-for="(line, i) in current.lines" :key="i">{{ line }}</p>
            </blockquote>
            <footer class="oracle-card__by">
              <span class="oracle-card__author">{{ current.author }}</span>
              <span class="oracle-card__source">{{ current.source }}</span>
            </footer>
            <span class="oracle-card__seal" aria-hidden="true">余</span>
          </article>
        </Transition>

        <div class="oracle__actions">
          <button type="button" class="btn oracle__btn oracle__btn--main" @click="draw">
            <Shuffle :size="15" :stroke-width="1.7" /> 再抽一签
          </button>
          <button type="button" class="btn oracle__btn oracle__btn--ghost" :class="{ 'is-copied': copied }" @click="copyPoem">
            <Check v-if="copied" :size="15" :stroke-width="1.8" />
            <Copy v-else :size="15" :stroke-width="1.7" />
            {{ copied ? '已抄下' : '抄下这句' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.oracle {
  position: relative;
  margin-top: clamp(48px, 8vw, 96px);
  overflow: hidden;
  background: radial-gradient(120% 140% at 85% 0%, #25453b 0%, #1a2e28 46%, #142420 100%);
  color: #f3ecdf;
  scroll-margin-top: calc(var(--header-h) + 8px);
}
.oracle__script {
  position: absolute;
  left: clamp(-20px, -1vw, -4px);
  bottom: clamp(-34px, -3vw, -16px);
  font-family: var(--font-script);
  font-size: clamp(120px, 22vw, 280px);
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1px rgba(243, 236, 223, 0.09);
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
}
.oracle__halftone {
  position: absolute;
  right: -30px;
  top: 30px;
  width: 300px;
  height: 300px;
  background-image: radial-gradient(rgba(243, 236, 223, 0.9) 1.2px, transparent 1.3px);
  background-size: 9px 9px;
  opacity: 0.13;
  -webkit-mask-image: linear-gradient(135deg, #000 0%, transparent 70%);
  mask-image: linear-gradient(135deg, #000 0%, transparent 70%);
  pointer-events: none;
}
.oracle__inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 470px);
  gap: clamp(30px, 5vw, 76px);
  align-items: center;
  padding-top: clamp(56px, 8vw, 104px);
  padding-bottom: clamp(56px, 8vw, 104px);
}
.oracle__eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 16px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.6);
}
.oracle__eyebrow::before {
  content: '';
  width: 26px;
  height: 1px;
  background: #d9b171;
}
.oracle__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(2rem, 1.5rem + 2.2vw, 3.1rem);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.01em;
  color: #f6efe1;
}
.oracle__title .hand {
  margin-left: 0.06em;
  font-size: 1.12em;
  font-weight: 400;
  color: #e6bd82;
}
.oracle__desc {
  margin: 18px 0 0;
  max-width: 46ch;
  font-size: 14.5px;
  line-height: 1.88;
  color: rgba(243, 236, 223, 0.72);
}
.oracle__note {
  margin: 16px 0 0;
  max-width: 46ch;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.06em;
  line-height: 1.75;
  color: rgba(243, 236, 223, 0.42);
}

.oracle__stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
}
.oracle-card {
  --kind-color: #d9b171;
  position: relative;
  width: min(430px, 100%);
  padding: 30px 30px 24px;
  border-radius: 4px;
  background: #f5efe1;
  color: #221f1b;
  box-shadow: 0 34px 70px -34px rgba(0, 0, 0, 0.7), 0 2px 6px rgba(0, 0, 0, 0.18);
  transform: rotate(-1.1deg);
}
.oracle-card::before {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  width: 96px;
  height: 76px;
  background-image: radial-gradient(rgba(34, 31, 27, 0.55) 1px, transparent 1.1px);
  background-size: 6px 6px;
  opacity: 0.16;
  -webkit-mask-image: linear-gradient(315deg, #000 0%, transparent 75%);
  mask-image: linear-gradient(315deg, #000 0%, transparent 75%);
  pointer-events: none;
}
.oracle-card[data-kind='anime'] {
  --kind-color: #e58fa0;
}
.oracle-card[data-kind='music'] {
  --kind-color: #9db0e0;
}
.oracle-card[data-kind='original'] {
  --kind-color: #ef7e60;
}
.oracle-card__tape {
  position: absolute;
  top: -11px;
  left: 50%;
  width: 92px;
  height: 22px;
  transform: translateX(-50%) rotate(2.4deg);
  background: rgba(217, 177, 113, 0.78);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.18);
  clip-path: polygon(0 0, 100% 0, 100% 18%, 96% 34%, 100% 50%, 96% 66%, 100% 82%, 100% 100%, 0 100%, 0 82%, 4% 66%, 0 50%, 4% 34%, 0 18%);
}
.oracle-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}
.oracle-card__kind {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--kind-color);
  color: #191613;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
}
.oracle-card__no {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: rgba(34, 31, 27, 0.55);
  white-space: nowrap;
}
.oracle-card__no i {
  font-style: normal;
  opacity: 0.6;
}
.oracle-card__lines {
  margin: 0 0 22px;
}
.oracle-card__lines p {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1.2rem, 1.04rem + 0.7vw, 1.5rem);
  font-weight: 600;
  line-height: 1.78;
  letter-spacing: 0.02em;
  color: #221f1b;
}
.oracle-card__by {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 10px;
  padding-right: 46px;
}
.oracle-card__author {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 600;
  color: #3d3830;
}
.oracle-card__author::before {
  content: '—— ';
  color: rgba(34, 31, 27, 0.4);
  font-weight: 400;
}
.oracle-card__source {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.04em;
  color: rgba(34, 31, 27, 0.56);
}
.oracle-card__seal {
  position: absolute;
  right: 22px;
  bottom: 22px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 6px;
  background: #c44a31;
  color: #fbf6ec;
  font-family: var(--font-serif);
  font-size: 18px;
  font-weight: 700;
  transform: rotate(5deg);
  box-shadow: inset 0 0 0 1px rgba(255, 250, 240, 0.3), 0 6px 12px -8px rgba(0, 0, 0, 0.5);
}

.oracle__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
.oracle__btn {
  min-height: 40px;
  padding: 0 18px;
  font-size: 13px;
}
.oracle__btn--main {
  background: #f6efe1;
  border-color: #f6efe1;
  color: #1a2e28;
}
.oracle__btn--main:hover {
  background: #e6bd82;
  border-color: #e6bd82;
  color: #1c1813;
  box-shadow: 0 12px 26px -14px rgba(230, 189, 130, 0.55);
}
.oracle__btn--ghost {
  border-color: rgba(243, 236, 223, 0.26);
  color: rgba(243, 236, 223, 0.84);
}
.oracle__btn--ghost:hover {
  border-color: rgba(243, 236, 223, 0.6);
  background: rgba(255, 255, 255, 0.06);
  color: #f6efe1;
}
.oracle__btn--ghost.is-copied {
  color: #9fd3bf;
  border-color: rgba(159, 211, 191, 0.55);
}

.draw-enter-active {
  transition: opacity 0.28s var(--ease), transform 0.28s var(--ease);
}
.draw-leave-active {
  transition: opacity 0.16s ease;
}
.draw-enter-from {
  opacity: 0;
  transform: translateY(12px) rotate(0.8deg);
}
.draw-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .oracle__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 34px;
  }
  .oracle__desc,
  .oracle__note {
    max-width: none;
  }
  .oracle-card {
    transform: rotate(-0.6deg);
  }
}
@media (max-width: 480px) {
  .oracle-card {
    padding: 26px 20px 22px;
  }
  .oracle-card__head {
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>
