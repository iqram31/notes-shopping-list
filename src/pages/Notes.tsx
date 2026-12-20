import { useState } from 'react'
import { CircleHelp, Download, Pencil, ReceiptText, Trash2, Upload } from 'lucide-react'
import { byNewest, lineTotal, monthOf, monthStats, noteEstimate, noteTotal, type Item, type Note } from '../lib/core'
import { fmtDate, fmtMonth, num, pack, rp, today } from '../lib/format'
import { href, replaceWith } from '../lib/router'
import { backupDue, exportBackup, saveNote, setNotes, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { Back, Dialog, Empty, NotFound, RupiahInput, StoreBadge } from '../components'
import { useImport } from './Import'
import { InstallPromo } from './InstallBadges'
import { LoadSample, SampleNotice } from './Sample'

const Heading = () => (
  <div className="page-head"><h1>Catatan belanja</h1><a className="btn small" href={href('panduan')}><CircleHelp aria-hidden />Panduan</a></div>
)

export function NotesPage() {
  const state = useStore()
  const { pick, importUi } = useImport()
  const notes = [...state.notes].sort(byNewest)

  if (!notes.length) {
    return (
      <>
        <Heading />
        <Empty icon={<ReceiptText />} title="Belum ada catatan"
          action={<div className="actions">
            <a className="btn primary" href={href('baru')}>Catat belanja pertama</a>
            <button type="button" className="btn" onClick={pick}><Upload aria-hidden />Muat file cadangan</button>
            <LoadSample />
          </div>}>
          Catat belanjaan di beberapa toko, nanti kelihatan toko mana yang paling murah. Pernah ekspor data? Muat filenya di sini.
        </Empty>
        <InstallPromo />
        {importUi}
      </>
    )
  }

  const months = new Map<string, Note[]>()
  for (const n of notes) months.set(monthOf(n.date), [...(months.get(monthOf(n.date)) ?? []), n])
  const month = monthOf(today())
  const stats = monthStats(notes, month)

  return (
    <>
      <Heading />
      <a className="month-panel" href={href('ringkasan')}>
        <span>Belanja {fmtMonth(month)}</span>
        <strong>{rp(stats.total)}</strong>
        <span>{stats.trips ? `${stats.trips} kali belanja di ${stats.stores.length} toko` : 'Belum ada belanja bulan ini'}</span>
      </a>
      <SampleNotice />
      <InstallPromo />
      {backupDue(state) && (
        <div className="notice">
          <span>{state.changes} perubahan belum dicadangkan.</span>
          <button type="button" className="btn small" onClick={exportBackup}><Download aria-hidden />Ekspor</button>
        </div>
      )}
      {[...months].map(([m, list]) => (
        <section key={m}>
          <div className="section-head"><h2>{fmtMonth(m)}</h2><span className="num muted">{rp(list.reduce((s, n) => s + noteTotal(n), 0))}</span></div>
          <ul className="list">{list.map((n) => <NoteRow key={n.id} note={n} />)}</ul>
        </section>
      ))}
    </>
  )
}

function NoteRow({ note }: { note: Note }) {
  const bought = note.items.filter((i) => i.bought).length
  const open = bought < note.items.length
  return (
    <li>
      <a className="row" href={href('catatan', note.id)}>
        <StoreBadge name={note.store} />
        <span className="grow">
          <strong>{note.store}</strong>
          <span className="muted">{fmtDate(note.date)}, {open ? `${bought} dari ${note.items.length} dibeli` : `${bought} barang`}</span>
        </span>
        <strong className="num">{rp(noteTotal(note))}</strong>
      </a>
    </li>
  )
}

export function NotePage({ id }: { id: string }) {
  const note = useStore().notes.find((n) => n.id === id)
  const [confirming, setConfirming] = useState(false)
  if (!note) return <NotFound message="Catatan ini tidak ada. Mungkin sudah dihapus." to={href('catatan')} />

  const patchItem = (itemId: string, patch: Partial<Item>) =>
    saveNote({ ...note, updatedAt: Date.now(), items: note.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) })
  const open = note.items.some((i) => !i.bought)
  const remove = () => {
    if (!setNotes((notes) => notes.filter((n) => n.id !== id))) return
    toast('Catatan dihapus.')
    replaceWith('catatan')
  }

  return (
    <>
      <Back to={href('catatan')}>Catatan</Back>
      <article className="receipt">
        <header><h1>{note.store}</h1><p className="muted">{fmtDate(note.date)}</p></header>
        <ul>{note.items.map((i) => <ReceiptItem key={i.id} item={i} onPatch={(p) => patchItem(i.id, p)} />)}</ul>
        <footer>
          <div className="receipt-total"><span>{open ? 'Sudah dibeli' : 'Total'}</span><strong className="num">{rp(noteTotal(note))}</strong></div>
          {open && <div className="receipt-sub muted"><span>Perkiraan semua barang</span><span className="num">{rp(noteEstimate(note))}</span></div>}
          {note.memo && <p className="memo">{note.memo}</p>}
        </footer>
      </article>
      <p className="muted">Hanya barang yang dicentang yang masuk total dan perbandingan harga.</p>
      <div className="actions">
        <a className="btn" href={href('ubah', id)}><Pencil aria-hidden />Ubah</a>
        <button type="button" className="btn danger" onClick={() => setConfirming(true)}><Trash2 aria-hidden />Hapus</button>
      </div>
      {confirming && (
        <Dialog title="Hapus catatan ini?" onClose={() => setConfirming(false)}
          actions={<button type="button" className="btn danger" onClick={remove}>Hapus catatan</button>}>
          <p>Harga dari catatan ini juga hilang dari perbandingan.</p>
        </Dialog>
      )}
    </>
  )
}

function ReceiptItem({ item, onPatch }: { item: Item; onPatch: (p: Partial<Item>) => void }) {
  const [price, setPrice] = useState(0)
  const commit = () => { if (price) onPatch({ price }) }
  return (
    <li>
      <label>
        <input type="checkbox" checked={item.bought} onChange={(e) => onPatch({ bought: e.target.checked })} />
        <span>
          <strong>{item.name}</strong>
          <span className="muted">{num(item.qty)} × {pack(item)}{item.price > 0 && `, ${rp(item.price)}`}</span>
        </span>
      </label>
      {item.price > 0
        ? <span className="num">{rp(lineTotal(item))}</span>
        : <RupiahInput className="price-fill" placeholder="Isi harga" aria-label={`Harga per kemasan ${item.name}`}
            value={price} onValue={setPrice} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />}
    </li>
  )
}
