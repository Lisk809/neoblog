<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight, ArrowUpRight, FileText, Music2 } from 'lucide-vue-next'
import { mountStaffScores, renderStaff, stopStaffPlayback } from '../lib/staff'
import { caravanScore } from '../data/scores'

const score = caravanScore
const scoreHtml = renderStaff(score.abc)
const scoreRef = ref<HTMLElement | null>(null)
const pptUrl = 'https://qfile.qq.com/q/JazdiZXbCA'

const sections = [
  { label: 'Intro', name: '引子', bars: '1–4' },
  { label: 'A', name: '口哨主题 · 第一遍', bars: '5–20' },
  { label: 'A′', name: '口哨主题 · 第二遍', bars: '21–36' },
  { label: 'B', name: '口哨即兴', bars: '37–44' },
  { label: 'A', name: '口哨主题 · 终遍', bars: '45–60' },
  { label: 'Outro', name: '尾声', bars: '61–64' },
]

onMounted(() => {
  if (scoreRef.value) void mountStaffScores(scoreRef.value)
})

onBeforeUnmount(stopStaffPlayback)
</script>

<template>
  <div class="page music-view">
    <header class="page-head">
      <div class="container page-head__inner">
        <p class="eyebrow page-head__eyebrow">Music · 音乐</p>
        <h1 class="page-head__title">Caravan<span class="hand">商队</span></h1>
        <p class="page-head__desc">
          a_hisa 为一支口哨写下的钢琴伴奏：E♭ 大调，4/4 拍，速度 Light and bouncy，♩ = 120。
          口哨在开头休止三小节，第四小节末尾才悄悄进来；B 段留白，交给口哨即兴。
          下面是可以整首播放的完整三行谱，元旦表演的 PPT 也一并放在这页。
        </p>
      </div>
      <span class="page-head__watermark" aria-hidden="true">Music</span>
    </header>

    <section class="container music-sheet" aria-label="乐谱 Caravan">
      <div class="sheet-panel" v-reveal>
        <div class="sheet-panel__top">
          <div class="sheet-id">
            <p class="sheet-id__eyebrow">Score · 乐谱</p>
            <h2 class="sheet-id__title">{{ score.title }}</h2>
            <p class="sheet-id__sub">{{ score.subtitle }}</p>
          </div>
          <div class="sheet-tempo" aria-label="速度：Light and bouncy，四分音符每分钟 120 拍">
            <Music2 :size="14" :stroke-width="1.7" />
            <span>速度 · {{ score.tempoName }}</span>
            <i>♩ = {{ score.bpm }}</i>
          </div>
        </div>

        <dl class="sheet-facts">
          <div class="sheet-fact">
            <dt>作曲</dt>
            <dd>{{ score.composer }}</dd>
          </div>
          <div class="sheet-fact">
            <dt>调性</dt>
            <dd>{{ score.keyName }}</dd>
          </div>
          <div class="sheet-fact">
            <dt>拍号</dt>
            <dd>{{ score.meterName }}</dd>
          </div>
          <div class="sheet-fact">
            <dt>篇幅</dt>
            <dd>{{ score.bars }} 小节 · 约 2 分 08 秒</dd>
          </div>
        </dl>

        <div ref="scoreRef" class="article-body sheet-score" data-cat="music" v-html="scoreHtml"></div>

        <p class="sheet-note">
          点「播放」听整首：口哨旋律与钢琴左右手同时发声，音色来自站内本地的钢琴采样。
          谱面上的速度标记 ♩ = 120（Light and bouncy）既是演奏提示，也是回放速度。
        </p>
      </div>
    </section>

    <section class="container music-form" aria-label="曲式结构">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Form · 曲式</p>
          <h2 class="sec-title">六段<span class="hand">商队</span>的路线</h2>
          <p class="sec-desc">
            64 小节，Intro–A–A′–B–A–Outro。三次 A 段旋律相同，钢琴在第二遍悄悄换了口气；
            B 段口哨即兴，钢琴不歇，把和弦一路推到尾声的延长音。
          </p>
        </div>
      </div>
      <ol class="form-strip">
        <li v-for="s in sections" :key="s.bars" class="form-step" v-reveal>
          <span class="form-step__label">{{ s.label }}</span>
          <span class="form-step__name">{{ s.name }}</span>
          <span class="form-step__bars">第 {{ s.bars }} 小节</span>
        </li>
      </ol>
    </section>

    <section class="container music-notes" aria-label="听前提示">
      <div class="notes-grid">
        <article class="notes-card" v-reveal>
          <span class="notes-card__no">01</span>
          <h3 class="notes-card__title">速度定在 ♩ = 120</h3>
          <p class="notes-card__text">
            Light and bouncy —— 轻快，带一点弹跳。原谱只在口哨声部标了速度，这里整首曲子都按四分音符
            每分钟 120 拍回放，约两分零八秒走完 64 小节。
          </p>
        </article>
        <article class="notes-card" v-reveal="90">
          <span class="notes-card__no">02</span>
          <h3 class="notes-card__title">三个声部</h3>
          <p class="notes-card__text">
            Whistle 是口哨旋律，谱上方的 Cm、E♭、B♭ 等和弦标记是给口哨的提示；RH 与 LH 是钢琴右手和左手。
            口哨在前三小节休止，第四小节末尾用两个八分音符进来。
          </p>
        </article>
        <article class="notes-card" v-reveal="180">
          <span class="notes-card__no">03</span>
          <h3 class="notes-card__title">伴奏的呼吸</h3>
          <p class="notes-card__text">
            左手每小节「低音—和弦—低音—休止—和弦」，右手是切分的和弦律动，句尾用一串小跑填空。
            慢下来听，能听见钢琴在替口哨数拍子。
          </p>
        </article>
      </div>
    </section>

    <section class="container music-ppt" aria-label="元旦表演 PPT">
      <div class="ppt-card" v-reveal>
        <div class="ppt-card__icon" aria-hidden="true">
          <FileText :size="22" :stroke-width="1.6" />
        </div>
        <div class="ppt-card__body">
          <p class="eyebrow ppt-card__eyebrow">New Year Show · 元旦表演</p>
          <h2 class="ppt-card__title">煮酒论美人 · 元旦表演 PPT</h2>
          <p class="ppt-card__text">LiskQwQ通过QQ文件闪传分享了【煮酒论美人·元旦表演PPT.pptx】</p>
          <p class="ppt-card__link">
            链接：<a :href="pptUrl" target="_blank" rel="noopener noreferrer">{{ pptUrl }}</a>
          </p>
        </div>
        <a class="btn btn--accent ppt-card__btn" :href="pptUrl" target="_blank" rel="noopener noreferrer">
          打开 PPT <ArrowUpRight :size="15" :stroke-width="1.8" />
        </a>
      </div>
    </section>

    <section class="container music-foot">
      <blockquote class="music-quote" v-reveal>
        <p>「口哨一响，商队就出发；钢琴只是替风数着拍子。」</p>
        <cite>—— 余白《听曲碎念》</cite>
      </blockquote>
      <RouterLink to="/piano" class="btn btn--ghost" v-reveal="80">
        去琴房即兴 <ArrowRight :size="15" :stroke-width="1.7" />
      </RouterLink>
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

