import { describe, expect, it } from 'vitest'
import {
  makeBackup, mergeNotes, monthStats, noteEstimate, noteTotal, parseBackup, parseNumber, parseRupiah,
  priceIndex, renameItem, sanitizeNotes, shiftMonth, unitPrice, type Item, type Note,
} from './core'
import { makeSample } from './sample'

const item = (over: Partial<Item>): Item =>
  ({ id: 'item1', name: 'Minyak', qty: 1, size: 1, unit: 'L', price: 20000, bought: true, ...over })
const note = (id: string, date: string, store: string, items: Item[], updatedAt = 1): Note =>
  ({ id, date, store, memo: '', items, createdAt: 1, updatedAt })

describe('angka', () => {
  it('membaca format Indonesia', () => {
    expect(parseNumber('1.500')).toBe(1500)
    expect(parseNumber('0,5')).toBe(0.5)
    expect(parseNumber('0.250')).toBe(0.25)
    expect(parseNumber('abc')).toBe(0)
    expect(parseNumber('-2')).toBe(0)
    expect(parseRupiah('Rp12.500')).toBe(12500)
  })
  it('menghitung harga per satuan dasar', () => {
    expect(unitPrice({ price: 38000, size: 2, unit: 'L' })).toBe(19000)
    expect(unitPrice({ price: 5000, size: 250, unit: 'g' })).toBeCloseTo(20000)
    expect(unitPrice({ price: 0, size: 1, unit: 'L' })).toBeNull()
  })
  it('menggeser bulan melewati tahun', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  })
})

describe('perbandingan harga', () => {
  const notes = [
    note('aaaa', '2026-11-01', 'Indomaret', [item({ price: 15000 })]),
    note('bbbb', '2026-12-01', 'indomaret ', [item({ price: 20000 })]),
    note('cccc', '2026-11-15', 'Superindo', [item({ name: ' minyak ', size: 2, price: 38000 })]),
    note('dddd', '2026-12-02', 'Pasar', [item({ price: 1, bought: false })]),
  ]
  it('memakai harga terakhir tiap toko dan mengurutkan dari termurah', () => {
    const g = priceIndex(notes).get('minyak|L')!
    expect(g.stores.map((s) => [s.store, s.perUnit])).toEqual([['Superindo', 19000], ['indomaret ', 20000]])
    expect(g.entries).toHaveLength(3)
  })
  it('menggabungkan barang setelah ganti nama', () => {
    const renamed = renameItem([note('aaaa', '2026-11-01', 'A', [item({ name: 'Minyk' })]), notes[2]], 'minyk', 'Minyak', 9)
    expect(priceIndex(renamed).get('minyak|L')!.stores).toHaveLength(2)
  })
})

describe('total', () => {
  it('hanya menghitung barang yang dibeli', () => {
    const n = note('aaaa', '2026-12-01', 'A', [item({ qty: 2 }), item({ id: 'item2', bought: false })])
    expect(noteTotal(n)).toBe(40000)
    expect(noteEstimate(n)).toBe(60000)
    expect(monthStats([n], '2026-12')).toMatchObject({ total: 40000, trips: 1 })
    expect(monthStats([n], '2026-11').trips).toBe(0)
  })
})

describe('data contoh', () => {
  it('valid dan punya harga yang bisa dibandingkan', () => {
    const sample = makeSample('2026-03-01')
    expect(sanitizeNotes(sample)).toEqual(sample)
    expect(sample).toHaveLength(30)
    expect([...priceIndex(sample).values()].filter((g) => g.stores.length > 1).length).toBeGreaterThan(15)
  })
})

describe('cadangan', () => {
  const n = note('aaaa', '2026-12-01', 'A', [item({})])
  it('bisa dimuat kembali utuh', () => {
    expect(parseBackup(JSON.stringify(makeBackup([n], '2026-12-20T00:00:00Z')))).toMatchObject({ notes: [n], skipped: 0 })
  })
  it('menolak file lain dan melewati catatan rusak', () => {
    expect(() => parseBackup('zz')).toThrow()
    expect(() => parseBackup('{"notes":[]}')).toThrow()
    expect(() => parseBackup('null')).toThrow()
    expect(sanitizeNotes([n, null, { date: '2026-02-31', items: [item({})] }, { ...n, items: [] }])).toEqual([n])
  })
  it('menggabungkan tanpa duplikat dan memakai versi terbaru', () => {
    const newer = { ...n, store: 'B', updatedAt: 2 }
    expect(mergeNotes([n], [newer, { ...n, id: 'bbbb' }])).toMatchObject({ added: 1, updated: 1, notes: [{ store: 'B' }, { id: 'bbbb' }] })
    expect(mergeNotes([newer], [n])).toMatchObject({ added: 0, updated: 0, notes: [{ store: 'B' }] })
  })
})
