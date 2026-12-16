<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, Search, X } from 'lucide-vue-next'
import BrandMark from './BrandMark.vue'
import RainToggle from './RainToggle.vue'
import ThemeToggle from './ThemeToggle.vue'
import { navItems, site } from '../data/site'
import { openPalette } from '../composables/usePalette'
import { lockScroll } from '../composables/useScrollLock'

const route = useRoute()
const scrolled = ref(false)
const menuOpen = ref(false)
let unlock: (() => void) | null = null

function onScroll(): void {
  scrolled.value = window.scrollY > 8
}

function openMenu(): void {
  menuOpen.value = true
  if (!unlock) unlock = lockScroll()
}

function closeMenu(): void {
  menuOpen.value = false
  if (unlock) {
    unlock()
    unlock = null
  }
}

function toggleMenu(): void {
  if (menuOpen.value) closeMenu()
  else openMenu()
}

function isActive(to: string): boolean {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeMenu()
}

watch(
  () => route.fullPath,
  () => closeMenu(),
)

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  if (unlock) {
    unlock()
    unlock = null
  }
})
</script>

<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled }">
    <div class="container site-header__inner">
      <router-link to="/" class="site-header__brand" aria-label="余白 MARGIN 首页">
        <BrandMark />
      </router-link>

      <nav class="site-nav" aria-label="主导航">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="site-nav__link"
          :class="{ 'is-active': isActive(item.to) }"
        >
          <span class="site-nav__label">{{ item.label }}</span>
          <span class="site-nav__en">{{ item.en }}</span>
        </router-link>
      </nav>

      <div class="site-header__tools">
        <button type="button" class="search-pill" aria-label="打开搜索与命令面板" @click="openPalette">
          <Search :size="15" :stroke-width="1.7" />
          <span class="search-pill__text">搜索</span>
          <kbd>⌘K</kbd>
        </button>
        <RainToggle compact />
        <ThemeToggle />
        <button
          type="button"
          class="icon-btn menu-btn"
          :aria-expanded="menuOpen"
          :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
          @click="toggleMenu"
        >
          <X v-if="menuOpen" :size="20" :stroke-width="1.6" />
          <Menu v-else :size="20" :stroke-width="1.6" />
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="menu">
      <div v-if="menuOpen" class="mobile-menu" role="dialog" aria-modal="true" aria-label="站内导航">
        <div class="mobile-menu__inner container">
          <p class="eyebrow mobile-menu__eyebrow">Menu · 目录</p>
          <nav class="mobile-menu__nav" aria-label="移动端导航">
            <router-link
              v-for="(item, i) in navItems"
              :key="item.to"
              :to="item.to"
              class="mobile-menu__link"
              :class="{ 'is-active': isActive(item.to) }"
              @click="closeMenu"
            >
              <span class="mobile-menu__index">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="mobile-menu__label">{{ item.label }}</span>
              <span class="mobile-menu__en">{{ item.en }}</span>
            </router-link>
          </nav>
          <div class="mobile-menu__foot">
            <span class="hand mobile-menu__script" aria-hidden="true">Margin</span>
            <a :href="`mailto:${site.email}`" class="mobile-menu__mail">{{ site.email }}</a>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.site-header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 100;
  height: var(--header-h);
  border-bottom: 1px solid transparent;
  transition: background-color 0.35s var(--ease), border-color 0.35s var(--ease), backdrop-filter 0.35s var(--ease);
}
.site-header.is-scrolled {
  background: color-mix(in srgb, var(--bg) 86%, transparent);
  -webkit-backdrop-filter: blur(14px) saturate(1.15);
  backdrop-filter: blur(14px) saturate(1.15);
  border-bottom-color: var(--line);
}
.site-header__inner {
  display: flex;
  align-items: center;
  gap: 18px;
  height: var(--header-h);
}
.site-header__brand {
  flex: none;
  display: inline-flex;
  align-items: center;
}

