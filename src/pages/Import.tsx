import { useRef, useState } from 'react'
import { mergeNotes, parseBackup, type Backup, type Note } from '../lib/core'
import { setNotes, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { Dialog } from '../components'

/** Pilih file cadangan, tampilkan isinya, lalu gabungkan atau ganti. */
export function useImport() {
  const { notes } = useStore()
  const input = useRef<HTMLInputElement>(null)
  const [backup, setBackup] = useState<Backup | null>(null)
  const [error, setError] = useState('')

  async function read(file?: File) {
    if (!file) return
    try {
      const b = parseBackup(await file.text())
      if (b.notes.length) setBackup(b)
      else setError('File cadangan ini tidak berisi catatan.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'File tidak bisa dibaca.')
    }
  }
  function apply(update: (local: Note[]) => Note[], message: string) {
    setBackup(null)
    if (setNotes(update)) toast(message)
  }
  function merge(b: Backup) {
    const r = mergeNotes(notes, b.notes)
    apply((local) => mergeNotes(local, b.notes).notes, `${r.added} catatan ditambahkan, ${r.updated} diperbarui.`)
  }

  const exported = backup && typeof backup.exportedAt === 'string' ? new Date(backup.exportedAt) : null
  const importUi = (
    <>
      <input ref={input} type="file" accept=".json,application/json" hidden data-testid="import"
        onChange={(e) => { void read(e.target.files?.[0]); e.target.value = '' }} />
      {error && <Dialog title="File tidak bisa dimuat" closeLabel="Tutup" onClose={() => setError('')}><p>{error}</p></Dialog>}
      {backup && (
        <Dialog title="Muat cadangan?" onClose={() => setBackup(null)} actions={<>
          <button type="button" className="btn primary" onClick={() => merge(backup)}>{notes.length ? 'Gabungkan' : 'Muat data'}</button>
          {notes.length > 0 && (
            <button type="button" className="btn danger" onClick={() => apply(() => backup.notes, `${backup.notes.length} catatan dimuat.`)}>Ganti semua</button>
          )}
        </>}>
          <p>Isi file: {backup.notes.length} catatan{exported && !Number.isNaN(exported.getTime()) && `, diekspor ${exported.toLocaleDateString('id-ID', { dateStyle: 'long' })}`}.</p>
          {backup.skipped > 0 && <p className="error">{backup.skipped} catatan rusak akan dilewati.</p>}
          {notes.length > 0 && <p>Di perangkat ini sudah ada {notes.length} catatan. "Gabungkan" menyimpan keduanya, "Ganti semua" menghapus catatan yang ada sekarang.</p>}
        </Dialog>
      )}
    </>
  )
  return { pick: () => input.current?.click(), importUi }
}
