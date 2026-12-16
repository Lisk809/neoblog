<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { Photo } from '../data/photos'
import { formatPhotoDate, getPhotoCategoryLabel } from '../data/photos'
import { lockScroll } from '../composables/useScrollLock'

const props = defineProps<{
  photo: Photo
  photos: Photo[]
  index: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update:index', value: number): void
}>()

const pad = (n: number): string => String(n).padStart(2, '0')

let unlock: (() => void) | null = null
let touchStartX = 0
let touchStartY = 0

const categoryLabel = computed(() => getPhotoCategoryLabel(props.photo.category))

function go(delta: number): void {
  const total = props.photos.length
  if (total < 2) return
  emit('update:index', (props.index + delta + total) % total)
}

function preload(): void {
  const total = props.photos.length
  if (!total) return
  for (const delta of [-1, 1]) {
    const neighbor = props.photos[(props.index + delta + total) % total]
    if (neighbor) {
      const img = new Image()
      img.src = neighbor.src
    }
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    go(-1)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    go(1)
  }
}

function onTouchStart(event: TouchEvent): void {
  const touch = event.changedTouches[0]
  if (!touch) return
  touchStartX = touch.clientX
  touchStartY = touch.clientY
}

function onTouchEnd(event: TouchEvent): void {
  const touch = event.changedTouches[0]
  if (!touch) return
  const dx = touch.clientX - touchStartX
  const dy = touch.clientY - touchStartY
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1)
}

watch(() => props.index, preload)

