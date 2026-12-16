<script setup lang="ts">
import { ArrowUp, Mail } from 'lucide-vue-next'
import BrandMark from './BrandMark.vue'
import { categories, navItems, site } from '../data/site'

const year = new Date().getFullYear()

function toTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="site-footer">
    <div class="container site-footer__grid">
      <div class="site-footer__brand">
        <BrandMark light />
        <p class="site-footer__tagline">{{ site.tagline }}</p>
        <a class="site-footer__mail" :href="`mailto:${site.email}`">
          <Mail :size="14" :stroke-width="1.7" />
          {{ site.email }}
        </a>
      </div>

      <nav class="site-footer__col" aria-label="漫游">
        <h3 class="site-footer__heading">漫游 <span>Wander</span></h3>
        <router-link v-for="item in navItems" :key="item.to" :to="item.to" class="site-footer__link">
          {{ item.label }}
        </router-link>
        <a :href="`mailto:${site.email}`" class="site-footer__link">写信给我</a>
      </nav>

      <nav class="site-footer__col" aria-label="声部">
        <h3 class="site-footer__heading">声部 <span>Voices</span></h3>
        <router-link
          v-for="cat in categories"
          :key="cat.key"
          :to="`/writing?category=${cat.key}`"
          class="site-footer__link"
          :data-cat="cat.key"
        >
          <i class="site-footer__dot" aria-hidden="true"></i>{{ cat.label }} · {{ cat.en }}
        </router-link>
        <router-link to="/piano" class="site-footer__link">琴房即兴</router-link>
      </nav>

      <nav class="site-footer__col" aria-label="其它">
        <h3 class="site-footer__heading">其它 <span>More</span></h3>
        <router-link to="/gallery" class="site-footer__link">光影切片</router-link>
        <router-link to="/studio" class="site-footer__link">写作台</router-link>
        <router-link to="/about" class="site-footer__link">关于余白</router-link>
        <button type="button" class="site-footer__link site-footer__totop" @click="toTop">
          回到顶部 <ArrowUp :size="13" :stroke-width="1.8" />
        </button>
      </nav>
    </div>

    <div class="site-footer__word" aria-hidden="true">Margin</div>

    <div class="container site-footer__bar">
      <span>© {{ year }} {{ site.name }} {{ site.nameEn }} · EST. {{ site.est }}</span>
      <span class="site-footer__made">Vue 3 · TypeScript · Vite 7 · Shiki 手写而成，纯静态零后端</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  overflow: hidden;
  background: radial-gradient(120% 120% at 12% 0%, #26433a 0%, #1c312a 46%, #152622 100%);
  color: #f3ecdf;
}
.site-footer::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(243, 236, 223, 0.5) 1px, transparent 1.1px);
  background-size: 9px 9px;
  opacity: 0.08;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(200deg, #000 0%, transparent 42%);
  mask-image: linear-gradient(200deg, #000 0%, transparent 42%);
}
.site-footer__grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr));
  gap: 32px clamp(20px, 3vw, 44px);
  padding-top: clamp(48px, 7vw, 84px);
  padding-bottom: clamp(28px, 4vw, 44px);
}
.site-footer__brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  min-width: 0;
}
.site-footer__tagline {
  margin: 0;
  max-width: 24ch;
  font-family: var(--font-serif);
  font-size: 16.5px;
  line-height: 1.75;
  color: rgba(243, 236, 223, 0.78);
}
.site-footer__mail {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 3px;
  border-bottom: 1px solid rgba(243, 236, 223, 0.28);
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.05em;
  color: rgba(243, 236, 223, 0.86);
  transition: color 0.25s var(--ease), border-color 0.25s var(--ease);
}
.site-footer__mail:hover {
  color: #f4c78e;
  border-color: #f4c78e;
}

.site-footer__col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}
.site-footer__heading {
  margin: 2px 0 6px;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.16em;
  color: rgba(243, 236, 223, 0.92);
}
.site-footer__heading span {
  margin-left: 6px;
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 400;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.42);
}
.site-footer__link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: none;
  font-family: var(--font-sans);
  font-size: 13.5px;
  letter-spacing: 0.02em;
  line-height: 1.5;
  color: rgba(243, 236, 223, 0.68);
  text-align: left;
  cursor: pointer;
  transition: color 0.25s var(--ease), transform 0.25s var(--ease);
}
.site-footer__link:hover {
  color: #f6efe1;
  transform: translateX(3px);
}
.site-footer__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--cat);
  flex: none;
}
.site-footer__totop {
  margin-top: 2px;
}

.site-footer__word {
  position: relative;
  margin-top: -6px;
  font-family: var(--font-script);
  font-size: clamp(120px, 24vw, 330px);
  line-height: 0.78;
  text-align: center;
  letter-spacing: 0.01em;
  color: transparent;
  -webkit-text-stroke: 1px rgba(243, 236, 223, 0.17);
  white-space: nowrap;
  user-select: none;
  pointer-events: none;
}
.site-footer__bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 24px;
  padding-top: 18px;
  padding-bottom: 22px;
  border-top: 1px solid rgba(243, 236, 223, 0.12);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.5);
}
.site-footer__made {
  letter-spacing: 0.1em;
}

@media (max-width: 900px) {
  .site-footer__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .site-footer__brand {
    grid-column: 1 / -1;
  }
}
@media (max-width: 600px) {
  .site-footer__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 28px 18px;
  }
  .site-footer__brand {
    grid-column: 1 / -1;
  }
  .site-footer__word {
    margin-top: 6px;
  }
  .site-footer__bar {
    justify-content: flex-start;
  }
}
</style>
