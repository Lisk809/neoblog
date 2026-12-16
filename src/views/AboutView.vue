<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, Mail } from 'lucide-vue-next'
import { colophon, hiddenSkill, nowList, site, skills, timeline, voices } from '../data/site'

const revealed = ref(false)

function barStyle(value: number): Record<string, string> {
  return { '--val': `${value}%` }
}
</script>

<template>
  <div class="page about-view">
    <header class="page-head">
      <div class="container page-head__inner">
        <p class="eyebrow page-head__eyebrow">About · 关于</p>
        <h1 class="page-head__title">你好，我是 <span class="hand">Lisk</span>。</h1>
        <p class="page-head__desc">
          前端开发者、业余写作者、业余作曲，以及一个喜欢在深夜等光的人。这是关于我，也是关于「余白」这个名字的来由。
        </p>
      </div>
      <span class="page-head__watermark" aria-hidden="true">About</span>
    </header>

    <!-- 介绍 -->
    <section class="container about-intro">
      <div class="about-collage" v-reveal>
        <span class="about-signature hand" aria-hidden="true">Lisk</span>
        <span class="about-collage__dots" aria-hidden="true"></span>
        <figure class="about-photo about-photo--main">
          <span class="about-photo__tape" aria-hidden="true"></span>
          <img src="/photos/camera.webp" alt="书房里的旧相机" width="1100" height="1375" loading="lazy" />
          <figcaption>书桌上的老伙计 · 2025</figcaption>
        </figure>
        <figure class="about-photo about-photo--sub">
          <img src="/photos/desk.webp" alt="写作台一角" width="1600" height="1067" loading="lazy" />
        </figure>
      </div>

      <div class="about-bio" v-reveal="100">
        <p class="about-bio__lead">
          白天写代码，夜里读诗、听巴赫，周末背着相机在城市里等一束光。偶尔也为一架十六格的八音盒写四小节的小曲。
        </p>
        <p>
          我是一名前端开发者。喜欢把界面打磨到像素与字距都对得起自己，也相信「留白」是设计里最诚实的部分——
          一个页面不必说满所有的话，读的人才能走进来。
        </p>
        <p>
          2024 年，我在这里落下第一行字，把这座小站取名「余白 MARGIN」。它收藏我的代码手记、诗文随笔、照片和乐章，
          也藏着一些克制的小彩蛋：比如今日一签里的几句台词，比如偶尔落下的樱吹雪，比如会随鼠标轻轻转动的卡片。
        </p>
        <p>
          如果这里恰巧有哪一句、哪一帧、哪一段旋律让你停了一下，那这个博客就完成了它的使命。
        </p>
        <p class="about-bio__sign">
          <span class="hand">Lisk</span>
          <i>写于余白 · {{ site.est }} 至今</i>
        </p>
      </div>
    </section>

    <!-- 四个声部 -->
    <section class="about-sec container" aria-labelledby="about-voices">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Voices · 四个声部</p>
          <h2 id="about-voices" class="sec-title">我把日子分成了<span class="hand">四个声部</span></h2>
        </div>
      </div>

      <div class="voice-list">
        <div
          v-for="(v, i) in voices"
          :key="v.key"
          class="voice-row"
          :data-cat="v.key"
          v-reveal="i * 70"
        >
          <span class="voice-row__numeral">{{ v.numeral }}</span>
          <div class="voice-row__head">
            <h3 class="voice-row__label">{{ v.label }} <i>{{ v.en }}</i></h3>
            <p class="voice-row__tagline">{{ v.headline }}</p>
          </div>
          <p class="voice-row__desc">{{ v.desc }}</p>
          <RouterLink :to="v.to" class="voice-row__link" :aria-label="`${v.cta}：${v.label}`" :title="v.cta">
            <ArrowUpRight :size="16" :stroke-width="1.7" />
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 近况 -->
    <section class="about-sec container" aria-labelledby="about-now">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Now · 近况</p>
          <h2 id="about-now" class="sec-title">最近在<span class="hand">忙什么</span></h2>
          <p class="sec-desc">没有严格的更新频率，想到什么记什么。这一页大概能告诉你我最近在读、在听、在学什么。</p>
        </div>
      </div>

      <div class="now-card" v-reveal>
        <div v-for="(n, i) in nowList" :key="n.label" class="now-item">
          <span class="now-item__no">{{ String(i + 1).padStart(2, '0') }}</span>
          <div class="now-item__body">
            <span class="now-item__label">{{ n.label }}</span>
            <p class="now-item__text">{{ n.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- RPG 角色卡 -->
    <section class="about-sec container" aria-labelledby="about-status">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Status · 角色卡</p>
          <h2 id="about-status" class="sec-title">Lisk 的<span class="hand">能力面板</span></h2>
          <p class="sec-desc">一份不太严肃的 RPG 状态栏——数值来自自我评估，仅供娱乐；隐藏技能请自行点开。</p>
        </div>
      </div>

      <div class="rpg-panel" v-reveal>
        <div class="rpg-panel__deco" aria-hidden="true">
          <span class="rpg-panel__script">Status</span>
          <span class="rpg-panel__dots"></span>
        </div>

        <header class="rpg-head">
          <span class="rpg-seal" aria-hidden="true">L</span>
          <div class="rpg-head__id">
            <p class="rpg-head__class">CLASS <span>· 前端开发者 / Frontend Dev</span></p>
            <h3 class="rpg-head__name">Lisk <span class="hand">余白站长</span></h3>
            <p class="rpg-head__role">{{ site.role }}</p>
          </div>
          <span class="rpg-head__tag">EST. {{ site.est }} · 角色卡</span>
        </header>

        <div class="rpg-skills">
          <div v-for="s in skills" :key="s.key" class="rpg-skill">
            <div class="rpg-skill__top">
              <span class="rpg-skill__name">{{ s.name }}</span>
              <span class="rpg-skill__en">{{ s.en }}</span>
              <span class="rpg-skill__val">{{ s.value }}</span>
            </div>
            <div class="rpg-skill__track">
              <span class="rpg-skill__fill" :style="barStyle(s.value)"></span>
            </div>
            <p class="rpg-skill__note">{{ s.note }}</p>
          </div>
        </div>

        <div class="rpg-hidden" :class="{ 'is-revealed': revealed }">
          <button
            type="button"
            class="rpg-hidden__btn"
            :aria-expanded="revealed"
            aria-controls="rpg-hidden-body"
            @click="revealed = !revealed"
          >
            <span class="rpg-hidden__label"><i aria-hidden="true">?</i> 隐藏技能</span>
            <span class="rpg-hidden__hint">{{ revealed ? '收起' : '点开看看' }}</span>
          </button>
          <div v-show="revealed" id="rpg-hidden-body" class="rpg-hidden__body">
            <div class="rpg-hidden__top">
              <span class="rpg-hidden__name">{{ hiddenSkill.name }} <em>{{ hiddenSkill.en }}</em></span>
              <span class="rpg-hidden__val">{{ hiddenSkill.value }}</span>
            </div>
            <div class="rpg-skill__track">
              <span class="rpg-hidden__fill" :style="barStyle(hiddenSkill.value)"></span>
            </div>
            <p class="rpg-hidden__desc">{{ hiddenSkill.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 时间线 -->
    <section class="about-sec container" aria-labelledby="about-timeline">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Timeline · 时间线</p>
          <h2 id="about-timeline" class="sec-title">在余白里留下的<span class="hand">年轮</span></h2>
        </div>
      </div>

      <ol class="timeline">
        <li v-for="(item, i) in timeline" :key="item.year" class="timeline__item" v-reveal="i * 90">
          <span class="timeline__year">{{ item.year }}</span>
          <div class="timeline__body">
            <h3 class="timeline__title">{{ item.title }}</h3>
            <p class="timeline__desc">{{ item.desc }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- 版权页 -->
    <section class="about-sec container" aria-labelledby="about-colophon">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Colophon · 版权页</p>
          <h2 id="about-colophon" class="sec-title">这座小站是如何<span class="hand">搭起来</span>的</h2>
        </div>
      </div>

      <div class="colophon" v-reveal>
        <dl class="colophon__list">
          <div v-for="c in colophon" :key="c.label" class="colophon__row">
            <dt>{{ c.label }}</dt>
            <dd>{{ c.text }}</dd>
          </div>
        </dl>
        <p class="colophon__license">
          除非另有说明，本站文字与照片采用
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh"
            target="_blank"
            rel="noopener noreferrer"
          >CC BY-NC-SA 4.0</a>
          许可协议；转载请注明出处「余白 MARGIN」并附上原文链接。
        </p>
      </div>
    </section>

    <!-- 联系 -->
    <section class="about-cta container">
      <div class="about-cta__inner" v-reveal>
        <span class="about-cta__script" aria-hidden="true">Hello</span>
        <div class="about-cta__main">
          <p class="eyebrow about-cta__eyebrow">Say Hello · 写信</p>
          <h2 class="about-cta__title">想聊聊代码、诗，或者<span class="hand">巴赫</span>？</h2>
          <p class="about-cta__desc">
            不管是文章里的错别字、不同意见、约稿，还是想告诉我你也喜欢某首曲子——都欢迎写信给我。
            这里不设评论区，也不追踪任何访客，邮件是唯一的联系方式。
          </p>
        </div>
        <div class="about-cta__actions">
          <a :href="`mailto:${site.email}`" class="btn btn--accent btn--lg">
            <Mail :size="16" :stroke-width="1.7" /> {{ site.email }}
          </a>
          <span class="about-cta__note">通常会在不调 bug 的时候回信。</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-head__title .hand {
  margin: 0 0.04em;
  font-size: 1.14em;
  font-weight: 400;
  color: var(--accent);
  line-height: 0.8;
}

/* ---------- 介绍 ---------- */
.about-intro {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: clamp(30px, 5vw, 72px);
  align-items: center;
  padding-top: clamp(36px, 5vw, 64px);
  padding-bottom: clamp(20px, 3vw, 36px);
}
.about-collage {
  position: relative;
  aspect-ratio: 10 / 11;
  max-height: 580px;
  width: 100%;
}
.about-collage__dots {
  position: absolute;
  right: 2%;
  top: 0;
  width: 108px;
  height: 108px;
  background-image: radial-gradient(var(--ink) 1.1px, transparent 1.2px);
  background-size: 7px 7px;
  opacity: 0.17;
  -webkit-mask-image: linear-gradient(135deg, #000, transparent 75%);
  mask-image: linear-gradient(135deg, #000, transparent 75%);
}
.about-signature {
  position: absolute;
  left: -4%;
  top: -3%;
  z-index: 3;
  font-size: clamp(46px, 5vw, 68px);
  line-height: 1;
  color: var(--accent);
  transform: rotate(-9deg);
  text-shadow: 0 2px 0 var(--bg);
  pointer-events: none;
}
.about-photo {
  position: absolute;
  margin: 0;
  padding: 10px 10px 12px;
  border: 1px solid var(--line);
  border-radius: 3px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
}
.about-photo img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
  border-radius: 2px;
}
.about-photo--main {
  left: 0;
  top: 6%;
  z-index: 1;
  width: 64%;
  transform: rotate(-3.2deg);
}
.about-photo--main img {
  aspect-ratio: 4 / 5;
}
.about-photo__tape {
  position: absolute;
  top: -12px;
  left: 50%;
  width: 84px;
  height: 22px;
  transform: translateX(-50%) rotate(3deg);
  background: color-mix(in srgb, var(--sakura) 60%, transparent);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
  clip-path: polygon(0 0, 100% 0, 100% 18%, 96% 34%, 100% 50%, 96% 66%, 100% 82%, 100% 100%, 0 100%, 0 82%, 4% 66%, 0 50%, 4% 34%, 0 18%);
}
.about-photo--main figcaption {
  margin-top: 9px;
  font-family: var(--font-serif);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
}
.about-photo--sub {
  right: 0;
  bottom: 2%;
  z-index: 2;
  width: 52%;
  padding: 8px 8px 9px;
  transform: rotate(3.4deg);
}
.about-photo--sub img {
  aspect-ratio: 3 / 2;
}

.about-bio p {
  margin: 0 0 16px;
  font-size: 14.5px;
  line-height: 1.95;
  color: var(--ink-muted);
}
.about-bio__lead {
  margin-bottom: 20px !important;
  font-family: var(--font-serif);
  font-size: clamp(1.14rem, 1.04rem + 0.5vw, 1.34rem) !important;
  font-weight: 500;
  line-height: 1.8 !important;
  color: var(--ink) !important;
}
.about-bio__sign {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-top: 22px !important;
  margin-bottom: 0 !important;
}
.about-bio__sign .hand {
  font-size: 34px;
  line-height: 1;
  color: var(--accent);
  transform: rotate(-4deg);
}
.about-bio__sign i {
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--ink-faint);
}

/* ---------- 通用区块 ---------- */
.about-sec {
  padding-top: clamp(38px, 6vw, 72px);
}

/* ---------- 四个声部 ---------- */
.voice-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.voice-row {
  display: grid;
  grid-template-columns: 44px minmax(150px, 0.72fr) minmax(0, 1.5fr) 36px;
  align-items: center;
  gap: 8px 18px;
  padding: 20px 18px 20px 20px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--cat);
  border-radius: 8px;
  background: var(--bg-elevated);
  transition: transform 0.3s var(--ease), border-color 0.25s, box-shadow 0.3s;
}
.voice-row:hover {
  transform: translateX(4px);
  box-shadow: var(--shadow-sm);
}
.voice-row__numeral {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: var(--cat);
}
.voice-row__label {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.35rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.25;
  color: var(--ink);
}
.voice-row__label i {
  margin-left: 6px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 400;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.voice-row__tagline {
  margin: 4px 0 0;
  font-family: var(--font-serif);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--cat);
}
.voice-row__desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.8;
  color: var(--ink-muted);
}
.voice-row__link {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--ink-muted);
  transition: color 0.2s, border-color 0.2s, background-color 0.2s, transform 0.3s var(--ease);
}
.voice-row__link:hover {
  color: var(--cat);
  border-color: color-mix(in srgb, var(--cat) 55%, transparent);
  background: color-mix(in srgb, var(--cat) 9%, transparent);
  transform: rotate(45deg);
}

/* ---------- 近况 ---------- */
.now-card {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg-elevated);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.now-item {
  display: flex;
  gap: 14px;
  padding: clamp(18px, 2.4vw, 28px);
}
.now-item:nth-child(odd) {
  border-right: 1px solid var(--line);
}
.now-item:nth-child(-n + 2) {
  border-bottom: 1px solid var(--line);
}
.now-item__no {
  flex: none;
  padding-top: 3px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: var(--accent);
}
.now-item__body {
  min-width: 0;
}
.now-item__label {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.14em;
}
.now-item__text {
  margin: 10px 0 0;
  font-family: var(--font-serif);
  font-size: 15px;
  line-height: 1.8;
  color: var(--ink-soft);
}

/* ---------- RPG 角色卡 ---------- */
.rpg-panel {
  position: relative;
  padding: clamp(22px, 3.4vw, 42px);
  border: 1px solid rgba(230, 189, 130, 0.38);
  border-radius: 14px;
  background: radial-gradient(130% 140% at 90% 0%, #26443a 0%, #1e352e 48%, #162822 100%);
  color: #f3ecdf;
  overflow: hidden;
  box-shadow: 0 30px 60px -32px rgba(12, 22, 18, 0.7);
}
.rpg-panel::after {
  content: '';
  position: absolute;
  inset: 9px;
  border: 1px solid rgba(230, 189, 130, 0.16);
  border-radius: 9px;
  pointer-events: none;
}
.rpg-panel__deco {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.rpg-panel__script {
  position: absolute;
  right: 18px;
  bottom: -14px;
  font-family: var(--font-script);
  font-size: clamp(100px, 14vw, 190px);
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1px rgba(243, 236, 223, 0.1);
  user-select: none;
}
.rpg-panel__dots {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 200px;
  height: 140px;
  background-image: radial-gradient(rgba(243, 236, 223, 0.75) 1.1px, transparent 1.2px);
  background-size: 8px 8px;
  opacity: 0.12;
  -webkit-mask-image: linear-gradient(45deg, #000, transparent 70%);
  mask-image: linear-gradient(45deg, #000, transparent 70%);
}
.rpg-head {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px 18px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(243, 236, 223, 0.14);
}
.rpg-seal {
  flex: none;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 10px;
  background: #e6bd82;
  color: #1c1a17;
  font-family: var(--font-serif);
  font-size: 32px;
  font-weight: 700;
  transform: rotate(-4deg);
  box-shadow: inset 0 0 0 2px rgba(28, 26, 23, 0.18), 0 10px 20px -10px rgba(0, 0, 0, 0.5);
}
.rpg-head__id {
  flex: 1;
  min-width: 0;
}
.rpg-head__class {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: #e6bd82;
}
.rpg-head__class span {
  color: rgba(243, 236, 223, 0.6);
}
.rpg-head__name {
  margin: 6px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.5rem, 1.25rem + 1vw, 2rem);
  font-weight: 600;
  letter-spacing: 0.03em;
  line-height: 1.2;
  color: #f6efe1;
}
.rpg-head__name .hand {
  margin-left: 8px;
  font-size: 0.86em;
  color: #e6bd82;
}
.rpg-head__role {
  margin: 5px 0 0;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: rgba(243, 236, 223, 0.6);
}
.rpg-head__tag {
  padding: 5px 12px;
  border: 1px solid rgba(230, 189, 130, 0.4);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #e6bd82;
  white-space: nowrap;
}

.rpg-skills {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px clamp(22px, 4vw, 48px);
  padding: 24px 0 26px;
}
.rpg-skill__top {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.rpg-skill__name {
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #f6efe1;
}
.rpg-skill__en {
  font-family: var(--font-mono);
  font-size: 8.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.45);
}
.rpg-skill__val {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 500;
  color: #e6bd82;
  font-variant-numeric: tabular-nums;
}
.rpg-skill__track {
  position: relative;
  height: 7px;
  margin-top: 9px;
  border-radius: 999px;
  background: rgba(243, 236, 223, 0.12);
  overflow: hidden;
}
.rpg-skill__fill {
  display: block;
  width: 0;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #d9b171, #ea8c5e);
  transition: width 1.1s var(--ease) 0.25s;
}
.rpg-panel.is-in .rpg-skill__fill {
  width: var(--val);
}
.rpg-skill__note {
  margin: 8px 0 0;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.04em;
  line-height: 1.6;
  color: rgba(243, 236, 223, 0.5);
}

.rpg-hidden {
  position: relative;
  z-index: 1;
  border: 1px dashed rgba(230, 189, 130, 0.45);
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.14);
  transition: border-color 0.25s, background-color 0.25s;
}
.rpg-hidden.is-revealed {
  border-style: solid;
  border-color: rgba(230, 189, 130, 0.7);
  background: rgba(230, 189, 130, 0.07);
}
.rpg-hidden__btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 13px 16px;
  border: 0;
  background: transparent;
  color: #e6bd82;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  cursor: pointer;
}
.rpg-hidden__label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.rpg-hidden__label i {
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px dashed rgba(230, 189, 130, 0.7);
  font-style: normal;
  font-size: 11px;
  line-height: 1;
}
.rpg-hidden__hint {
  font-size: 9.5px;
  font-weight: 400;
  letter-spacing: 0.1em;
  color: rgba(243, 236, 223, 0.55);
}
.rpg-hidden__body {
  padding: 2px 16px 18px;
}
.rpg-hidden__top {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.rpg-hidden__name {
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #f6efe1;
}
.rpg-hidden__name em {
  margin-left: 6px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 400;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.45);
}
.rpg-hidden__val {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 17px;
  font-weight: 500;
  color: #e6bd82;
}
.rpg-hidden__fill {
  display: block;
  width: var(--val);
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #e6bd82, #ef7e60, #e6bd82);
  background-size: 200% 100%;
  animation: hidden-shimmer 2.6s linear infinite;
}
@keyframes hidden-shimmer {
  to {
    background-position: -200% 0;
  }
}
.rpg-hidden__desc {
  margin: 12px 0 0;
  font-size: 13px;
  line-height: 1.85;
  color: rgba(243, 236, 223, 0.74);
}

/* ---------- 时间线 ---------- */
.timeline {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 4px 0 0;
  max-width: 780px;
}
.timeline::before {
  content: '';
  position: absolute;
  left: 7px;
  top: 12px;
  bottom: 26px;
  width: 1px;
  background: var(--line-strong);
}
.timeline__item {
  position: relative;
  padding: 0 0 30px 38px;
}
.timeline__item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 5px;
  width: 15px;
  height: 15px;
  border: 2px solid var(--accent);
  border-radius: 50%;
  background: var(--bg);
  box-shadow: inset 0 0 0 2px var(--bg);
  box-sizing: border-box;
}
.timeline__item:last-child {
  padding-bottom: 0;
}
.timeline__year {
  display: inline-block;
  padding: 2px 9px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.14em;
  color: var(--accent);
}
.timeline__title {
  margin: 10px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.15rem, 1.02rem + 0.5vw, 1.4rem);
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
}
.timeline__desc {
  margin: 7px 0 0;
  max-width: 62ch;
  font-size: 13.5px;
  line-height: 1.85;
  color: var(--ink-muted);
}

/* ---------- 版权页 ---------- */
.colophon {
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg-elevated);
  overflow: hidden;
}
.colophon__list {
  margin: 0;
  padding: 6px clamp(16px, 2.6vw, 28px);
}
.colophon__row {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 12px 20px;
  padding: 13px 0;
  border-bottom: 1px dashed var(--line);
}
.colophon__row:last-child {
  border-bottom: 0;
}
.colophon__row dt {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-muted);
  padding-top: 2px;
}
.colophon__row dd {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--ink-soft);
}
.colophon__license {
  margin: 0;
  padding: 14px clamp(16px, 2.6vw, 28px);
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-soft) 55%, transparent);
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink-muted);
}
.colophon__license a {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* ---------- 联系 ---------- */
.about-cta {
  padding-top: clamp(40px, 6vw, 72px);
  padding-bottom: clamp(44px, 6vw, 84px);
}
.about-cta__inner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px 40px;
  padding: clamp(24px, 4vw, 46px);
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}
.about-cta__script {
  position: absolute;
  right: 14px;
  bottom: -22px;
  font-family: var(--font-script);
  font-size: clamp(90px, 12vw, 170px);
  line-height: 1;
  color: var(--accent);
  opacity: 0.08;
  transform: rotate(-5deg);
  pointer-events: none;
  user-select: none;
}
.about-cta__main {
  position: relative;
  z-index: 1;
  flex: 1 1 380px;
  min-width: 0;
}
.about-cta__eyebrow {
  margin: 0 0 12px;
  color: var(--accent);
}
.about-cta__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1.55rem, 1.25rem + 1.5vw, 2.3rem);
  font-weight: 600;
  line-height: 1.3;
  color: var(--ink);
}
.about-cta__title .hand {
  margin-left: 0.06em;
  font-size: 1.12em;
  color: var(--accent);
}
.about-cta__desc {
  margin: 14px 0 0;
  max-width: 54ch;
  font-size: 13.5px;
  line-height: 1.85;
  color: var(--ink-muted);
}
.about-cta__actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}
.about-cta__note {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
}

