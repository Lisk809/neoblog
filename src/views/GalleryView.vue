<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowUpRight, Camera, Image } from 'lucide-vue-next'
import PhotoLightbox from '../components/PhotoLightbox.vue'
import { formatPhotoDate, getPhoto, getPhotoCategoryLabel, photoCategories, photos } from '../data/photos'
import type { Photo, PhotoCategoryKey } from '../data/photos'

type ViewMode = 'masonry' | 'film'

const route = useRoute()
const router = useRouter()

const activeCategory = ref<PhotoCategoryKey>('all')
const viewMode = ref<ViewMode>('masonry')
const lightboxIndex = ref(-1)

const counts = computed<Record<PhotoCategoryKey, number>>(() => {
  const result: Record<PhotoCategoryKey, number> = { all: photos.length, city: 0, wild: 0, still: 0 }
  for (const photo of photos) result[photo.category] += 1
  return result
})

const filtered = computed<Photo[]>(() =>
  activeCategory.value === 'all' ? photos : photos.filter((p) => p.category === activeCategory.value),
)

const activePhoto = computed<Photo | null>(() => filtered.value[lightboxIndex.value] ?? null)

function setPhotoQuery(slug: string | null): void {
  const query: Record<string, string> = {}
  for (const [key, value] of Object.entries(route.query)) {
    if (typeof value === 'string' && key !== 'photo') query[key] = value
  }
  if (slug) query.photo = slug
  router.replace({ path: '/gallery', query })
}

function syncFromQuery(slug: string | null): void {
  if (!slug) {
    lightboxIndex.value = -1
    return
  }
  const target = getPhoto(slug)
  if (!target) {
    lightboxIndex.value = -1
    return
  }
  let idx = filtered.value.findIndex((p) => p.slug === slug)
  if (idx === -1) {
    activeCategory.value = 'all'
    idx = filtered.value.findIndex((p) => p.slug === slug)
  }
  lightboxIndex.value = idx
}

watch(
  () => route.query.photo,
  (value) => {
    const raw = Array.isArray(value) ? value[0] : value
    syncFromQuery(typeof raw === 'string' && raw ? raw : null)
  },
  { immediate: true },
)

function openPhoto(index: number): void {
  const photo = filtered.value[index]
  if (!photo) return
  lightboxIndex.value = index
  setPhotoQuery(photo.slug)
}

function onLightboxIndex(index: number): void {
  const photo = filtered.value[index]
  if (!photo) return
  lightboxIndex.value = index
  setPhotoQuery(photo.slug)
}

function closeLightbox(): void {
  lightboxIndex.value = -1
  setPhotoQuery(null)
}

function selectCategory(key: PhotoCategoryKey): void {
  activeCategory.value = key
}
</script>

