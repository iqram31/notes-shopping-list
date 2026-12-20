import { useSyncExternalStore } from 'react'
import { makeBackup, sanitizeNotes, type Note } from './core'
import { today } from './format'
import { isSample, makeSample } from './sample'
import { toast } from './toast'

// Prefix wajib: semua project di username.github.io berbagi localStorage yang sama.
const KEY = 'catatan-belanja:data'
const DRAFT = 'catatan-belanja:draft:'

export interface State {
  notes: Note[]
  /** Jumlah perubahan sejak ekspor terakhir */
  changes: number
  lastBackup: number | null
}

const listeners = new Set<() => void>()
let state = load()

function load(): State {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      return { notes: sanitizeNotes(d.notes), changes: Number(d.changes) || 0, lastBackup: Number(d.lastBackup) || null }
    }
  } catch {
    // Data gagal dibaca: simpan salinannya supaya tidak tertimpa.
    try { if (raw) localStorage.setItem(`${KEY}:rusak`, raw) } catch { /* penyimpanan diblokir */ }
  }
  return { notes: [], changes: 0, lastBackup: null }
}

function commit(next: Partial<State>): boolean {
  const merged = { ...state, ...next }
  try {
    localStorage.setItem(KEY, JSON.stringify(merged))
  } catch {
    toast('Gagal menyimpan. Penyimpanan browser penuh atau diblokir.')
    return false
  }
  state = merged
  listeners.forEach((l) => l())
  return true
}

// Perubahan dari tab lain
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = load()
  listeners.forEach((l) => l())
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export const useStore = () => useSyncExternalStore(subscribe, () => state)

export function setNotes(update: (notes: Note[]) => Note[]): boolean {
  const ok = commit({ notes: update(state.notes), changes: state.changes + 1 })
  // Minta browser tidak menghapus data otomatis saat memori menipis.
  if (ok) navigator.storage?.persist?.().catch(() => {})
  return ok
}

export const saveNote = (note: Note) =>
  setNotes((notes) => (notes.some((n) => n.id === note.id) ? notes.map((n) => (n.id === note.id ? note : n)) : [...notes, note]))

// Data contoh tidak dihitung sebagai perubahan yang perlu dicadangkan.
export function loadSample() {
  if (commit({ notes: [...state.notes.filter((n) => !isSample(n)), ...makeSample(today())] })) toast('Data contoh dimuat.')
}
export function removeSample() {
  if (commit({ notes: state.notes.filter((n) => !isSample(n)) })) toast('Data contoh dihapus.')
}

export function exportBackup() {
  const now = new Date()
  const blob = new Blob([JSON.stringify(makeBackup(state.notes, now.toISOString()), null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  const time = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`
  a.download = `catatan-belanja-${today()}-${time}.json`
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
  commit({ changes: 0, lastBackup: now.getTime() })
  toast('File cadangan dibuat. Cek folder unduhan.')
}

const WEEK = 7 * 864e5
export const backupDue = (s: State) =>
  s.notes.length > 0 && s.changes > 0 &&
  (s.changes >= 10 || (s.lastBackup ? Date.now() - s.lastBackup > WEEK : s.changes >= 3))

/* Draf form, supaya ketikan tidak hilang kalau aplikasi tertutup */
export function readDraft<T>(id: string): T | null {
  try { return JSON.parse(localStorage.getItem(DRAFT + id) ?? 'null') } catch { return null }
}
export function writeDraft(id: string, value: unknown) {
  try {
    if (value) localStorage.setItem(DRAFT + id, JSON.stringify(value))
    else localStorage.removeItem(DRAFT + id)
  } catch { /* draf cuma pelengkap */ }
}
