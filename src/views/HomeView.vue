<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, ArrowUpRight, Pencil, Music2, ChevronRight, Sparkles } from 'lucide-vue-next'
import CategoryStamp from '../components/CategoryStamp.vue'
import TiltCard from '../components/TiltCard.vue'
import PoemOracle from '../components/PoemOracle.vue'
import { formatDate, getAllPosts, getFeaturedPost } from '../lib/content'
import { getCategory, marginNotes, voices } from '../data/site'
import type { CategoryKey } from '../data/site'
import { getPhoto, photos } from '../data/photos'
import type { Photo } from '../data/photos'

const VOICE_GLYPH: Record<CategoryKey, string> = {
  code: '{}',
  verse: '詩',
  photo: '',
  music: '♪',
}

const featured = computed(() => getFeaturedPost())
const sidePosts = computed(() => {
  const f = featured.value
  return getAllPosts()
    .filter((p) => !f || p.slug !== f.slug)
    .slice(0, 3)
})

const note = computed(() => {
  const d = new Date()
  const day = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000)
  return marginNotes[((day % marginNotes.length) + marginNotes.length) % marginNotes.length] as (typeof marginNotes)[number]
})

const FRAGMENT_SLUGS = ['yasaka-slope', 'mountain-veil', 'hall-of-books', 'low-tide', 'old-companion']
const fragments = FRAGMENT_SLUGS.map((slug) => getPhoto(slug)).filter((p): p is Photo => p !== null)

const stats = [
  { value: String(getAllPosts().length), label: '篇文章', en: 'Writings' },
  { value: String(photos.length), label: '帧光影', en: 'Frames' },
  { value: '04', label: '个声部', en: 'Voices' },
  { value: '16', label: '格八音盒', en: 'Notes' },
]

const MARQUEE = ['CODE', 'VERSE', 'LIGHT', 'MUSIC', 'Margin', '余白']
</script>

