<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'
import { useTheme } from '../composables/useTheme'

const { theme, toggleTheme } = useTheme()
</script>

<template>
  <button
    type="button"
    class="icon-btn theme-toggle"
    :aria-label="theme === 'night' ? '切换到纸本主题' : '切换到夜读主题'"
    :title="theme === 'night' ? '切换到纸本主题' : '切换到夜读主题'"
    @click="toggleTheme"
  >
    <Transition name="spin" mode="out-in">
      <Sun v-if="theme === 'night'" key="sun" :size="17" :stroke-width="1.7" />
      <Moon v-else key="moon" :size="17" :stroke-width="1.7" />
    </Transition>
  </button>
</template>

<style scoped>
.theme-toggle {
  overflow: hidden;
}
.spin-enter-active,
.spin-leave-active {
  transition: transform 0.28s var(--ease), opacity 0.28s var(--ease);
}
.spin-enter-from {
  transform: rotate(-70deg) scale(0.6);
  opacity: 0;
}
.spin-leave-to {
  transform: rotate(70deg) scale(0.6);
  opacity: 0;
}
</style>
