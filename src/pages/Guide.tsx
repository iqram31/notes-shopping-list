import type { ReactNode } from 'react'
import { href } from '../lib/router'
import { useStore } from '../lib/store'
import { InstallBadges } from './InstallBadges'
import { LoadSample, SampleNotice } from './Sample'

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="panel guide"><h2>{title}</h2>{children}</section>
)

export function GuidePage() {
  const empty = useStore().notes.length === 0
  return (
    <>
      <h1>Panduan penggunaan</h1>
      {empty && <div className="notice"><span>Mau lihat hasilnya dulu?</span><LoadSample /></div>}
      <SampleNotice />
      <Section title="Mencatat belanja">
        <ol className="steps">
          <li>Tekan <a href={href('baru')}>Catat belanja</a>, lalu isi toko dan tanggalnya.</li>
          <li>Isi barang satu per satu: nama, jumlah, isi per kemasan, satuan, dan harga satu kemasan.</li>
          <li>Tekan <b>Simpan</b>. Totalnya dihitung otomatis.</li>
        </ol>
        <p>Cara mengisi jumlah dan isi:</p>
        <div className="table-wrap"><table>
          <thead><tr><th>Belanjaan</th><th>Jumlah</th><th>Isi</th><th>Satuan</th></tr></thead>
          <tbody>
            <tr><td>2 botol minyak 1 liter</td><td>2</td><td>1</td><td>L</td></tr>
            <tr><td>1 bungkus cabai 250 gram</td><td>1</td><td>250</td><td>g</td></tr>
            <tr><td>10 butir telur</td><td>10</td><td>1</td><td>butir</td></tr>
          </tbody>
        </table></div>
      </Section>
      <Section title="Membuat rencana belanja">
        <ol className="steps">
          <li>Di form catatan, pilih <b>Baru rencana</b>. Harganya boleh dikosongkan.</li>
          <li>Saat belanja, buka catatannya dan centang barang yang sudah diambil.</li>
          <li>Isi harga yang masih kosong langsung di daftar itu.</li>
        </ol>
        <p className="muted">Barang yang belum dicentang tidak masuk total dan perbandingan harga.</p>
      </Section>
      <Section title="Membandingkan harga">
        <ol className="steps">
          <li>Catat barang yang sama dari minimal dua toko.</li>
          <li>Buka tab <a href={href('harga')}>Harga</a>. Label kuning menunjukkan harga termurah.</li>
          <li>Tekan barangnya untuk melihat harga tiap toko dan riwayatnya.</li>
        </ol>
        <p className="muted">Yang dibandingkan adalah harga per kg, liter, atau satuan lain, jadi kemasan besar dan kecil tetap adil. Kalau satu barang muncul dengan dua nama, samakan lewat <b>Ganti nama barang</b>.</p>
      </Section>
      <Section title="Memantau pengeluaran">
        <p>Tab <a href={href('ringkasan')}>Ringkasan</a> menampilkan total per bulan, per toko, dan barang dengan pengeluaran terbesar. Tekan batang grafik untuk pindah bulan.</p>
      </Section>
      <Section title="Mencadangkan dan memuat data">
        <ol className="steps">
          <li>Buka tab <a href={href('data')}>Data</a> dan tekan <b>Ekspor data</b>.</li>
          <li>Simpan filenya di luar browser, misalnya di Google Drive.</li>
          <li>Kalau data browser terhapus atau ganti HP, tekan <b>Muat file cadangan</b> dan pilih file tadi.</li>
        </ol>
        <p className="muted">Catatan hanya tersimpan di perangkat ini, jadi ekspor secara rutin.</p>
      </Section>
      <Section title="Mengatur tampilan">
        <p>Tekan ikon bulan atau matahari untuk ganti mode gelap dan terang. Tekan ikon palet untuk memilih warna pastel, atau mode otomatis yang mengikuti pengaturan perangkat.</p>
      </Section>
      <Section title="Memasang di HP">
        <p>Tekan badge sesuai perangkat. Setelah terpasang, aplikasi bisa dibuka tanpa internet.</p>
        <InstallBadges />
      </Section>
    </>
  )
}
