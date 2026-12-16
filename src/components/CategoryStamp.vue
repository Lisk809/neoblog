<script setup lang="ts">
import { computed } from 'vue'
import { getCategory } from '../data/site'

const props = defineProps({
  category: { type: String, default: 'code' },
  en: { type: Boolean, default: false },
  size: { type: String, default: 'md' },
})

const cat = computed(() => getCategory(props.category))
</script>

<template>
  <span class="stamp" :class="`stamp--${size}`" :data-cat="cat.key">
    <span class="stamp__numeral">{{ cat.numeral }}</span>
    <span class="stamp__label">{{ cat.label }}</span>
    <span v-if="en" class="stamp__en">{{ cat.en }}</span>
  </span>
</template>

<style scoped>
.stamp {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px 4px 7px;
  border: 1px solid color-mix(in srgb, var(--cat) 60%, transparent);
  border-radius: 5px;
  background: color-mix(in srgb, var(--cat) 7%, transparent);
  color: var(--cat);
  font-family: var(--font-serif);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  line-height: 1.25;
  white-space: nowrap;
  vertical-align: middle;
}
.stamp::after {
  content: '';
  position: absolute;
  inset: 2px;
  border: 1px solid color-mix(in srgb, var(--cat) 24%, transparent);
  border-radius: 3px;
  pointer-events: none;
}
.stamp__numeral {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.04em;
  opacity: 0.85;
}
.stamp__en {
  padding-left: 6px;
  border-left: 1px solid color-mix(in srgb, var(--cat) 34%, transparent);
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 400;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.75;
}
.stamp--sm {
  padding: 2px 7px 2px 5px;
  gap: 4px;
  font-size: 11px;
}
.stamp--lg {
  padding: 6px 13px 6px 10px;
  gap: 8px;
  font-size: 13.5px;
  letter-spacing: 0.18em;
}
</style>