<template>
  <div class="page home">
    <!-- HERO -->
    <section class="hero">
      <div class="hero__bg" aria-hidden="true">
        <span class="hero__watermark">Margin</span>
        <div class="hero__halftone"></div>
      </div>
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="hero__eyebrow">EST. 2024 · PERSONAL BLOG OF LISK</p>
          <h1 class="hero__title">
            在代码、诗句、<br />
            光影与音符之间，<br />
            留一点<span class="hero__hand hand">余白</span>。
          </h1>
          <p class="hero__lede">
            我是 Lisk，一名前端开发者，也写诗、拍照、听巴赫，偶尔为八音盒写四小节的小曲。
            这里是我在互联网上留出的一块空白——慢一点，读一点，歇一会儿。
          </p>
          <div class="hero__cta">
            <RouterLink to="/writing" class="btn btn--accent btn--lg">
              读文章 <ArrowRight :size="16" :stroke-width="1.7" />
            </RouterLink>
            <RouterLink to="/about" class="btn btn--ghost btn--lg">关于余白</RouterLink>
          </div>
          <dl class="hero__stats">
            <div v-for="s in stats" :key="s.en" class="hero__stat">
              <dt>{{ s.label }}</dt>
              <dd>{{ s.value }}</dd>
              <span>{{ s.en }}</span>
            </div>
          </dl>
        </div>

        <div class="hero__visual">
          <figure class="hero__frame">
            <span class="hero__tape" aria-hidden="true"></span>
            <img
              src="/photos/city-sunset.webp"
              alt="暮色里的格子 · 纽约曼哈顿"
              width="1600"
              height="1067"
              fetchpriority="high"
            />
            <figcaption>
              <span>暮色里的格子</span>
              <span>NEW YORK · 2025.10</span>
            </figcaption>
          </figure>

          <svg class="hero__stamp" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path id="hero-stamp-path" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
            </defs>
            <circle cx="60" cy="60" r="58" class="hero__stamp-bg" />
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="0.8" />
            <circle cx="60" cy="60" r="27" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="2 3" />
            <text class="hero__stamp-ring">
              <textPath href="#hero-stamp-path" startOffset="0">
                CODE · VERSE · LIGHT · MUSIC · SINCE 2024 ·
              </textPath>
            </text>
            <text x="60" y="66" text-anchor="middle" class="hero__stamp-core">余白</text>
          </svg>

          <p class="hero__vertical" aria-hidden="true">コードと、詩と、光と、音。</p>

          <div class="hero__card">
            <TiltCard>
              <div class="glow-card">
                <div class="glow-card__head">
                  <span class="glow-card__eyebrow">EST. 2024 · PERSONAL BLOG</span>
                  <Sparkles class="glow-card__spark" :size="15" :stroke-width="1.6" />
                </div>
                <p class="glow-card__title">余白<span class="hand">Margin</span></p>
                <p class="glow-card__sub">CODE · VERSE · LIGHT · MUSIC</p>
                <div class="glow-card__foot">
                  <span class="glow-card__author">Lisk · 在代码与诗之间</span>
                  <span class="glow-card__seal" aria-hidden="true">余</span>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </div>
    </section>

    <!-- 今日手记 -->
    <section class="hero-note" aria-label="今日手记">
      <div class="container">
        <div class="hero-note__slip" v-reveal>
          <span class="hero-note__tape" aria-hidden="true"></span>
          <span class="hero-note__tag">{{ note.tag }}</span>
          <p class="hero-note__text">{{ note.text }}</p>
          <span class="hero-note__sign hand">—— {{ note.sign }}</span>
        </div>
      </div>
    </section>

    <!-- 跑马灯 -->
    <div class="marquee" aria-hidden="true">
      <div class="marquee__band">
        <div class="marquee__track">
          <div v-for="g in 2" :key="g" class="marquee__group">
            <template v-for="word in MARQUEE" :key="`${g}-${word}`">
              <span :class="word === 'Margin' ? 'marquee__word hand' : 'marquee__word'">{{ word }}</span>
              <span class="marquee__star">✦</span>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- 精选文章 -->
    <section class="home-sec container" aria-labelledby="home-selected">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Selected · 精选</p>
          <h2 id="home-selected" class="sec-title">最近在写<span class="hand">什么</span></h2>
        </div>
        <RouterLink to="/writing" class="sec-link">
          全部 {{ getAllPosts().length }} 篇 <ArrowUpRight :size="14" :stroke-width="1.8" />
        </RouterLink>
      </div>

      <div class="featured-grid">
        <RouterLink
          v-if="featured"
          :to="`/writing/${featured.slug}`"
          class="feat"
          :data-cat="featured.category"
          v-reveal
        >
          <figure class="feat__media">
            <img :src="featured.cover" :alt="featured.coverAlt || featured.title" loading="lazy" />
            <span class="feat__badge">Featured</span>
          </figure>
          <div class="feat__body">
            <div class="feat__meta">
              <CategoryStamp :category="featured.category" en size="sm" />
              <span>{{ formatDate(featured.date) }}</span>
              <span>{{ featured.stats.minutes }} 分钟</span>
            </div>
            <h3 class="feat__title">{{ featured.title }}</h3>
            <p class="feat__excerpt">{{ featured.excerpt }}</p>
            <div class="feat__foot">
              <span class="feat__more">阅读全文 <ArrowRight :size="15" :stroke-width="1.7" /></span>
              <span class="feat__tags">
                <span v-for="tag in featured.tags.slice(0, 3)" :key="tag">#{{ tag }}</span>
              </span>
            </div>
          </div>
        </RouterLink>

        <div class="side-list">
          <RouterLink
            v-for="(post, i) in sidePosts"
            :key="post.slug"
            :to="`/writing/${post.slug}`"
            class="side-post"
            :data-cat="post.category"
            v-reveal="80 + i * 80"
          >
            <span class="side-post__no">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="side-post__main">
              <p class="side-post__meta">
                {{ getCategory(post.category).label }} · {{ formatDate(post.date) }} · {{ post.stats.minutes }} 分钟
              </p>
              <h3 class="side-post__title">{{ post.title }}</h3>
              <p class="side-post__excerpt">{{ post.excerpt }}</p>
            </div>
            <ArrowUpRight :size="17" :stroke-width="1.6" class="side-post__arrow" />
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 四个声部 -->
    <section class="voices" aria-labelledby="home-voices">
      <div class="container">
        <div class="sec-head" v-reveal>
          <div class="sec-head__main">
            <p class="eyebrow sec-head__eyebrow">Four Voices · 四个声部</p>
            <h2 id="home-voices" class="sec-title">一座花园，四声部</h2>
            <p class="sec-desc">代码、诗文、光影、乐章。像一首四声部的合唱，各唱各的，却刚好合拍。</p>
          </div>
        </div>

        <div class="voices__grid">
          <article
            v-for="(v, i) in voices"
            :key="v.key"
            class="voice"
            :class="`voice--${v.key}`"
            :data-cat="v.key"
            v-reveal="i * 80"
          >
            <span v-if="VOICE_GLYPH[v.key]" class="voice__glyph" aria-hidden="true">{{ VOICE_GLYPH[v.key] }}</span>
            <span v-if="v.key === 'music'" class="voice__staff" aria-hidden="true"></span>
            <div class="voice__top">
              <span class="voice__numeral">{{ v.numeral }}</span>
              <span class="voice__en">{{ v.en }}</span>
            </div>
            <div class="voice__body">
              <h3 class="voice__label">{{ v.label }}</h3>
              <p class="voice__headline">{{ v.headline }}</p>
              <p class="voice__desc">{{ v.desc }}</p>
            </div>
            <div class="voice__links">
              <RouterLink :to="v.to" class="voice__cta">
                {{ v.cta }} <ArrowRight :size="14" :stroke-width="1.7" />
              </RouterLink>
              <RouterLink v-if="v.extraTo" :to="v.extraTo" class="voice__extra">
                {{ v.extraCta }} <ChevronRight :size="13" :stroke-width="1.7" />
              </RouterLink>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 今日一签 -->
    <PoemOracle />

    <!-- 光影切片 -->
    <section class="home-sec container" aria-labelledby="home-light">
      <div class="sec-head" v-reveal>
        <div class="sec-head__main">
          <p class="eyebrow sec-head__eyebrow">Light · 光影</p>
          <h2 id="home-light" class="sec-title">快门留下的<span class="hand">切片</span></h2>
        </div>
        <RouterLink to="/gallery" class="sec-link">
          全部 {{ photos.length }} 帧 <ArrowUpRight :size="14" :stroke-width="1.8" />
        </RouterLink>
      </div>

      <div class="fragments">
        <RouterLink
          v-for="(p, i) in fragments"
          :key="p.slug"
          :to="`/gallery?photo=${p.slug}`"
          class="frag"
          v-reveal="i * 70"
        >
          <figure class="frag__frame">
            <img :src="p.src" :alt="p.title" :width="p.w" :height="p.h" loading="lazy" />
            <span class="frag__no">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="frag__hint">查看 <ArrowUpRight :size="13" :stroke-width="1.8" /></span>
          </figure>
          <h3 class="frag__title">{{ p.title }}</h3>
          <p class="frag__meta">{{ p.location }} · {{ p.date.slice(0, 4) }}</p>
        </RouterLink>
      </div>
    </section>

    <!-- 写作台 / 琴房 -->
    <section class="home-sec container" aria-label="动手试试">
      <div class="banners">
        <RouterLink to="/studio" class="banner" v-reveal>
          <img class="banner__bg" src="/photos/writing.webp" alt="" loading="lazy" />
          <div class="banner__shade" aria-hidden="true"></div>
          <div class="banner__content">
            <p class="banner__eyebrow">Studio · 写作台 <Pencil :size="13" :stroke-width="1.7" /></p>
            <h3 class="banner__title">在纸上敲字，<br />在这里落笔。</h3>
            <p class="banner__desc">Markdown 写作台：分栏实时预览、草稿只存在本机、一键导出 .md。</p>
            <div class="banner__chips">
              <span>实时预览</span><span>草稿箱</span><span>导出 Markdown</span>
            </div>
            <span class="banner__cta">打开写作台 <ArrowRight :size="15" :stroke-width="1.7" /></span>
          </div>
        </RouterLink>

        <RouterLink to="/piano" class="banner" v-reveal="100">
          <img class="banner__bg" src="/photos/piano.webp" alt="" loading="lazy" />
          <div class="banner__shade" aria-hidden="true"></div>
          <div class="banner__content">
            <p class="banner__eyebrow">Piano · 琴房 <Music2 :size="13" :stroke-width="1.7" /></p>
            <h3 class="banner__title">十六格的<span class="hand">八音盒</span></h3>
            <p class="banner__desc">点亮格子，写一段四小节的旋律——不用下载任何音频，声音是浏览器当场算出来的。</p>
            <div class="banner__chips">
              <span>16 步</span><span>C4 – C6</span><span>Web Audio 合成</span>
            </div>
            <span class="banner__cta">去琴房弹一首 <ArrowRight :size="15" :stroke-width="1.7" /></span>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ---------- HERO ---------- */
