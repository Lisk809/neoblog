<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { copyText } from '../lib/utils'
import { mountStaffScores, stopStaffPlayback } from '../lib/staff'

const props = defineProps<{
  html: string
  category?: string
}>()

const bodyRef = ref<HTMLElement | null>(null)
const router = useRouter()

function renderStaffBlocks(): void {
  if (bodyRef.value) void mountStaffScores(bodyRef.value)
}

watch(
  () => props.html,
  () => {
    void nextTick(renderStaffBlocks)
  },
  { flush: 'post' },
)

onMounted(renderStaffBlocks)
onBeforeUnmount(stopStaffPlayback)

async function onClick(event: MouseEvent): Promise<void> {
  if (event.button !== 0) return
  const target = event.target instanceof Element ? event.target : null
  if (!target) return

  const copyBtn = target.closest<HTMLButtonElement>('.code-copy')
  if (copyBtn) {
    const block = copyBtn.closest('.code-block')
    const code = block?.querySelector('.code-body')?.textContent || ''
    if (!code) return
    const ok = await copyText(code)
    if (!ok) return
    const label = copyBtn.textContent
    copyBtn.textContent = '已复制'
    copyBtn.classList.add('is-copied')
    window.setTimeout(() => {
      copyBtn.textContent = label || '复制'
      copyBtn.classList.remove('is-copied')
    }, 1600)
    return
  }

  const link = target.closest<HTMLAnchorElement>('a[href]')
  if (!link) return
  if (link.target === '_blank' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const href = link.getAttribute('href') || ''

  if (href.startsWith('/') && !href.startsWith('//')) {
    event.preventDefault()
    router.push(href)
    return
  }

  if (href.startsWith('#')) {
    const el = document.getElementById(decodeURIComponent(href.slice(1)))
    if (!el) return
    event.preventDefault()
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${href}`)
  }
}
</script>

<template>
  <div ref="bodyRef" class="article-body" :data-cat="category" v-html="html" @click="onClick"></div>
</template>