onMounted(() => {
  unlock = lockScroll()
  window.addEventListener('keydown', onKeydown)
  preload()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (unlock) {
    unlock()
    unlock = null
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="lightbox" appear>
      <div class="lightbox" role="dialog" aria-modal="true" :aria-label="`${photo.title} · 照片查看`">
        <header class="lightbox__top">
          <div class="lightbox__count" aria-hidden="true">
            <span class="lightbox__cur">{{ pad(index + 1) }}</span>
            <span class="lightbox__sep">/</span>
            <span>{{ pad(photos.length) }}</span>
          </div>
          <div class="lightbox__heading">
            <p class="lightbox__title">{{ photo.title }}</p>
            <p class="lightbox__sub">{{ categoryLabel }} · {{ photo.location }} · {{ formatPhotoDate(photo.date) }}</p>
          </div>
          <button type="button" class="lightbox__close" aria-label="关闭" @click="emit('close')">
            <X :size="20" :stroke-width="1.6" />
          </button>
        </header>

        <div class="lightbox__stage" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
          <button type="button" class="lightbox__nav" aria-label="上一张" @click="go(-1)">
            <ChevronLeft :size="26" :stroke-width="1.4" />
          </button>
          <figure :key="photo.slug" class="lightbox__figure">
            <img :src="photo.src" :alt="photo.title" :width="photo.w" :height="photo.h" />
          </figure>
          <button type="button" class="lightbox__nav" aria-label="下一张" @click="go(1)">
            <ChevronRight :size="26" :stroke-width="1.4" />
          </button>
        </div>

        <footer class="lightbox__bottom">
          <div class="lightbox__meta" :key="photo.slug">
            <p class="lightbox__caption">{{ photo.caption }}</p>
            <dl class="lightbox__exif">
              <div>
                <dt>机身</dt>
                <dd>{{ photo.camera }}</dd>
              </div>
              <div>
                <dt>镜头</dt>
                <dd>{{ photo.lens }}</dd>
              </div>
              <div>
                <dt>参数</dt>
                <dd>{{ photo.settings }}</dd>
              </div>
            </dl>
          </div>
          <div class="lightbox__thumbs" role="tablist" aria-label="全部照片">
            <button
              v-for="(p, i) in photos"
              :key="p.slug"
              type="button"
              role="tab"
              class="lightbox__thumb"
              :class="{ 'is-active': i === index }"
              :aria-label="`查看第 ${i + 1} 张：${p.title}`"
              :aria-selected="i === index"
              @click="emit('update:index', i)"
            >
              <img :src="p.src" :alt="p.title" loading="lazy" />
            </button>
          </div>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 260;
  display: flex;
  flex-direction: column;
  height: 100dvh;
  background: #0e0d0b;
  color: #ece5d7;
}
.lightbox__top {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 14px clamp(16px, 3vw, 32px);
  flex: none;
}
.lightbox__count {
  display: flex;
  align-items: baseline;
  gap: 5px;
  flex: none;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: rgba(236, 229, 215, 0.55);
  font-variant-numeric: tabular-nums;
}
.lightbox__cur {
  font-size: 16px;
  color: #ffc799;
}
.lightbox__sep {
  opacity: 0.4;
}
.lightbox__heading {
  flex: 1;
  min-width: 0;
}
.lightbox__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1rem, 0.92rem + 0.4vw, 1.15rem);
  font-weight: 600;
  letter-spacing: 0.03em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lightbox__sub {
  margin: 3px 0 0;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(236, 229, 215, 0.5);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lightbox__close {
  flex: none;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid rgba(236, 229, 215, 0.16);
  border-radius: 50%;
  background: transparent;
  color: #ece5d7;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
}
.lightbox__close:hover {
  background: rgba(236, 229, 215, 0.12);
  border-color: rgba(236, 229, 215, 0.4);
}

.lightbox__stage {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(6px, 1.4vw, 16px);
  padding: 4px clamp(8px, 2vw, 24px);
}
.lightbox__figure {
  margin: 0;
  min-width: 0;
  max-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: lb-figure 0.45s var(--ease);
}
.lightbox__figure img {
  display: block;
  max-width: 100%;
  max-height: calc(100dvh - 264px);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 30px 80px -30px rgba(0, 0, 0, 0.95);
}
@keyframes lb-figure {
  from {
    opacity: 0;
    transform: scale(0.985);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.lightbox__nav {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid rgba(236, 229, 215, 0.14);
  border-radius: 50%;
  background: rgba(24, 22, 18, 0.7);
  color: #ece5d7;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, transform 0.2s;
}
.lightbox__nav:hover {
  background: rgba(236, 229, 215, 0.14);
  border-color: rgba(236, 229, 215, 0.4);
}
.lightbox__nav:active {
  transform: scale(0.94);
}

.lightbox__bottom {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 12px clamp(16px, 3vw, 32px) max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid rgba(236, 229, 215, 0.1);
  background: rgba(0, 0, 0, 0.25);
}
.lightbox__meta {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px 26px;
  animation: lb-meta 0.35s var(--ease);
}
@keyframes lb-meta {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.lightbox__caption {
  flex: 1 1 320px;
  margin: 0;
  max-width: 64ch;
  font-family: var(--font-serif);
  font-size: 14.5px;
  line-height: 1.7;
  color: rgba(236, 229, 215, 0.86);
}
.lightbox__exif {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.08em;
  line-height: 1.6;
}
.lightbox__exif div {
  display: flex;
  gap: 6px;
  white-space: nowrap;
}
.lightbox__exif dt {
  color: rgba(236, 229, 215, 0.38);
}
.lightbox__exif dd {
  margin: 0;
  color: rgba(236, 229, 215, 0.72);
}
.lightbox__thumbs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 2px 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(236, 229, 215, 0.25) transparent;
}
.lightbox__thumb {
  flex: none;
  width: 62px;
  height: 42px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 6px;
  overflow: hidden;
  background: #1c1a17;
  opacity: 0.48;
  cursor: pointer;
  transition: opacity 0.2s, border-color 0.2s, transform 0.2s var(--ease);
}
.lightbox__thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.lightbox__thumb:hover {
  opacity: 0.85;
}
.lightbox__thumb.is-active {
  opacity: 1;
  border-color: #ffc799;
  transform: translateY(-2px);
}

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.28s var(--ease);
}
.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .lightbox__nav {
    width: 38px;
    height: 38px;
  }
  .lightbox__figure img {
    max-height: calc(100dvh - 286px);
  }
  .lightbox__exif div {
    white-space: normal;
  }
}
</style>
