import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import {
  UNITS, byNewest, cleanText, keyOf, newId, noteEstimate, parseNumber, priceIndex, priceKey, unitPrice,
  type Note, type PriceGroup, type Unit,
} from '../lib/core'
import { rp, today } from '../lib/format'
import { href, replaceWith } from '../lib/router'
import { readDraft, saveNote, useStore, writeDraft } from '../lib/store'
import { toast } from '../lib/toast'
import { NotFound, RupiahInput } from '../components'

// Angka desimal disimpan sebagai teks selama diketik, supaya "0," tidak langsung hilang.
interface Row { id: string; name: string; qty: string; size: string; unit: Unit; price: number; bought: boolean | null }
interface Draft { store: string; date: string; memo: string; plan: boolean; rows: Row[] }

const blankRow = (): Row => ({ id: newId(), name: '', qty: '1', size: '1', unit: 'pcs', price: 0, bought: null })
const decimal = (n: number) => String(n).replace('.', ',')
const values = (r: Row) => ({ ...r, qty: parseNumber(r.qty), size: parseNumber(r.size) })

const fromNote = (n?: Note): Draft => n
  ? { store: n.store, date: n.date, memo: n.memo, plan: false, rows: n.items.map((i) => ({ ...i, qty: decimal(i.qty), size: decimal(i.size) })) }
  : { store: '', date: today(), memo: '', plan: false, rows: [blankRow()] }

export function NoteFormPage({ id }: { id?: string }) {
  const note = useStore().notes.find((n) => n.id === id)
  if (id && !note) return <NotFound message="Catatan ini tidak ada. Mungkin sudah dihapus." to={href('catatan')} />
  return <NoteForm note={note} />
}

function NoteForm({ note }: { note?: Note }) {
  const { notes } = useStore()
  const draftId = note?.id ?? 'baru'
  const [restored, setRestored] = useState(() => readDraft<Draft>(draftId))
  const [form, setForm] = useState<Draft>(() => restored ?? fromNote(note))
  const [error, setError] = useState<{ field: string; message: string } | null>(null)
  const dirty = useRef(!!restored)
  const added = useRef<string | null>(null)

  useEffect(() => { if (dirty.current) writeDraft(draftId, form) }, [draftId, form])
  useEffect(() => {
    if (!added.current) return
    document.getElementById(`${added.current}-name`)?.focus()
    added.current = null
  }, [form.rows.length])
  useEffect(() => { if (error) document.getElementById(error.field)?.focus() }, [error])

  const history = useMemo(() => [...notes].sort(byNewest), [notes])
  const prices = useMemo(() => priceIndex(notes.filter((n) => n.id !== note?.id)), [notes, note?.id])
  const stores = useMemo(() => unique(history.map((n) => n.store)), [history])
  const names = useMemo(() => unique(history.flatMap((n) => n.items.map((i) => i.name))), [history])

  const update = (patch: Partial<Draft> | ((f: Draft) => Partial<Draft>)) => {
    dirty.current = true
    setForm((f) => ({ ...f, ...(typeof patch === 'function' ? patch(f) : patch) }))
  }
  const patchRow = (rowId: string, patch: Partial<Row>) =>
    update((f) => ({ rows: f.rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)) }))
  const addRow = () => {
    const row = blankRow()
    added.current = row.id
    update((f) => ({ rows: [...f.rows, row] }))
  }
  const removeRow = (rowId: string) =>
    update((f) => ({ rows: f.rows.length > 1 ? f.rows.filter((r) => r.id !== rowId) : [blankRow()] }))

  // Barang yang pernah dicatat: isi dan satuannya ikut terisi.
  const changeName = (row: Row, name: string) => {
    const known = row.size === '1' && row.unit === 'pcs' && keyOf(name)
      ? history.flatMap((n) => n.items).find((i) => keyOf(i.name) === keyOf(name)) : undefined
    patchRow(row.id, known ? { name, size: decimal(known.size), unit: known.unit } : { name })
  }

  function discard() {
    dirty.current = false
    writeDraft(draftId, null)
    setRestored(null)
    setForm(fromNote(note))
  }
  function cancel() {
    dirty.current = false
    writeDraft(draftId, null)
    replaceWith('catatan', note?.id)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const rows = form.rows.map(values).filter((r) => cleanText(r.name) || r.price)
    const fail = (field: string, message: string) => setError({ field, message })
    if (!cleanText(form.store)) return fail('store', 'Isi nama tokonya dulu.')
    if (!form.date) return fail('date', 'Isi tanggal belanjanya dulu.')
    if (!rows.length) return fail(`${form.rows[0].id}-name`, 'Tambahkan minimal satu barang.')
    for (const r of rows) {
      if (!cleanText(r.name)) return fail(`${r.id}-name`, 'Ada barang yang belum punya nama.')
      if (!r.qty) return fail(`${r.id}-qty`, `Jumlah ${r.name} harus lebih dari 0.`)
      if (!r.size) return fail(`${r.id}-size`, `Isi kemasan ${r.name} harus lebih dari 0.`)
    }
    const now = Date.now()
    // Barang baru di catatan lama: kalau catatannya masih rencana, anggap belum dibeli.
    const bought = note ? note.items.every((i) => i.bought) : !form.plan
    const saved: Note = {
      id: note?.id ?? newId(), store: cleanText(form.store), date: form.date, memo: form.memo.trim(),
      items: rows.map((r) => ({ ...r, name: cleanText(r.name), bought: r.bought ?? bought })),
      createdAt: note?.createdAt ?? now, updatedAt: now,
    }
    if (!saveNote(saved)) return
    dirty.current = false
    writeDraft(draftId, null)
    toast('Catatan disimpan.')
    replaceWith('catatan', saved.id)
  }

  const invalid = (field: string) => (error?.field === field ? { 'aria-invalid': true, 'aria-describedby': 'form-error' } : {})

  return (
    <form onSubmit={submit} noValidate>
      <h1>{note ? 'Ubah catatan' : 'Catat belanja'}</h1>
      {restored && (
        <div className="notice"><span>Melanjutkan isian yang belum disimpan.</span>
          <button type="button" className="btn small" onClick={discard}>Mulai ulang</button></div>
      )}
      <div className="field-pair">
        <div><label htmlFor="store">Toko</label>
          <input id="store" list="stores" maxLength={200} autoComplete="off" placeholder="Contoh: Indomaret" value={form.store}
            onChange={(e) => update({ store: e.target.value })} {...invalid('store')} /></div>
        <div><label htmlFor="date">Tanggal</label>
          <input id="date" type="date" value={form.date} onChange={(e) => update({ date: e.target.value })} {...invalid('date')} /></div>
      </div>
      {!note && (
        <fieldset className="segmented">
          <legend className="sr-only">Status barang</legend>
          {([[false, 'Sudah dibeli'], [true, 'Baru rencana']] as const).map(([plan, label]) => (
            <label key={label}><input type="radio" name="plan" checked={form.plan === plan} onChange={() => update({ plan })} /><span>{label}</span></label>
          ))}
        </fieldset>
      )}
      <div className="section-head"><h2>Barang</h2></div>
      <p className="muted">Contoh: 2 botol minyak 1 liter ditulis jumlah 2, isi 1, satuan L.</p>
      {form.rows.map((row) => (
        <ItemRow key={row.id} row={row} prices={prices} invalid={invalid}
          onName={(name) => changeName(row, name)} onPatch={(p) => patchRow(row.id, p)} onRemove={() => removeRow(row.id)} />
      ))}
      <button type="button" className="btn dashed" data-testid="add-row" onClick={addRow}><Plus aria-hidden />Tambah barang</button>
      <div className="memo-field"><label htmlFor="memo">Catatan tambahan (opsional)</label>
        <textarea id="memo" maxLength={2000} value={form.memo} onChange={(e) => update({ memo: e.target.value })} /></div>
      <div className="savebar">
        {error && <p className="error" id="form-error" role="alert">{error.message}</p>}
        <div>
          <span className="savebar-total"><span className="muted">Total</span><strong className="num">{rp(noteEstimate({ items: form.rows.map(values) }))}</strong></span>
          <button type="button" className="btn" onClick={cancel}>Batal</button>
          <button className="btn primary">Simpan</button>
        </div>
      </div>
      <datalist id="stores">{stores.map((s) => <option key={s} value={s} />)}</datalist>
      <datalist id="names">{names.map((s) => <option key={s} value={s} />)}</datalist>
    </form>
  )
}

