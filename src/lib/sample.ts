import type { Note, Unit } from './core'

const PREFIX = 'contoh'
export const isSample = (n: Note) => n.id.startsWith(PREFIX)

// [nama, jumlah, isi, satuan, harga, sudah dibeli?]
type Row = [string, number, number, Unit, number, boolean?]
const TRIPS: { daysAgo: number; store: string; memo?: string; rows: Row[] }[] = [
  { daysAgo: 0, store: 'Superindo', memo: 'Contoh rencana belanja. Centang barangnya sambil jalan, harga yang kosong bisa diisi belakangan.', rows: [['Minyak goreng', 1, 2, 'L', 37500, false], ['Beras', 1, 5, 'kg', 76000, false], ['Sabun cuci piring', 1, 750, 'ml', 0, false]] },
  { daysAgo: 3, store: 'Pasar Minggu', rows: [['Telur', 15, 1, 'butir', 2000], ['Cabai rawit', 1, 250, 'g', 16000], ['Bawang merah', 1, 500, 'g', 19000], ['Bayam', 3, 1, 'ikat', 3000]] },
  { daysAgo: 8, store: 'Indomaret', rows: [['Minyak goreng', 1, 1, 'L', 20500], ['Mi instan', 5, 1, 'pcs', 3200], ['Susu UHT', 2, 1, 'L', 19500]] },
  { daysAgo: 15, store: 'Superindo', rows: [['Minyak goreng', 1, 2, 'L', 38000], ['Beras', 1, 5, 'kg', 77500], ['Gula pasir', 1, 1, 'kg', 17500], ['Susu UHT', 2, 1, 'L', 18200]] },
  { daysAgo: 22, store: 'Alfamart', rows: [['Mi instan', 10, 1, 'pcs', 3100], ['Gula pasir', 1, 500, 'g', 9500], ['Telur', 10, 1, 'butir', 2600]] },
  { daysAgo: 34, store: 'Pasar Minggu', rows: [['Telur', 15, 1, 'butir', 1900], ['Beras', 1, 10, 'kg', 140000], ['Cabai rawit', 1, 250, 'g', 12500]] },
  { daysAgo: 43, store: 'Indomaret', rows: [['Minyak goreng', 1, 1, 'L', 19800], ['Gula pasir', 1, 1, 'kg', 18500], ['Beras', 1, 5, 'kg', 79000]] },
  { daysAgo: 56, store: 'Superindo', rows: [['Minyak goreng', 1, 2, 'L', 36500], ['Mi instan', 5, 1, 'pcs', 2950], ['Telur', 10, 1, 'butir', 2400]] },
  { daysAgo: 71, store: 'Alfamart', rows: [['Susu UHT', 2, 1, 'L', 19000], ['Minyak goreng', 1, 1, 'L', 20000], ['Mi instan', 5, 1, 'pcs', 3000]] },
]

/** Data contoh. Tanggalnya dihitung mundur dari `today` supaya ringkasan selalu terisi. */
export function makeSample(today: string): Note[] {
  const base = Date.parse(`${today}T00:00:00Z`)
  return TRIPS.map((t, k) => ({
    id: `${PREFIX}${k + 1}`,
    date: new Date(base - t.daysAgo * 864e5).toISOString().slice(0, 10),
    store: t.store, memo: t.memo ?? '', createdAt: 0, updatedAt: 0,
    items: t.rows.map(([name, qty, size, unit, price, bought = true], i) =>
      ({ id: `${PREFIX}${k + 1}x${i + 1}`, name, qty, size, unit, price, bought })),
  }))
}