.hero {
  position: relative;
  overflow: hidden;
}
.hero__bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.hero__watermark {
  position: absolute;
  right: -2vw;
  top: 4px;
  font-family: var(--font-script);
  font-size: clamp(150px, 26vw, 380px);
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1px var(--ink);
  opacity: 0.09;
  white-space: nowrap;
  user-select: none;
}
.hero__halftone {
  position: absolute;
  left: -40px;
  bottom: 12%;
  width: 230px;
  height: 230px;
  background-image: radial-gradient(var(--ink) 1.1px, transparent 1.2px);
  background-size: 7px 7px;
  opacity: 0.13;
  -webkit-mask-image: radial-gradient(circle at 30% 40%, #000 0%, transparent 72%);
  mask-image: radial-gradient(circle at 30% 40%, #000 0%, transparent 72%);
}
.hero__inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  gap: clamp(32px, 5vw, 70px);
  align-items: center;
  padding-top: clamp(36px, 5.5vw, 76px);
  padding-bottom: clamp(44px, 6vw, 84px);
}
.hero__eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 22px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.24em;
  color: var(--ink-muted);
}
.hero__eyebrow::before {
  content: '';
  width: 30px;
  height: 1px;
  background: var(--accent);
}
.hero__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(2.45rem, 1.55rem + 4vw, 4.5rem);
  font-weight: 600;
  line-height: 1.14;
  letter-spacing: -0.015em;
  color: var(--ink);
}
.hero__hand {
  position: relative;
  margin: 0 0.06em 0 0.04em;
  padding-bottom: 0.06em;
  font-size: 1.16em;
  font-weight: 400;
  color: var(--accent);
  line-height: 0.8;
}
.hero__hand::after {
  content: '';
  position: absolute;
  left: 4%;
  right: 0;
  bottom: -0.06em;
  height: 0.12em;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--gold) 80%, transparent));
  opacity: 0.55;
  transform: rotate(-1.2deg);
}
.hero__lede {
  margin: 24px 0 0;
  max-width: 44ch;
  font-size: 15.5px;
  line-height: 1.92;
  color: var(--ink-muted);
}
.hero__cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 30px;
}
.hero__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 14px clamp(22px, 3vw, 40px);
  margin: 38px 0 0;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}
