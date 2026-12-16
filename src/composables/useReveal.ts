import type { Directive } from 'vue'

export type RevealValue = number | { delay?: number } | undefined

const observers = new WeakMap<HTMLElement, IntersectionObserver>()

/**
 * v-reveal 指令：元素进入视口时渐显。
 * 用法：v-reveal 或 v-reveal="120"（延迟毫秒）或 v-reveal="{ delay: 120 }"
 */
export const vReveal: Directive<HTMLElement, RevealValue> = {
  mounted(el, binding) {
    el.classList.add('reveal')
    const raw = binding.value
    const delay = Number(typeof raw === 'object' && raw !== null ? raw.delay : raw) || 0
    if (delay > 0) el.style.transitionDelay = `${delay}ms`

    const reduced =
      typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced || typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-in')
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          el.classList.add('is-in')
          io.disconnect()
          observers.delete(el)
          break
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -4% 0px' },
    )
    observers.set(el, io)
    io.observe(el)
  },
  unmounted(el) {
    const io = observers.get(el)
    if (io) {
      io.disconnect()
      observers.delete(el)
    }
  },
}
