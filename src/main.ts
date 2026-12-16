import { createApp } from 'vue'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/600-italic.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/clicker-script/400.css'
import './styles/fonts.css'
import './styles/base.css'
import './styles/markdown.css'
import App from './App.vue'
import router from './router'
import { initTheme } from './composables/useTheme'
import { vReveal } from './composables/useReveal'
import { loadContent } from './lib/content'

initTheme()

const app = createApp(App)
app.use(router)
app.directive('reveal', vReveal)

Promise.all([
  loadContent().catch((err: unknown) => {
    console.warn('[main] 内容加载失败：', err instanceof Error ? err.message : err)
    return []
  }),
  router.isReady(),
]).then(() => {
  app.mount('#app')
})