.hero__stat {
  display: grid;
  grid-template-columns: auto auto;
  align-items: baseline;
  column-gap: 7px;
  row-gap: 2px;
}
.hero__stat dd {
  order: 0;
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.9rem;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}
.hero__stat dt {
  order: 1;
  font-size: 12px;
  color: var(--ink-muted);
}
.hero__stat span {
  grid-column: 1 / -1;
  font-family: var(--font-mono);
  font-size: 8.5px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ink-faint);
}

.hero__visual {
  position: relative;
  padding-bottom: 158px;
}
.hero__frame {
  position: relative;
  width: min(88%, 420px);
  margin: 0 0 0 auto;
  padding: 11px 11px 13px;
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  border-radius: 4px;
  box-shadow: var(--shadow-md);
  transform: rotate(2.2deg);
}
.hero__frame img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1600 / 1067;
  object-fit: cover;
  border-radius: 2px;
}
.hero__frame figcaption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  font-family: var(--font-serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
}
.hero__frame figcaption span:last-child {
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 400;
  letter-spacing: 0.14em;
  color: var(--ink-faint);
  white-space: nowrap;
}
.hero__tape {
  position: absolute;
  top: -13px;
  left: 50%;
  width: 96px;
  height: 24px;
  transform: translateX(-50%) rotate(-3.4deg);
  background: color-mix(in srgb, var(--gold) 62%, transparent);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.12);
  clip-path: polygon(0 0, 100% 0, 100% 18%, 96% 34%, 100% 50%, 96% 66%, 100% 82%, 100% 100%, 0 100%, 0 82%, 4% 66%, 0 50%, 4% 34%, 0 18%);
}
.hero__stamp {
  position: absolute;
  left: 2%;
  top: 42%;
  width: clamp(92px, 9vw, 118px);
  height: auto;
  color: var(--accent);
  animation: stamp-spin 30s linear infinite;
  filter: drop-shadow(0 8px 16px rgba(28, 26, 23, 0.16));
  pointer-events: none;
}
.hero__stamp-bg {
  fill: var(--bg);
  opacity: 0.94;
}
.hero__stamp-ring {
  font-family: var(--font-mono);
  font-size: 8.2px;
  font-weight: 500;
  letter-spacing: 1.6px;
  fill: currentColor;
}
.hero__stamp-core {
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.08em;
  fill: currentColor;
}
@keyframes stamp-spin {
  to {
    transform: rotate(360deg);
  }
}
.hero__vertical {
  position: absolute;
  right: -34px;
  top: 6px;
  margin: 0;
  writing-mode: vertical-rl;
  font-family: var(--font-serif);
  font-size: 12px;
  letter-spacing: 0.42em;
  color: var(--ink-muted);
  opacity: 0.8;
  white-space: nowrap;
}
.hero__card {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 2;
  width: min(236px, 74%);
}
.glow-card {
  padding: 14px 16px 13px;
  color: var(--ink);
}
.glow-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
}
.glow-card__eyebrow {
  font-family: var(--font-mono);
  font-size: 8px;
  font-weight: 500;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
  white-space: nowrap;
}
.glow-card__spark {
  flex: none;
  color: var(--accent);
}
.glow-card__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 25px;
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.15;
}
.glow-card__title .hand {
  margin-left: 7px;
  font-size: 1.05em;
  font-weight: 400;
  color: var(--accent);
  letter-spacing: 0;
}
.glow-card__sub {
  margin: 5px 0 0;
  font-family: var(--font-mono);
  font-size: 8px;
  letter-spacing: 0.15em;
  color: var(--ink-faint);
}
.glow-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
}
.glow-card__author {
  font-family: var(--font-serif);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
  white-space: nowrap;
}
.glow-card__seal {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--accent);
  color: var(--accent-ink);
  font-family: var(--font-serif);
  font-size: 12.5px;
  font-weight: 600;
  box-shadow: 0 6px 12px -6px color-mix(in srgb, var(--accent) 70%, transparent);
  transform: rotate(-4deg);
}

