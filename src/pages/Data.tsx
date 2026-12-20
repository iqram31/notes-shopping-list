import { Download, Upload } from 'lucide-react'
import { exportBackup, useStore } from '../lib/store'
import { useImport } from './Import'
import { InstallBadges } from './InstallBadges'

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
      <section className="panel"><h2>Download aplikasi</h2><p>Pasang ke layar utama, lalu buka seperti aplikasi biasa, termasuk saat offline.</p><InstallBadges /></section>
      {importUi}
    </>
  )
}
