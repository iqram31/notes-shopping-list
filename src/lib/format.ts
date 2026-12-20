import type { Item } from './core'

const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 3 })
export const num = (n: number) => nf.format(n)
export const rp = (n: number) => `Rp${nf.format(Math.round(n))}`
export const rpShort = (n: number) =>
  n >= 1e6 ? `${nf.format(Math.round(n / 1e5) / 10)} jt` : n >= 1000 ? `${nf.format(Math.round(n / 1000))} rb` : nf.format(n)
export const pack = (i: Pick<Item, 'size' | 'unit'>) => `${num(i.size)} ${i.unit}`

const toDate = (d: string) => new Date(`${d}T12:00:00`)
export const fmtDate = (d: string) => toDate(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtMonth = (m: string) => toDate(`${m}-01`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
export const fmtMonthShort = (m: string) => toDate(`${m}-01`).toLocaleDateString('id-ID', { month: 'short' })

export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