/* ---------- 今日手记 ---------- */
.hero-note {
  position: relative;
  z-index: 2;
  margin-top: clamp(4px, 1.4vw, 16px);
}
.hero-note__slip {
  position: relative;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px 16px;
  max-width: 780px;
  margin: 0 auto;
  padding: 20px 24px 20px 22px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--accent);
  border-radius: 3px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  transform: rotate(-0.5deg);
}
.hero-note__tape {
  position: absolute;
  top: -11px;
  left: 30px;
  width: 74px;
  height: 20px;
  background: color-mix(in srgb, var(--sakura) 55%, transparent);
  transform: rotate(-2.5deg);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.hero-note__tag {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: var(--accent);
  white-space: nowrap;
}
.hero-note__text {
  flex: 1 1 320px;
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1rem, 0.95rem + 0.3vw, 1.15rem);
  font-weight: 500;
  line-height: 1.7;
  color: var(--ink);
}
.hero-note__sign {
  font-size: 1.05rem;
  color: var(--ink-muted);
  white-space: nowrap;
}

/* ---------- 跑马灯 ---------- */
.marquee {
  overflow: hidden;
  padding: clamp(30px, 5vw, 52px) 0 clamp(22px, 4vw, 40px);
}
.marquee__band {
  width: calc(100% + 44px);
  margin-left: -22px;
  padding: 13px 0;
  overflow: hidden;
  background: linear-gradient(90deg, #1f3830, #24423a 50%, #1c312a);
  color: #f3ecdf;
  transform: rotate(-1.15deg);
  box-shadow: 0 14px 30px -20px rgba(18, 30, 26, 0.7);
}
.marquee__track {
  display: flex;
  width: max-content;
  animation: marquee 30s linear infinite;
}
.marquee__group {
  display: flex;
  align-items: center;
  gap: 28px;
  padding-right: 28px;
}
.marquee__word {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.32em;
  white-space: nowrap;
}
.marquee__word.hand {
  font-size: 21px;
  letter-spacing: 0.02em;
  color: #e6bd82;
  line-height: 1;
  transform: translateY(-1px);
}
.marquee__star {
  font-size: 10px;
  color: #e6bd82;
  opacity: 0.85;
}
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}