function ItemRow({ row, prices, invalid, onName, onPatch, onRemove }: {
  row: Row; prices: Map<string, PriceGroup>; invalid: (field: string) => object
  onName: (name: string) => void; onPatch: (p: Partial<Row>) => void; onRemove: () => void
}) {
  const { id } = row
  const base = UNITS[row.unit].base
  const per = unitPrice(values(row))
  const best = prices.get(priceKey(row.name, row.unit))?.stores[0]
  return (
    <div className="item-card" data-testid="row">
      <div className="item-name">
        <div><label htmlFor={`${id}-name`}>Nama barang</label>
          <input id={`${id}-name`} list="names" maxLength={200} autoComplete="off" placeholder="Contoh: Minyak goreng" value={row.name}
            onChange={(e) => onName(e.target.value)} {...invalid(`${id}-name`)} /></div>
        <button type="button" className="icon-btn danger" aria-label={`Hapus ${row.name || 'barang'}`} onClick={onRemove}><Trash2 aria-hidden /></button>
      </div>
      <div className="item-fields">
        <div><label htmlFor={`${id}-qty`}>Jumlah</label>
          <input id={`${id}-qty`} inputMode="decimal" autoComplete="off" value={row.qty} onChange={(e) => onPatch({ qty: e.target.value })} {...invalid(`${id}-qty`)} /></div>
        <div><label htmlFor={`${id}-size`}>Isi</label>
          <input id={`${id}-size`} inputMode="decimal" autoComplete="off" value={row.size} onChange={(e) => onPatch({ size: e.target.value })} {...invalid(`${id}-size`)} /></div>
        <div><label htmlFor={`${id}-unit`}>Satuan</label>
          <select id={`${id}-unit`} value={row.unit} onChange={(e) => onPatch({ unit: e.target.value as Unit })}>
            {Object.keys(UNITS).map((u) => <option key={u}>{u}</option>)}
          </select></div>
        <div className="price"><label htmlFor={`${id}-price`}>Harga per kemasan (Rp)</label>
          <RupiahInput id={`${id}-price`} value={row.price} onValue={(price) => onPatch({ price })} /></div>
      </div>
      {(per !== null || best) && (
        <p className="hint">
          {per !== null && <span className="num">{rp(per)}/{base}</span>}
          {best && <span>Termurah <span className="tag">{rp(best.perUnit)}/{base}</span> di {best.store}</span>}
        </p>
      )}
    </div>
  )
}

const unique = (list: string[]) => {
  const map = new Map<string, string>()
  for (const s of list) if (!map.has(keyOf(s))) map.set(keyOf(s), s)
  return [...map.values()].sort((a, b) => a.localeCompare(b))
}
