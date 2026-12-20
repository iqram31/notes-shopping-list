import { useSyncExternalStore } from 'react'

// Hash routing: GitHub Pages tidak punya rewrite, jadi refresh di alamat mana pun tetap aman.
const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash)

export function parseHash(hash: string): { page: string; arg?: string } {
  const [page = 'catatan', raw] = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  try {
    return { page, arg: raw && decodeURIComponent(raw) }
  } catch {
    return { page, arg: raw }
  }
}

export const href = (page: string, arg?: string) => `#/${page}${arg ? `/${encodeURIComponent(arg)}` : ''}`
export const replaceWith = (page: string, arg?: string) => window.location.replace(href(page, arg))
