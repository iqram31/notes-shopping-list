// Logika data murni, tanpa DOM dan tanpa React.

export const UNITS = {
  pcs: { base: 'pcs', factor: 1 },
  g: { base: 'kg', factor: 0.001 },
  kg: { base: 'kg', factor: 1 },
  ml: { base: 'L', factor: 0.001 },
  L: { base: 'L', factor: 1 },
  butir: { base: 'butir', factor: 1 },
  lembar: { base: 'lembar', factor: 1 },
  ikat: { base: 'ikat', factor: 1 },
} as const

export type Unit = keyof typeof UNITS

export interface Item {
  id: string
  name: string
  /** Jumlah kemasan */
  qty: number
  /** Isi per kemasan, dalam `unit` */
  size: number
  unit: Unit
  /** Harga per kemasan, rupiah */
  price: number
  bought: boolean
}

export interface Note {
  id: string
  date: string
  store: string
  memo: string
  items: Item[]
  createdAt: number
  updatedAt: number
}

export interface PriceEntry {
  noteId: string
  date: string
  store: string
  price: number
  size: number
  unit: Unit
  perUnit: number
}

export interface PriceGroup {
  key: string
  name: string
  base: string
  /** Semua harga, terbaru dulu */
  entries: PriceEntry[]
  /** Harga terakhir tiap toko, termurah dulu */
  stores: PriceEntry[]
}

const APP_ID = 'catatan-belanja'
const FORMAT_VERSION = 1

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const cleanText = (s: unknown) => String(s ?? '').trim().replace(/\s+/g, ' ').slice(0, 200)
export const keyOf = (s: unknown) => cleanText(s).toLowerCase()
export const isUnit = (u: unknown): u is Unit => typeof u === 'string' && Object.hasOwn(UNITS, u)

/** Angka gaya Indonesia: "1.500" = 1500, "0,5" atau "0.5" = 0.5. Input tidak valid = 0. */
export function parseNumber(text: string): number {
  let s = text.trim()
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '')
  const n = Number(s.replace(',', '.'))
  return s !== '' && Number.isFinite(n) && n >= 0 ? n : 0
}

export const parseRupiah = (text: string) => Number(text.replace(/\D/g, '').slice(0, 12)) || 0

type Priced = Pick<Item, 'qty' | 'price'>
export const lineTotal = (i: Priced) => Math.round(i.qty * i.price)
export const noteEstimate = (n: { items: Priced[] }) => n.items.reduce((sum, i) => sum + lineTotal(i), 0)
export const noteTotal = (n: Note) => noteEstimate({ items: n.items.filter((i) => i.bought) })

/** Harga per satuan dasar (kg, L, pcs, ...) supaya beda ukuran kemasan tetap adil. */
export function unitPrice(i: Pick<Item, 'price' | 'size' | 'unit'>): number | null {
  if (!(i.size > 0) || !(i.price > 0)) return null
  return i.price / (i.size * UNITS[i.unit].factor)
}

export const byNewest = (a: Note, b: Note) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt

export const priceKey = (name: string, unit: Unit) => `${keyOf(name)}|${UNITS[unit].base}`

export function priceIndex(notes: Note[]): Map<string, PriceGroup> {
  const groups = new Map<string, PriceGroup>()
  for (const note of [...notes].sort(byNewest)) {
    for (const item of note.items) {
      const perUnit = item.bought ? unitPrice(item) : null
      if (perUnit === null) continue
      const key = priceKey(item.name, item.unit)
      let group = groups.get(key)
      if (!group) {
        group = { key, name: item.name, base: UNITS[item.unit].base, entries: [], stores: [] }
        groups.set(key, group)
      }
      group.entries.push({
        noteId: note.id, date: note.date, store: note.store,
        price: item.price, size: item.size, unit: item.unit, perUnit,
      })
    }
  }
  for (const group of groups.values()) {
    const latest = new Map<string, PriceEntry>()
    for (const e of group.entries) {
      const k = keyOf(e.store)
      const cur = latest.get(k)
      // Satu catatan bisa memuat dua ukuran kemasan: pakai yang paling murah.
      if (!cur || (cur.noteId === e.noteId && e.perUnit < cur.perUnit)) latest.set(k, e)
    }
    group.stores = [...latest.values()].sort((a, b) => a.perUnit - b.perUnit)
  }
  return groups
}

export const monthOf = (date: string) => date.slice(0, 7)

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number)
  const t = y * 12 + (m - 1) + delta
  return `${String(Math.floor(t / 12)).padStart(4, '0')}-${String((t % 12) + 1).padStart(2, '0')}`
}

