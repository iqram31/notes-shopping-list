import { useSyncExternalStore } from 'react'

let message = ''
let timer: ReturnType<typeof setTimeout>
const listeners = new Set<() => void>()

function set(text: string) {
  message = text
  listeners.forEach((l) => l())
}

export function toast(text: string) {
  clearTimeout(timer)
  set(text)
  timer = setTimeout(() => set(''), 4000)
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export const useToast = () => useSyncExternalStore(subscribe, () => message)
