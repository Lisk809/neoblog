<script setup lang="ts">
import { CloudRain } from 'lucide-vue-next'
import { useRain } from '../composables/useRain'

defineProps({
  compact: { type: Boolean, default: false },
})

const { playing, toggleRain } = useRain()
</script>

<template>
  <button
    type="button"
    class="rain-toggle"
    :class="{ 'is-on': playing, 'rain-toggle--compact': compact }"
    :aria-pressed="playing"
    :aria-label="playing ? '关闭雨声' : '打开雨声，伴你阅读'"
    :title="playing ? '关闭雨声' : '打开雨声，伴你阅读'"
    @click.stop="toggleRain"
  >
    <CloudRain :size="16" :stroke-width="1.7" />
    <span v-if="!compact" class="rain-toggle__label">{{ playing ? '雨声中' : '雨读' }}</span>
    <span v-if="!compact && playing" class="rain-toggle__bars" aria-hidden="true"><i></i><i></i><i></i></span>
  </button>
</template>

<style scoped>
.rain-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 36px;
  padding: 0 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 12.5px;
  letter-spacing: 0.05em;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.25s var(--ease), border-color 0.25s var(--ease), background-color 0.25s var(--ease);
}
.rain-toggle:hover {
  color: var(--ink);
  border-color: var(--line-strong);
}
.rain-toggle.is-on {
  color: var(--ink);
  border-color: color-mix(in srgb, var(--sky) 62%, transparent);
  background: color-mix(in srgb, var(--sky) 16%, transparent);
}
.rain-toggle--compact {
  width: 38px;
  height: 38px;
  padding: 0;
  border-color: transparent;
}
.rain-toggle--compact:hover {
  background: var(--bg-soft);
  border-color: transparent;
}
.rain-toggle--compact.is-on:hover {
  background: color-mix(in srgb, var(--sky) 22%, transparent);
}
.rain-toggle__bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
  margin-left: 1px;
}
.rain-toggle__bars i {
  display: block;
  width: 2px;
  height: 6px;
  border-radius: 2px;
  background: var(--sky);
  animation: rain-bar 0.9s ease-in-out infinite;
}
.rain-toggle__bars i:nth-child(2) {
  animation-delay: 0.18s;
}
.rain-toggle__bars i:nth-child(3) {
  animation-delay: 0.36s;
}
@keyframes rain-bar {
  0%,
  100% {
    transform: scaleY(0.4);
  }
  50% {
    transform: scaleY(1.25);
  }
}
</style>
