import { ref } from 'vue'
import { readStore, writeStore } from '../lib/utils'

const KEY = 'neoblog:bookmarks'
const stored = readStore<unknown>(KEY, [])
const bookmarks = ref<string[]>(Array.isArray(stored) ? stored.map(String) : [])

function persist(): void {
  writeStore(KEY, bookmarks.value)
}

export function useBookmarks() {
  const isBookmarked = (slug: string): boolean => bookmarks.value.includes(slug)

  const toggleBookmark = (slug: string): boolean => {
    if (!slug) return false
    if (bookmarks.value.includes(slug)) {
      bookmarks.value = bookmarks.value.filter((s) => s !== slug)
    } else {
      bookmarks.value = [slug, ...bookmarks.value]
    }
    persist()
    return bookmarks.value.includes(slug)
  }

  const clearBookmarks = (): void => {
    bookmarks.value = []
    persist()
  }

  return { bookmarks, isBookmarked, toggleBookmark, clearBookmarks }
}