<template>
  <div class="page gallery-view">
    <header class="page-head">
      <div class="container page-head__inner">
        <p class="eyebrow page-head__eyebrow">Light · 光影</p>
        <h1 class="page-head__title">快门<span class="hand">之间</span></h1>
        <p class="page-head__desc">
          {{ photos.length }} 帧照片，三卷胶片：街巷、旷野与静物。每一张背后都有一段等待——
          点开任意一帧，看看当时的机身、镜头，和按下快门的那一秒。
        </p>
      </div>
      <span class="page-head__watermark" aria-hidden="true">Light</span>
    </header>

    <div class="gallery-controls">
      <div class="container gallery-controls__inner">
        <div class="gallery-pills" role="group" aria-label="按类别筛选">
          <button
            v-for="c in photoCategories"
            :key="c.key"
            type="button"
            class="filter-pill"
            :class="{ 'is-active': activeCategory === c.key }"
            :aria-pressed="activeCategory === c.key"
            @click="selectCategory(c.key)"
          >
            {{ c.label }} <span class="filter-pill__count">{{ counts[c.key] }}</span>
          </button>
        </div>

        <div class="gallery-mode" role="group" aria-label="切换视图">
          <button
            type="button"
            class="gallery-mode__btn"
            :class="{ 'is-active': viewMode === 'masonry' }"
            :aria-pressed="viewMode === 'masonry'"
            @click="viewMode = 'masonry'"
          >
            <Image :size="14" :stroke-width="1.7" /> 画册
          </button>
          <button
            type="button"
            class="gallery-mode__btn"
            :class="{ 'is-active': viewMode === 'film' }"
            :aria-pressed="viewMode === 'film'"
            @click="viewMode = 'film'"
          >
            <Camera :size="14" :stroke-width="1.7" /> 胶片
          </button>
        </div>
      </div>
    </div>

    <section class="container gallery-body">
      <p class="gallery-count">
        <span class="gallery-count__main">
          {{ getPhotoCategoryLabel(activeCategory) }} · <strong>{{ filtered.length }}</strong> 帧
        </span>
        <span class="gallery-count__hint">点开任意一帧，看镜头背后那一段等待</span>
      </p>

      <Transition name="gallery-fade" mode="out-in">
        <!-- 画册视图 -->
        <div v-if="viewMode === 'masonry'" :key="`masonry-${activeCategory}`" class="masonry">
          <button
            v-for="(p, i) in filtered"
            :key="p.slug"
            type="button"
            class="masonry-card"
            :aria-label="`查看照片：${p.title}`"
            @click="openPhoto(i)"
          >
            <span class="masonry-card__media" :style="{ aspectRatio: `${p.w} / ${p.h}` }">
              <img :src="p.src" :alt="p.title" :width="p.w" :height="p.h" loading="lazy" />
              <span class="masonry-card__no">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="masonry-card__hint">查看 <ArrowUpRight :size="13" :stroke-width="1.8" /></span>
            </span>
            <span class="masonry-card__caption">
              <span class="masonry-card__title">{{ p.title }}</span>
              <span class="masonry-card__meta">{{ p.location }} · {{ formatPhotoDate(p.date) }}</span>
            </span>
          </button>
        </div>

        <!-- 胶片视图 -->
        <div v-else :key="`film-${activeCategory}`" class="film-view">
          <div class="film">
            <div class="film__track">
              <button
                v-for="(p, i) in filtered"
                :key="p.slug"
                type="button"
                class="film-frame"
                :aria-label="`查看照片：${p.title}`"
                @click="openPhoto(i)"
              >
                <span class="film-frame__no">{{ String(i + 1).padStart(2, '0') }} <i>· {{ p.category }}</i></span>
                <span class="film-frame__media">
                  <img :src="p.src" :alt="p.title" :width="p.w" :height="p.h" loading="lazy" />
                </span>
                <span class="film-frame__cap">
                  {{ p.title }}
                  <i>{{ p.location }} · {{ formatPhotoDate(p.date) }}</i>
                </span>
              </button>
            </div>
          </div>
          <p class="film-view__hint">← 左右滑动胶片 · 共 {{ filtered.length }} 格 →</p>
        </div>
      </Transition>
    </section>

    <PhotoLightbox
      v-if="activePhoto"
      :photo="activePhoto"
      :photos="filtered"
      :index="lightboxIndex"
      @close="closeLightbox"
      @update:index="onLightboxIndex"
    />
  </div>
</template>

<style scoped>
.page-head__title .hand {
  margin: 0 0.04em;
  font-size: 1.12em;
  font-weight: 400;
  color: var(--accent);
}

.gallery-controls {
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 86%, transparent);
}
.gallery-controls__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 20px;
  padding-top: 14px;
  padding-bottom: 14px;
}
.gallery-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.gallery-mode {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--bg-elevated);
}
.gallery-mode__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 13px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 12px;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: color 0.2s, background-color 0.25s var(--ease);
}
.gallery-mode__btn:hover {
  color: var(--ink);
}
.gallery-mode__btn.is-active {
  background: var(--ink);
  color: var(--bg-elevated);
}

