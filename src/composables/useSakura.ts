import { ref } from 'vue'

const KEY = 'neoblog:sakura'

function readPref(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

const sakuraOn = ref(readPref())

export function setSakura(on: boolean): void {
  sakuraOn.value = Boolean(on)
  try {
    localStorage.setItem(KEY, sakuraOn.value ? '1' : '0')
  } catch {
    /* 隐私模式下忽略 */
  }
}

export function toggleSakura(): void {
  setSakura(!sakuraOn.value)
}

export function useSakura() {
  return { sakuraOn, setSakura, toggleSakura }
}