.site-nav {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}
.site-nav__link {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 12px;
  color: var(--ink-muted);
  transition: color 0.25s var(--ease);
}
.site-nav__label {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.2;
  white-space: nowrap;
}
.site-nav__en {
  font-family: var(--font-mono);
  font-size: 8px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  opacity: 0.72;
  line-height: 1.2;
  transition: color 0.25s var(--ease), opacity 0.25s var(--ease);
}
.site-nav__link::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2px;
  width: 14px;
  height: 2px;
  border-radius: 2px;
  background: var(--accent);
  transform: translateX(-50%) scaleX(0);
  transition: transform 0.3s var(--ease);
}
.site-nav__link:hover {
  color: var(--ink);
}
.site-nav__link.is-active {
  color: var(--ink);
}
.site-nav__link.is-active .site-nav__en {
  color: var(--accent);
  opacity: 1;
}
.site-nav__link.is-active::after {
  transform: translateX(-50%) scaleX(1);
}

.site-header__tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: none;
}
.site-header__tools :deep(.theme-toggle) {
  margin-right: 2px;
}
.search-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 8px 0 12px;
  margin-right: 4px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 12.5px;
  letter-spacing: 0.04em;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.25s var(--ease), border-color 0.25s var(--ease), background-color 0.25s var(--ease);
}
.search-pill:hover {
  color: var(--ink);
  border-color: var(--line-strong);
  background: color-mix(in srgb, var(--bg-soft) 60%, transparent);
}
.search-pill kbd {
  padding: 3px 5px;
  font-size: 9px;
}
.menu-btn {
  display: none;
}

/* 移动端全屏菜单 */
.mobile-menu {
  position: fixed;
  inset: 0;
  z-index: 90;
  padding-top: calc(var(--header-h) + 18px);
  overflow-y: auto;
  background: var(--bg);
  color: var(--ink);
}
.mobile-menu::before {
  content: '';
  position: absolute;
  right: -40px;
  top: 40px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background-image: radial-gradient(var(--ink) 1.1px, transparent 1.2px);
  background-size: 7px 7px;
  opacity: 0.12;
  pointer-events: none;
}
.mobile-menu__inner {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: calc(100% - 20px);
  padding-bottom: 28px;
}
.mobile-menu__eyebrow {
  margin: 6px 0 18px;
}
.mobile-menu__nav {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--line);
}
.mobile-menu__link {
  display: flex;
  align-items: baseline;
  gap: 14px;
  padding: 15px 4px;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  transition: padding-left 0.3s var(--ease), color 0.25s var(--ease);
}
.mobile-menu__link:hover,
.mobile-menu__link.is-active {
  padding-left: 12px;
}
.mobile-menu__link.is-active .mobile-menu__label {
  color: var(--accent);
}
.mobile-menu__index {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
  width: 20px;
  flex: none;
}
.mobile-menu__label {
  font-family: var(--font-serif);
  font-size: clamp(1.6rem, 1.2rem + 2.2vw, 2.1rem);
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.25;
  transition: color 0.25s var(--ease);
}
.mobile-menu__en {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-muted);
}
.mobile-menu__link.is-active .mobile-menu__en {
  color: var(--accent);
}
.mobile-menu__foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-top: auto;
  padding-top: 30px;
}
.mobile-menu__script {
  font-size: 42px;
  line-height: 1;
  color: var(--ink);
  opacity: 0.22;
  transform: rotate(-4deg);
}
.mobile-menu__mail {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--ink-muted);
  border-bottom: 1px solid var(--line-strong);
  padding-bottom: 2px;
}
.mobile-menu__mail:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.28s var(--ease), transform 0.28s var(--ease);
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

@media (max-width: 960px) {
  .site-nav {
    display: none;
  }
  .site-header__tools {
    margin-left: auto;
  }
  .menu-btn {
    display: inline-flex;
  }
}

@media (max-width: 600px) {
  .search-pill {
    width: 38px;
    height: 38px;
    padding: 0;
    justify-content: center;
    border-color: transparent;
    border-radius: 999px;
  }
  .search-pill:hover {
    border-color: transparent;
  }
  .search-pill__text,
  .search-pill kbd {
    display: none;
  }
  .site-header__tools {
    gap: 0;
  }
}
</style>
