import type { Note, Unit } from './core'

const PREFIX = 'contoh'
export const isSample = (n: Note) => n.id.startsWith(PREFIX)

// [nama, jumlah, isi, satuan, harga, sudah dibeli?]
type Row = [string, number, number, Unit, number, boolean?]
const TRIPS: { daysAgo: number; store: string; memo?: string; rows: Row[] }[] = [
  { daysAgo: 0, store: 'Superindo', memo: 'Contoh rencana belanja. Centang barangnya sambil jalan, harga yang kosong bisa diisi belakangan.', rows: [['Minyak goreng', 1, 2, 'L', 37500, false], ['Beras', 1, 5, 'kg', 76000, false], ['Dada ayam', 1, 500, 'g', 29000, false], ['Sabun cuci piring', 1, 750, 'ml', 0, false]] },
  { daysAgo: 1, store: 'Warung Bu Tini', rows: [['Telur', 6, 1, 'butir', 2300], ['Kopi bubuk', 1, 165, 'g', 17000], ['Mi instan', 3, 1, 'pcs', 3500]] },
  { daysAgo: 3, store: 'Pasar Minggu', rows: [['Telur', 15, 1, 'butir', 2000], ['Cabai rawit', 1, 250, 'g', 16000], ['Bawang merah', 1, 500, 'g', 19000], ['Bayam', 3, 1, 'ikat', 3000], ['Tempe', 2, 1, 'pcs', 5000]] },
  { daysAgo: 6, store: 'Apotek Sehat', rows: [['Vitamin C', 1, 30, 'pcs', 45000], ['Masker', 1, 50, 'lembar', 28000]] },
  { daysAgo: 8, store: 'Indomaret', rows: [['Minyak goreng', 1, 1, 'L', 20500], ['Mi instan', 5, 1, 'pcs', 3200], ['Susu UHT', 2, 1, 'L', 19500], ['Roti tawar', 1, 1, 'pcs', 17500]] },
  { daysAgo: 12, store: 'Pasar Minggu', rows: [['Dada ayam', 1, 1, 'kg', 48000], ['Ikan kembung', 1, 1, 'kg', 42000], ['Kangkung', 2, 1, 'ikat', 2500], ['Tomat', 1, 500, 'g', 7000], ['Pisang', 1, 1, 'kg', 18000]] },
  { daysAgo: 15, store: 'Superindo', rows: [['Minyak goreng', 1, 2, 'L', 38000], ['Beras', 1, 5, 'kg', 77500], ['Gula pasir', 1, 1, 'kg', 17500], ['Susu UHT', 2, 1, 'L', 18200], ['Apel', 1, 1, 'kg', 36000]] },
  { daysAgo: 19, store: 'Hypermart', memo: 'Belanja bulanan', rows: [['Deterjen', 1, 1.8, 'kg', 43000], ['Sabun cuci piring', 2, 750, 'ml', 14500], ['Sampo', 1, 340, 'ml', 46000], ['Tisu', 2, 250, 'lembar', 12500], ['Pasta gigi', 2, 190, 'g', 15500]] },
  { daysAgo: 22, store: 'Alfamart', rows: [['Mi instan', 10, 1, 'pcs', 3100], ['Gula pasir', 1, 500, 'g', 9500], ['Telur', 10, 1, 'butir', 2600], ['Kopi bubuk', 1, 165, 'g', 16500]] },
  { daysAgo: 27, store: 'Warung Bu Tini', rows: [['Tempe', 2, 1, 'pcs', 6000], ['Tahu', 10, 1, 'pcs', 1000], ['Kecap manis', 1, 520, 'ml', 25500]] },
  { daysAgo: 34, store: 'Pasar Minggu', rows: [['Telur', 15, 1, 'butir', 1900], ['Beras', 1, 10, 'kg', 140000], ['Cabai rawit', 1, 250, 'g', 12500], ['Bawang putih', 1, 250, 'g', 10000], ['Bayam', 2, 1, 'ikat', 2500]] },
  { daysAgo: 38, store: 'Alfamart', rows: [['Tisu', 1, 250, 'lembar', 14900], ['Sabun mandi', 4, 80, 'g', 4500], ['Air mineral', 1, 19, 'L', 22000]] },
  { daysAgo: 43, store: 'Indomaret', rows: [['Minyak goreng', 1, 1, 'L', 19800], ['Gula pasir', 1, 1, 'kg', 18500], ['Beras', 1, 5, 'kg', 79000], ['Kecap manis', 1, 520, 'ml', 24000]] },
  { daysAgo: 49, store: 'Superindo', rows: [['Dada ayam', 1, 500, 'g', 28500], ['Wortel', 1, 500, 'g', 8500], ['Kentang', 1, 1, 'kg', 19500], ['Keju', 1, 165, 'g', 23500], ['Roti tawar', 1, 1, 'pcs', 16000]] },
  { daysAgo: 56, store: 'Superindo', rows: [['Minyak goreng', 1, 2, 'L', 36500], ['Mi instan', 5, 1, 'pcs', 2950], ['Telur', 10, 1, 'butir', 2400], ['Tisu', 2, 250, 'lembar', 11900]] },
  { daysAgo: 63, store: 'Hypermart', memo: 'Belanja bulanan', rows: [['Beras', 1, 10, 'kg', 149000], ['Minyak goreng', 2, 2, 'L', 36000], ['Deterjen', 1, 1.8, 'kg', 41500], ['Susu UHT', 6, 1, 'L', 17500], ['Popok bayi', 1, 34, 'pcs', 68000]] },
  { daysAgo: 71, store: 'Alfamart', rows: [['Susu UHT', 2, 1, 'L', 19000], ['Minyak goreng', 1, 1, 'L', 20000], ['Mi instan', 5, 1, 'pcs', 3000], ['Pasta gigi', 1, 190, 'g', 17000]] },
  { daysAgo: 78, store: 'Pasar Minggu', rows: [['Daging sapi', 1, 500, 'g', 65000], ['Kentang', 1, 1, 'kg', 16000], ['Wortel', 1, 1, 'kg', 14000], ['Bawang merah', 1, 500, 'g', 16500], ['Tomat', 1, 1, 'kg', 12000]] },
  { daysAgo: 86, store: 'Indomaret', rows: [['Kopi bubuk', 1, 165, 'g', 15900], ['Deterjen', 1, 800, 'g', 23500], ['Sampo', 1, 170, 'ml', 26500], ['Air mineral', 12, 600, 'ml', 3500]] },
  { daysAgo: 94, store: 'Superindo', rows: [['Beras', 1, 5, 'kg', 75000], ['Gula pasir', 2, 1, 'kg', 16900], ['Daging sapi', 1, 500, 'g', 69500], ['Pisang', 1, 1, 'kg', 22000]] },
  { daysAgo: 101, store: 'Warung Bu Tini', rows: [['Telur', 10, 1, 'butir', 2200], ['Tempe', 3, 1, 'pcs', 5500], ['Sabun mandi', 2, 80, 'g', 5000]] },
  { daysAgo: 109, store: 'Pasar Minggu', rows: [['Cabai rawit', 1, 500, 'g', 21000], ['Ikan kembung', 1, 1, 'kg', 39000], ['Dada ayam', 1, 1, 'kg', 45000], ['Kangkung', 3, 1, 'ikat', 2000]] },
  { daysAgo: 117, store: 'Hypermart', memo: 'Belanja bulanan', rows: [['Minyak goreng', 1, 2, 'L', 35500], ['Keju', 1, 165, 'g', 21900], ['Tisu', 3, 250, 'lembar', 11000], ['Sabun cuci piring', 1, 750, 'ml', 13900], ['Apel', 1, 1, 'kg', 33500]] },
  { daysAgo: 126, store: 'Alfamart', rows: [['Beras', 1, 5, 'kg', 78000], ['Kecap manis', 1, 520, 'ml', 24900], ['Roti tawar', 1, 1, 'pcs', 16500]] },
  { daysAgo: 134, store: 'Apotek Sehat', rows: [['Vitamin C', 1, 30, 'pcs', 43000], ['Minyak kayu putih', 1, 60, 'ml', 24500]] },
  { daysAgo: 139, store: 'Superindo', rows: [['Susu UHT', 4, 1, 'L', 17800], ['Telur', 10, 1, 'butir', 2300], ['Sampo', 1, 340, 'ml', 47500], ['Mi instan', 10, 1, 'pcs', 2900]] },
  { daysAgo: 148, store: 'Pasar Minggu', rows: [['Beras', 1, 10, 'kg', 135000], ['Bawang putih', 1, 500, 'g', 18500], ['Bawang merah', 1, 1, 'kg', 30000], ['Tahu', 10, 1, 'pcs', 800]] },
  { daysAgo: 157, store: 'Indomaret', rows: [['Minyak goreng', 1, 2, 'L', 38500], ['Popok bayi', 1, 34, 'pcs', 72500], ['Tisu', 1, 250, 'lembar', 13900]] },
  { daysAgo: 163, store: 'Toko Buah Segar', rows: [['Apel', 1, 2, 'kg', 62000], ['Pisang', 1, 2, 'kg', 32000], ['Jeruk', 1, 1, 'kg', 27000]] },
  { daysAgo: 170, store: 'Hypermart', memo: 'Belanja bulanan', rows: [['Beras', 1, 5, 'kg', 73500], ['Gula pasir', 1, 1, 'kg', 16500], ['Kopi bubuk', 2, 165, 'g', 15000], ['Deterjen', 1, 1.8, 'kg', 40000], ['Jeruk', 1, 1, 'kg', 29500]] },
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
