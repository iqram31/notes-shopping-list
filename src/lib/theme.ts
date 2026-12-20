import { useSyncExternalStore } from 'react'

export const COLORS = [
  { id: 'mint', label: 'Mint' },
  { id: 'langit', label: 'Biru langit' },
  { id: 'lavender', label: 'Lavender' },
  { id: 'pink', label: 'Pink' },
  { id: 'peach', label: 'Peach' },
  { id: 'lemon', label: 'Lemon' },
] as const
export const MODES = [
  { id: 'system', label: 'Otomatis' },
  { id: 'light', label: 'Terang' },
  { id: 'dark', label: 'Gelap' },
] as const

export interface Theme {
  mode: (typeof MODES)[number]['id']
  color: (typeof COLORS)[number]['id']
  /** Hasil akhir setelah mode otomatis dihitung */
  dark: boolean
}

// Kunci ini juga dibaca skrip kecil di index.html, supaya warnanya pas sejak awal dimuat.
const KEY = 'catatan-belanja:theme'
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

function resolve(saved: Partial<Theme>): Theme {
  const mode = MODES.find((m) => m.id === saved.mode)?.id ?? 'system'
  const color = COLORS.find((c) => c.id === saved.color)?.id ?? 'mint'
  return { mode, color, dark: mode === 'dark' || (mode === 'system' && systemDark.matches) }
}
function read(): Theme {
  try { return resolve(JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}) } catch { return resolve({}) }
}
function apply(next: Theme) {
  theme = next
  const root = document.documentElement
  root.dataset.theme = next.dark ? 'dark' : 'light'
  root.dataset.color = next.color
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor)
  listeners.forEach((l) => l())
}

let theme = read()
apply(theme)
systemDark.addEventListener('change', () => apply(resolve(theme)))
window.addEventListener('storage', (e) => { if (e.key === KEY) apply(read()) })

export function setTheme(patch: Partial<Pick<Theme, 'mode' | 'color'>>) {
  const next = resolve({ ...theme, ...patch })
  try { localStorage.setItem(KEY, JSON.stringify({ mode: next.mode, color: next.color })) } catch { /* berlaku sampai halaman ditutup */ }
  apply(next)
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export const useTheme = () => useSyncExternalStore(subscribe, () => theme)