/* ---------- 通用区块 ---------- */
.home-sec {
  padding-top: clamp(36px, 6vw, 72px);
  padding-bottom: clamp(30px, 4vw, 48px);
}

/* ---------- 精选文章 ---------- */
.featured-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr);
  gap: clamp(20px, 3vw, 38px);
  align-items: stretch;
}
.feat {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: transform 0.4s var(--ease), box-shadow 0.4s var(--ease), border-color 0.3s;
}
.feat:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--cat) 45%, transparent);
  box-shadow: var(--shadow-md);
}
.feat__media {
  position: relative;
  margin: 0;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--bg-soft);
}
.feat__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.9s var(--ease);
}
.feat:hover .feat__media img {
  transform: scale(1.045);
}
.feat__badge {
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--cat);
  color: #fbf6ec;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
[data-theme='night'] .feat__badge {
  color: #17140f;
}
.feat__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: clamp(18px, 2.4vw, 28px);
}
.feat__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 12px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-muted);
}
.feat__title {
  margin: 14px 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 1.15rem + 1.2vw, 2.05rem);
  font-weight: 600;
  line-height: 1.32;
  letter-spacing: 0.005em;
  color: var(--ink);
  transition: color 0.25s;
}
.feat:hover .feat__title {
  color: var(--cat);
}
.feat__excerpt {
  margin: 12px 0 0;
  font-size: 14px;
  line-height: 1.85;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.feat__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-top: auto;
  padding-top: 20px;
}
.feat__more {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--cat);
}
.feat__more svg {
  transition: transform 0.3s var(--ease);
}
.feat:hover .feat__more svg {
  transform: translateX(4px);
}
.feat__tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
}