@media (max-width: 960px) {
  .about-intro {
    grid-template-columns: minmax(0, 1fr);
    gap: 40px;
  }
  .about-collage {
    max-width: 460px;
    margin: 0 auto;
  }
}
@media (max-width: 820px) {
  .voice-row {
    grid-template-columns: 34px minmax(0, 1fr) 34px;
    gap: 6px 14px;
    padding: 18px 14px 18px 16px;
  }
  .voice-row__numeral {
    grid-row: 1;
  }
  .voice-row__head {
    grid-column: 2;
    grid-row: 1;
  }
  .voice-row__link {
    grid-column: 3;
    grid-row: 1;
  }
  .voice-row__desc {
    grid-column: 2 / 4;
    grid-row: 2;
    margin-top: 4px;
  }
  .now-card {
    grid-template-columns: minmax(0, 1fr);
  }
  .now-item:nth-child(odd) {
    border-right: 0;
  }
  .now-item:nth-child(-n + 2) {
    border-bottom: 1px solid var(--line);
  }
  .now-item:last-child {
    border-bottom: 0;
  }
  .now-item:nth-child(3) {
    border-bottom: 1px solid var(--line);
  }
}
@media (max-width: 720px) {
  .rpg-skills {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
  .rpg-head__tag {
    display: none;
  }
}
@media (max-width: 560px) {
  .colophon__row {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
  .about-cta__actions .btn {
    max-width: 100%;
    font-size: 13px;
  }
}
</style>
