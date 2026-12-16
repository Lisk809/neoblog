<script setup lang="ts">
defineProps({
  light: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <span class="brand" :class="{ 'brand--light': light, 'brand--compact': compact }">
    <span class="brand__seal" aria-hidden="true">余</span>
    <span v-if="!compact" class="brand__text">
      <span class="brand__name">余白<span class="brand__dot">.</span></span>
      <span class="brand__sub">CODE · VERSE · LIGHT · MUSIC</span>
    </span>
  </span>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  line-height: 1;
}
.brand__seal {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 8px;
  background: var(--accent);
  color: #fbf6ec;
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 700;
  box-shadow: inset 0 0 0 1px rgba(255, 250, 240, 0.28),
    0 6px 14px -8px rgba(207, 74, 47, 0.65);
  transition: transform 0.5s var(--ease);
}
.brand:hover .brand__seal {
  transform: rotate(-6deg) scale(1.04);
}
.brand__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.brand__name {
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--ink);
}
.brand__dot {
  color: var(--accent);
}
.brand__sub {
  font-family: var(--font-mono);
  font-size: 7.5px;
  letter-spacing: 0.17em;
  color: var(--ink-muted);
  white-space: nowrap;
}
.brand--light .brand__name {
  color: var(--cream);
}
.brand--light .brand__sub {
  color: rgba(243, 236, 223, 0.55);
}
.brand--light .brand__seal {
  box-shadow: inset 0 0 0 1px rgba(255, 250, 240, 0.3);
}

@media (max-width: 400px) {
  .brand__sub {
    display: none;
  }
  .brand__text {
    gap: 0;
  }
  .brand__seal {
    width: 30px;
    height: 30px;
    font-size: 18px;
  }
  .brand__name {
    font-size: 18px;
  }
}
</style>
