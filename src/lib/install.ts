import { useSyncExternalStore } from 'react'

interface InstallPromptEvent extends Event { prompt(): Promise<unknown> }

// Didaftarkan saat modul dimuat, karena event-nya bisa muncul sebelum halaman Data dibuka.
let promptEvent: InstallPromptEvent | null = null
let installed =
  window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const isIOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

export const platform = isIOS ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'desktop'

export type InstallState = 'installed' | 'ready' | 'manual'
const current = (): InstallState => (installed ? 'installed' : promptEvent ? 'ready' : 'manual')

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  promptEvent = e as InstallPromptEvent
  notify()
})
window.addEventListener('appinstalled', () => {
  installed = true
  promptEvent = null
  notify()
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export const useInstallState = () => useSyncExternalStore(subscribe, current)

export async function install() {
  const e = promptEvent
  promptEvent = null
  await e?.prompt()
  notify()
}