.side-list {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0;
}
.side-post {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  flex: 1;
  padding: 18px 4px;
  border-bottom: 1px solid var(--line);
  transition: padding-left 0.3s var(--ease);
}
.side-post:first-child {
  padding-top: 4px;
}
.side-post:last-child {
  border-bottom: 0;
  padding-bottom: 4px;
}
.side-post:hover {
  padding-left: 8px;
}
.side-post__no {
  flex: none;
  margin-top: 3px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: var(--cat);
}
.side-post__main {
  flex: 1;
  min-width: 0;
}
.side-post__meta {
  margin: 0 0 6px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  color: var(--ink-faint);
}
.side-post__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1.12rem, 1rem + 0.4vw, 1.32rem);
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
  transition: color 0.25s;
}
.side-post:hover .side-post__title {
  color: var(--cat);
}
.side-post__excerpt {
  margin: 7px 0 0;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.side-post__arrow {
  flex: none;
  margin-top: 4px;
  color: var(--ink-faint);
  opacity: 0;
  transform: translate(-4px, 4px);
  transition: opacity 0.25s, transform 0.3s var(--ease), color 0.25s;
}
.side-post:hover .side-post__arrow {
  opacity: 1;
  transform: translate(0, 0);
  color: var(--cat);
}

/* ---------- 四个声部 ---------- */
.voices {
  position: relative;
  margin-top: clamp(30px, 5vw, 64px);
  padding: clamp(44px, 6vw, 84px) 0;
  background:
    linear-gradient(var(--line) 1px, transparent 1px) 0 0 / 100% 100% no-repeat,
    var(--bg-soft);
}
.voices::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(color-mix(in srgb, var(--ink) 60%, transparent) 1px, transparent 1.1px);
  background-size: 8px 8px;
  opacity: 0.07;
  -webkit-mask-image: linear-gradient(120deg, #000, transparent 40%);
  mask-image: linear-gradient(120deg, #000, transparent 40%);
  pointer-events: none;
}
.voices .container {
  position: relative;
  z-index: 1;
}
.voices__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(12px, 1.6vw, 20px);
}
.voice {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 340px;
  padding: 24px 22px 22px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-elevated);
  overflow: hidden;
  transition: transform 0.4s var(--ease), box-shadow 0.4s var(--ease), border-color 0.3s;
}
.voice:hover {
  transform: translateY(-5px);
  border-color: color-mix(in srgb, var(--cat) 50%, transparent);
  box-shadow: var(--shadow-md);
}
.voice::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 3px;
  background: var(--cat);
  opacity: 0.85;
}
.voice__glyph {
  position: absolute;
  right: -8px;
  top: 28px;
  font-family: var(--font-serif);
  font-size: 104px;
  font-weight: 700;
  line-height: 1;
  color: color-mix(in srgb, var(--cat) 13%, transparent);
  pointer-events: none;
  user-select: none;
  transition: transform 0.5s var(--ease), color 0.4s;
}
.voice:hover .voice__glyph {
  transform: translate(-4px, 4px) rotate(-3deg);
  color: color-mix(in srgb, var(--cat) 22%, transparent);
}
.voice__staff {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 92px;
  height: 60px;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent 11px,
    color-mix(in srgb, var(--cat) 22%, transparent) 11px,
    color-mix(in srgb, var(--cat) 22%, transparent) 12px
  );
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 35%, #000);
  mask-image: linear-gradient(90deg, transparent, #000 35%, #000);
  pointer-events: none;
}
.voice__top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-family: var(--font-mono);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.voice__numeral {
  font-size: 10px;
  font-weight: 500;
  color: var(--cat);
}
.voice__en {
  font-size: 9px;
  color: var(--ink-faint);
}
.voice__body {
  position: relative;
  z-index: 1;
  flex: 1;
  margin-top: 46px;
}
.voice__label {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.85rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.2;
  color: var(--ink);
}
.voice__headline {
  margin: 8px 0 0;
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--cat);
}
.voice__desc {
  margin: 10px 0 0;
  font-size: 12.8px;
  line-height: 1.82;
  color: var(--ink-muted);
}
.voice__links {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px dashed var(--line-strong);
}
.voice__cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: var(--ink);
  transition: color 0.2s, gap 0.25s var(--ease);
}
.voice__cta:hover {
  color: var(--cat);
  gap: 9px;
}
.voice__extra {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--cat);
  opacity: 0.85;
  transition: opacity 0.2s;
}
.voice__extra:hover {
  opacity: 1;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.voice--photo {
  border-color: rgba(20, 18, 15, 0.25);
  color: #f3ecdf;
  background:
    linear-gradient(180deg, rgba(18, 16, 13, 0.18) 0%, rgba(18, 16, 13, 0.62) 48%, rgba(15, 13, 11, 0.93) 100%),
    url('/photos/kyoto.webp') center / cover no-repeat;
}
.voice--photo::before {
  background: #e6bd82;
}
.voice--photo .voice__numeral {
  color: #e6bd82;
}
.voice--photo .voice__en {
  color: rgba(243, 236, 223, 0.6);
}
.voice--photo .voice__label {
  color: #f6efe1;
}
.voice--photo .voice__headline {
  color: #e6bd82;
}
.voice--photo .voice__desc {
  color: rgba(243, 236, 223, 0.78);
}
.voice--photo .voice__links {
  border-top-color: rgba(243, 236, 223, 0.25);
}
.voice--photo .voice__cta {
  color: #f6efe1;
}
.voice--photo .voice__cta:hover {
  color: #e6bd82;
}
.voice--photo .voice__extra {
  color: #e6bd82;
}
.voice--photo:hover {
  border-color: rgba(243, 236, 223, 0.45);
}

/* ---------- 光影切片 ---------- */
.fragments {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: clamp(10px, 1.6vw, 20px);
  align-items: start;
}
.frag {
  display: block;
  min-width: 0;
}
.frag:nth-child(even) {
  margin-top: 30px;
}
.frag:nth-child(3) {
  margin-top: 12px;
}
.frag__frame {
  position: relative;
  margin: 0;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 6px;
  background: var(--bg-soft);
  box-shadow: var(--shadow-sm);
}
.frag__frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.8s var(--ease), filter 0.4s;
}
.frag:hover .frag__frame img {
  transform: scale(1.06);
}
.frag__no {
  position: absolute;
  top: 9px;
  left: 9px;
  padding: 3px 7px;
  border-radius: 3px;
  background: rgba(16, 14, 12, 0.55);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  color: #f3ecdf;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.1em;
}
.frag__hint {
  position: absolute;
  right: 9px;
  bottom: 9px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border-radius: 999px;
  background: #f6efe1;
  color: #1c1a17;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.08em;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.28s var(--ease), transform 0.28s var(--ease);
}
.frag:hover .frag__hint {
  opacity: 1;
  transform: translateY(0);
}
.frag__title {
  margin: 11px 0 0;
  font-family: var(--font-serif);
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.45;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.25s;
}
.frag:hover .frag__title {
  color: var(--accent);
}
.frag__meta {
  margin: 3px 0 0;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-faint);
}

