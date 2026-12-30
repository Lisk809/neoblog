import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import HomeView from './views/HomeView.vue'
import { site } from './data/site'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/writing', name: 'writing', component: () => import('./views/WritingView.vue'), meta: { title: '文章' } },
  {
    path: '/writing/:slug',
    name: 'article',
    component: () => import('./views/ArticleView.vue'),
    meta: { title: '文章' },
  },
  { path: '/gallery', name: 'gallery', component: () => import('./views/GalleryView.vue'), meta: { title: '光影' } },
  { path: '/piano', name: 'piano', component: () => import('./views/PianoView.vue'), meta: { title: '琴房' } },
  { path: '/music', name: 'music', component: () => import('./views/MusicView.vue'), meta: { title: '音乐' } },
  { path: '/studio', name: 'studio', component: () => import('./views/StudioView.vue'), meta: { title: '写作台' } },
  { path: '/about', name: 'about', component: () => import('./views/AboutView.vue'), meta: { title: '关于' } },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('./views/NotFoundView.vue'),
    meta: { title: '迷路了' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path === from.path && !to.hash) return false
    if (to.hash) {
      const id = decodeURIComponent(to.hash.slice(1))
      return new Promise((resolve) => {
        const started = Date.now()
        const attempt = () => {
          const el = document.getElementById(id)
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - 76
            resolve({ left: 0, top })
            return
          }
          if (Date.now() - started > 1600) {
            resolve({ left: 0, top: 0 })
            return
          }
          window.setTimeout(attempt, 50)
        }
        attempt()
      })
    }
    return { left: 0, top: 0 }
  },
})

router.afterEach((to) => {
  const title = to.meta.title
  document.title = title ? `${title} · ${site.title}` : `${site.title} · ${site.tagline}`
})

export default router