export interface Spend { name: string; total: number; times: number }

export function monthStats(notes: Note[], month: string) {
  const stores = new Map<string, Spend>()
  const items = new Map<string, Spend>()
  const add = (map: Map<string, Spend>, name: string, amount: number, times: number) => {
    const k = keyOf(name)
    const cur = map.get(k) ?? { name, total: 0, times: 0 }
    map.set(k, { ...cur, total: cur.total + amount, times: cur.times + times })
  }
  let total = 0
  let trips = 0
  for (const note of [...notes].sort(byNewest)) {
    const bought = note.items.filter((i) => i.bought)
    if (monthOf(note.date) !== month || !bought.length) continue
    trips += 1
    total += noteTotal(note)
    add(stores, note.store, noteTotal(note), 1)
    const seen = new Set<string>()
    for (const i of bought) {
      add(items, i.name, lineTotal(i), seen.has(keyOf(i.name)) ? 0 : 1)
      seen.add(keyOf(i.name))
    }
  }
  const sorted = (map: Map<string, Spend>) => [...map.values()].sort((a, b) => b.total - a.total)
  return { total, trips, stores: sorted(stores), items: sorted(items) }
}

export function renameItem(notes: Note[], oldName: string, newName: string, now: number): Note[] {
  const from = keyOf(oldName)
  const name = cleanText(newName)
  return notes.map((n) =>
    n.items.some((i) => keyOf(i.name) === from)
      ? { ...n, updatedAt: now, items: n.items.map((i) => (keyOf(i.name) === from ? { ...i, name } : i)) }
      : n)
}

/* ---------- Cadangan ---------- */

export const makeBackup = (notes: Note[], exportedAt: string) =>
  ({ app: APP_ID, version: FORMAT_VERSION, exportedAt, notes })

const validId = (id: unknown) => (typeof id === 'string' && /^[a-z0-9]{4,40}$/.test(id) ? id : newId())
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback)

function isDate(d: unknown): d is string {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false
  const t = new Date(`${d}T00:00:00Z`)
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d
}

/** Bersihkan data dari luar (file impor, localStorage). Catatan yang rusak dilewati. */
export function sanitizeNotes(list: unknown): Note[] {
  if (!Array.isArray(list)) return []
  const seen = new Set<string>()
  const out: Note[] = []
  for (const n of list) {
    if (!n || typeof n !== 'object' || !isDate(n.date) || !Array.isArray(n.items)) continue
    const items: Item[] = n.items
      .filter((i: any) => i && typeof i === 'object' && cleanText(i.name))
      .map((i: any) => ({
        id: validId(i.id),
        name: cleanText(i.name),
        qty: num(i.qty, 1),
        size: num(i.size, 1) || 1,
        unit: isUnit(i.unit) ? i.unit : 'pcs',
        price: Math.round(num(i.price, 0)),
        bought: i.bought !== false,
      }))
    if (!items.length) continue
    let id = validId(n.id)
    if (seen.has(id)) id = newId()
    seen.add(id)
    out.push({
      id, date: n.date, store: cleanText(n.store) || 'Tanpa toko', memo: String(n.memo ?? '').slice(0, 2000),
      items, createdAt: num(n.createdAt, 0), updatedAt: num(n.updatedAt, 0),
    })
  }
  return out
}

export interface Backup { notes: Note[]; skipped: number; exportedAt: unknown }

export function parseBackup(text: string): Backup {
  let data: any
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Isi file ini rusak atau bukan file cadangan.')
  }
  if (!data || data.app !== APP_ID || !Array.isArray(data.notes)) {
    throw new Error('File ini bukan cadangan dari aplikasi Catatan Belanja.')
  }
  if (data.version > FORMAT_VERSION) {
    throw new Error('Cadangan ini dibuat versi aplikasi yang lebih baru. Perbarui aplikasinya, lalu coba lagi.')
  }
  const notes = sanitizeNotes(data.notes)
  return { notes, skipped: data.notes.length - notes.length, exportedAt: data.exportedAt }
}

/** Catatan dengan id sama: yang terakhir diubah yang dipakai. */
export function mergeNotes(local: Note[], incoming: Note[]) {
  const map = new Map(local.map((n) => [n.id, n]))
  let added = 0
  let updated = 0
  for (const n of incoming) {
    const cur = map.get(n.id)
    if (!cur) added += 1
    else if (n.updatedAt > cur.updatedAt) updated += 1
    else continue
    map.set(n.id, n)
  }
  return { notes: [...map.values()], added, updated }
}