.gallery-body {
  padding-top: 22px;
  padding-bottom: clamp(48px, 7vw, 96px);
}
.gallery-count {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin: 0 0 20px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.gallery-count strong {
  font-weight: 500;
  color: var(--accent);
}
.gallery-count__hint {
  letter-spacing: 0.06em;
  text-transform: none;
  font-size: 10.5px;
}

/* ---------- 画册 ---------- */
.masonry {
  columns: 3;
  column-gap: clamp(12px, 1.8vw, 22px);
}
.masonry-card {
  display: block;
  width: 100%;
  margin: 0 0 clamp(16px, 2.4vw, 28px);
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  break-inside: avoid;
  cursor: zoom-in;
}
.masonry-card__media {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  border-radius: 6px;
  background: var(--bg-soft);
  box-shadow: var(--shadow-sm);
}
.masonry-card__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.9s var(--ease), filter 0.4s;
}
.masonry-card:hover .masonry-card__media img {
  transform: scale(1.045);
}
.masonry-card__no {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(16, 14, 12, 0.52);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  color: #f3ecdf;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.1em;
}
.masonry-card__hint {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 999px;
  background: #f6efe1;
  color: #1c1a17;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.28s var(--ease), transform 0.28s var(--ease);
}
.masonry-card:hover .masonry-card__hint {
  opacity: 1;
  transform: translateY(0);
}
.masonry-card__caption {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 2px 0;
}
.masonry-card__title {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.45;
  color: var(--ink);
  transition: color 0.25s;
}
.masonry-card:hover .masonry-card__title {
  color: var(--accent);
}
.masonry-card__meta {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-faint);
}

/* ---------- 胶片 ---------- */
.film-view {
  padding: 4px 0 0;
}
.film {
  position: relative;
  padding: 36px 0;
  border-radius: 10px;
  background: #14120f;
  box-shadow: var(--shadow-md);
  overflow: hidden;
}
.film::before,
.film::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 16px;
  background-image: radial-gradient(circle, rgba(243, 236, 223, 0.6) 2.8px, transparent 3.2px);
  background-size: 22px 16px;
  background-position: 10px center;
  background-repeat: repeat-x;
  pointer-events: none;
}
.film::before {
  top: 9px;
}
.film::after {
  bottom: 9px;
}
.film__track {
  display: flex;
  align-items: flex-end;
  gap: 26px;
  overflow-x: auto;
  padding: 6px 30px 14px;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
  scrollbar-color: rgba(243, 236, 223, 0.28) transparent;
}
.film__track::-webkit-scrollbar {
  height: 6px;
}
.film-frame {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #f3ecdf;
  font: inherit;
  text-align: left;
  scroll-snap-align: center;
  cursor: zoom-in;
  transition: transform 0.35s var(--ease);
}
.film-frame:hover {
  transform: translateY(-5px);
}
.film-frame__no {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.16em;
  color: #d9b171;
  font-variant-numeric: tabular-nums;
}
.film-frame__no i {
  font-style: normal;
  font-weight: 400;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.42);
}
.film-frame__media {
  display: block;
  line-height: 0;
  border-radius: 3px;
  overflow: hidden;
  box-shadow: 0 14px 28px -16px rgba(0, 0, 0, 0.9);
  outline: 1px solid rgba(243, 236, 223, 0.1);
  outline-offset: 0;
  transition: outline-color 0.25s;
}
.film-frame:hover .film-frame__media {
  outline-color: rgba(217, 177, 113, 0.65);
}
.film-frame__media img {
  display: block;
  height: clamp(160px, 22vw, 220px);
  width: auto;
  max-width: none;
}
.film-frame__cap {
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-width: 260px;
  font-family: var(--font-serif);
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.4;
  color: rgba(243, 236, 223, 0.92);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.film-frame__cap i {
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 400;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(243, 236, 223, 0.44);
}
.film-view__hint {
  margin: 14px 0 0;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--ink-faint);
}

.gallery-fade-enter-active,
.gallery-fade-leave-active {
  transition: opacity 0.25s var(--ease), transform 0.25s var(--ease);
}
.gallery-fade-enter-from,
.gallery-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 900px) {
  .masonry {
    columns: 2;
  }
}
@media (max-width: 560px) {
  .masonry {
    columns: 1;
  }
  .masonry-card {
    margin-bottom: 22px;
  }
  .film__track {
    gap: 18px;
    padding-left: 22px;
    padding-right: 22px;
  }
  .film-frame__media img {
    height: 170px;
  }
}
</style>