/* ---------- 写作台 / 琴房 ---------- */
.banners {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(14px, 2vw, 24px);
}
.banner {
  position: relative;
  display: flex;
  min-height: clamp(320px, 34vw, 400px);
  border-radius: 14px;
  overflow: hidden;
  color: #f3ecdf;
  isolation: isolate;
  box-shadow: var(--shadow-md);
}
.banner__bg {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1s var(--ease);
}
.banner:hover .banner__bg {
  transform: scale(1.06);
}
.banner__shade {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, rgba(16, 14, 12, 0.12) 0%, rgba(16, 14, 12, 0.58) 52%, rgba(13, 12, 10, 0.92) 100%);
}
.banner__content {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: clamp(22px, 3vw, 34px);
}
.banner__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.78);
}
.banner__title {
  margin: auto 0 0;
  font-family: var(--font-serif);
  font-size: clamp(1.6rem, 1.3rem + 1.2vw, 2.25rem);
  font-weight: 600;
  line-height: 1.26;
  color: #f6efe1;
}
.banner__title .hand {
  font-size: 1.12em;
  color: #e6bd82;
}
.banner__desc {
  margin: 12px 0 0;
  max-width: 42ch;
  font-size: 13.5px;
  line-height: 1.8;
  color: rgba(243, 236, 223, 0.78);
}
.banner__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 16px;
}
.banner__chips span {
  padding: 4px 10px;
  border: 1px solid rgba(243, 236, 223, 0.28);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: rgba(243, 236, 223, 0.85);
}
.banner__cta {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 20px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.1em;
  color: #e6bd82;
}
.banner__cta svg {
  transition: transform 0.3s var(--ease);
}
.banner:hover .banner__cta svg {
  transform: translateX(5px);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1200px) {
  .hero__vertical {
    display: none;
  }
}
@media (max-width: 1080px) {
  .voices__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .voice {
    min-height: 300px;
  }
}
@media (max-width: 960px) {
  .hero__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 44px;
  }
  .hero__visual {
    width: min(100%, 480px);
    margin: 0 auto;
    padding-bottom: 164px;
  }
  .hero__frame {
    width: 84%;
  }
  .hero__stamp {
    left: 0;
    top: auto;
    bottom: 182px;
  }
  .featured-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .side-post:first-child {
    padding-top: 16px;
  }
  .banners {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 900px) {
  .fragments {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 4px 2px 14px;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
  }
  .frag {
    flex: 0 0 min(54vw, 230px);
    scroll-snap-align: start;
  }
  .frag:nth-child(even),
  .frag:nth-child(3) {
    margin-top: 0;
  }
}
@media (max-width: 600px) {
  .voices__grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .voice {
    min-height: 0;
  }
  .voice__body {
    margin-top: 30px;
  }
  .hero-note__slip {
    padding: 18px 16px;
  }
  .hero__card {
    width: min(222px, 78%);
  }
  .hero__stamp {
    width: 86px;
    bottom: 172px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee__track,
  .hero__stamp {
    animation: none;
  }
}
</style>