/* ---------- 乐谱面板 ---------- */
.music-sheet {
  padding-top: clamp(26px, 4vw, 44px);
}
.sheet-panel {
  position: relative;
  padding: clamp(18px, 2.6vw, 30px);
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
}
.sheet-panel::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 3px;
  border-radius: 14px 14px 0 0;
  background: linear-gradient(90deg, var(--cat-music) 0 50%, var(--gold) 50% 100%);
}
.sheet-panel__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px 20px;
}
.sheet-id {
  min-width: 0;
}
.sheet-id__eyebrow {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.sheet-id__title {
  margin: 6px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.7rem, 1.3rem + 1.4vw, 2.3rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.1;
}
.sheet-id__sub {
  margin: 6px 0 0;
  font-family: var(--font-serif);
  font-size: 14px;
  font-style: italic;
  color: var(--ink-muted);
}
.sheet-tempo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 16px;
  border: 1px solid color-mix(in srgb, var(--cat-music) 45%, var(--line));
  border-radius: 999px;
  background: color-mix(in srgb, var(--cat-music) 9%, transparent);
  color: var(--ink-soft);
  font-family: var(--font-sans);
  font-size: 12px;
  letter-spacing: 0.03em;
  white-space: nowrap;
}
.sheet-tempo i {
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: color-mix(in srgb, var(--cat-music) 80%, var(--ink));
}
.sheet-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 26px;
  margin: 18px 0 0;
  padding: 12px 0 0;
  border-top: 1px solid var(--line);
}
.sheet-fact {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.sheet-fact dt {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.sheet-fact dd {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--ink);
}
.sheet-score {
  margin-top: 16px;
}
.sheet-score :deep(.md-staff) {
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
.sheet-score :deep(.md-staff__bar) {
  margin-top: 14px;
  padding-top: 12px;
}
.sheet-note {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink-muted);
}

/* ---------- 曲式 ---------- */
.music-form {
  padding-top: clamp(34px, 5vw, 60px);
}
.form-strip {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  margin: 22px 0 0;
  padding: 0;
  list-style: none;
}
.form-step {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 14px 13px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
}
.form-step__label {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.1;
  color: var(--cat-music);
}
.form-step__name {
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}
.form-step__bars {
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
}

/* ---------- 听前提示 ---------- */
.music-notes {
  padding-top: clamp(28px, 4vw, 48px);
}
.notes-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(12px, 2vw, 22px);
}
.notes-card {
  padding: 22px 22px 24px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
}
.notes-card__no {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
  color: var(--cat-music);
}
.notes-card__title {
  margin: 12px 0 0;
  font-family: var(--font-serif);
  font-size: 1.3rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.notes-card__text {
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.85;
  color: var(--ink-muted);
}

/* ---------- PPT 链接 ---------- */
.music-ppt {
  padding-top: clamp(28px, 4vw, 48px);
}
.ppt-card {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px 22px;
  padding: clamp(20px, 3vw, 30px);
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg-soft);
}
.ppt-card__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 52px;
  height: 52px;
  border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--line));
  border-radius: 12px;
  background: color-mix(in srgb, var(--accent) 8%, var(--bg-elevated));
  color: var(--accent);
}
.ppt-card__body {
  flex: 1 1 320px;
  min-width: 0;
}
.ppt-card__eyebrow {
  margin: 0;
}
.ppt-card__title {
  margin: 8px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.3rem, 1.1rem + 0.8vw, 1.7rem);
  font-weight: 600;
  letter-spacing: 0.03em;
}
.ppt-card__text {
  margin: 8px 0 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--ink-muted);
}
.ppt-card__link {
  margin: 4px 0 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--ink-muted);
  overflow-wrap: anywhere;
}
.ppt-card__link a {
  color: var(--accent);
  border-bottom: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  transition: border-color 0.2s;
}
.ppt-card__link a:hover {
  border-bottom-color: var(--accent);
}
.ppt-card__btn {
  flex: none;
  gap: 6px;
}

/* ---------- 页脚 ---------- */
.music-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px 32px;
  padding-top: clamp(28px, 4vw, 48px);
  padding-bottom: clamp(48px, 7vw, 96px);
}
.music-quote {
  flex: 1 1 340px;
  margin: 0;
}
.music-quote p {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1.08rem, 0.98rem + 0.5vw, 1.3rem);
  font-weight: 500;
  line-height: 1.7;
  color: var(--ink);
}
.music-quote cite {
  display: block;
  margin-top: 8px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
}

@media (max-width: 900px) {
  .form-strip {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .notes-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 600px) {
  .sheet-panel {
    padding: 16px 12px 18px;
  }
  .sheet-tempo {
    height: 38px;
    padding: 0 12px;
    font-size: 11px;
  }
  .form-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ppt-card {
    padding: 18px 16px;
  }
}
</style>
