import { ref } from 'vue'

export type ThemeName = 'light' | 'night'

const KEY = 'neoblog:theme'
const theme = ref<ThemeName>('light')
let inited = false

function readTheme(): ThemeName | null {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'night' || value === 'light' ? value : null
  } catch {
    return null
  }
}

function writeTheme(value: ThemeName): void {
  try {
    localStorage.setItem(KEY, value)
  } catch {
    /* 隐私模式下忽略 */
  }
}

function apply(value: ThemeName): void {
  theme.value = value
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = value
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', value === 'night' ? '#131210' : '#f3efe6')
  }
}

export function initTheme() {
  if (inited) return theme
  inited = true
  apply(readTheme() || 'light')
  return theme
}

export function useTheme() {
  if (!inited) initTheme()

  const setTheme = (value: string): void => {
    if (value !== 'light' && value !== 'night') return
    apply(value)
    writeTheme(value)
  }

  const toggleTheme = (): void => setTheme(theme.value === 'night' ? 'light' : 'night')

  return { theme, setTheme, toggleTheme }
}
