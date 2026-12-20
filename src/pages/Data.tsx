import { Download, Smartphone, Upload } from 'lucide-react'
import { install, useInstallState } from '../lib/install'
import { exportBackup, useStore } from '../lib/store'
import { useImport } from './Import'

export function DataPage() {
  const { notes, changes, lastBackup } = useStore()
  const { pick, importUi } = useImport()
  const last = lastBackup && new Date(lastBackup).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  return (
    <>
      <h1>Data dan aplikasi</h1>
      <section className="panel">
        <h2>Cadangkan data</h2>
        <p>Catatan cuma tersimpan di browser ini. Kalau data situs dihapus, catatan ikut hilang. Dengan file cadangan, semuanya bisa dimuat lagi.</p>
        <dl className="facts">
          <div><dt>Tersimpan</dt><dd>{notes.length} catatan</dd></div>
          <div><dt>Ekspor terakhir</dt><dd>{last || 'Belum pernah'}</dd></div>
          <div><dt>Belum dicadangkan</dt><dd>{changes} perubahan</dd></div>
        </dl>
        <div className="actions">
          <button type="button" className="btn primary" disabled={!notes.length} onClick={exportBackup}><Download aria-hidden />Ekspor data</button>
          <button type="button" className="btn" onClick={pick}><Upload aria-hidden />Muat file cadangan</button>
        </div>
        <p className="muted">Simpan filenya di luar browser, misalnya di Google Drive.</p>
      </section>
      <section className="panel"><h2>Pasang di HP</h2><InstallGuide /></section>
      {importUi}
    </>
  )
}

function InstallGuide() {
  switch (useInstallState()) {
    case 'installed':
      return <p>Aplikasi sudah terpasang dan bisa dibuka tanpa internet.</p>
    case 'ready':
      return (
        <>
          <p>Pasang ke layar utama, lalu buka seperti aplikasi biasa, termasuk saat offline.</p>
          <button type="button" className="btn primary" onClick={() => void install()}><Smartphone aria-hidden />Pasang aplikasi</button>
        </>
      )
    case 'ios':
      return (
        <>
          <p>Di Safari, tekan tombol Bagikan, lalu pilih <b>Tambahkan ke Layar Utama</b>.</p>
          <p className="muted">Sudah punya catatan? Ekspor dulu, karena data di Safari bisa tidak ikut ke aplikasi yang dipasang.</p>
        </>
      )
    default:
      return <p>Buka halaman ini di Chrome HP, tekan menu titik tiga, lalu pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</p>
  }
}
