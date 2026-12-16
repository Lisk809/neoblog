let lockCount = 0

function applyLock(): void {
  if (typeof document === 'undefined') return
  const locked = lockCount > 0
  document.documentElement.classList.toggle('scroll-locked', locked)
  document.body.classList.toggle('scroll-locked', locked)
}

/**
 * 引用计数的滚动锁：多个弹层同时打开也不会互相解锁。
 * 返回一个释放函数（幂等）。
 */
export function lockScroll(): () => void {
  lockCount += 1
  applyLock()
  let released = false
  return () => {
    if (released) return
    released = true
    lockCount = Math.max(0, lockCount - 1)
    applyLock()
  }
}

export function useScrollLock() {
  return { lockScroll }
}
