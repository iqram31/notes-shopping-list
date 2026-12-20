import { useMemo, useState, type FormEvent } from 'react'
import { Search, Tag } from 'lucide-react'
import { cleanText, keyOf, priceIndex, renameItem, type PriceGroup } from '../lib/core'
import { fmtDate, num, pack, rp } from '../lib/format'
import { href, replaceWith } from '../lib/router'
import { setNotes, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { Back, Empty, NotFound } from '../components'

export function PricesPage() {
  const { notes } = useStore()
  const [query, setQuery] = useState('')
  const groups = useMemo(() => [...priceIndex(notes).values()].sort((a, b) => a.name.localeCompare(b.name)), [notes])
  const found = groups.filter((g) => keyOf(g.name).includes(keyOf(query)))

  return (
    <>
      <h1>Perbandingan harga</h1>
      {!groups.length ? (
        <Empty icon={<Tag />} title="Belum ada harga" action={<a className="btn primary" href={href('baru')}>Catat belanja</a>}>
          Catat barang yang sama dari dua toko berbeda, nanti kelihatan mana yang lebih murah.
        </Empty>
      ) : (
        <>
          <div className="search"><Search aria-hidden />
            <input type="search" aria-label="Cari barang" placeholder="Cari barang" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
          {found.length ? <ul className="list">{found.map((g) => <PriceRow key={g.key} group={g} />)}</ul>
            : <p className="muted">Tidak ada barang yang cocok dengan "{query}".</p>}
        </>
      )}
    </>
  )
}

function PriceRow({ group: g }: { group: PriceGroup }) {
  const best = g.stores[0]
  const compared = g.stores.length > 1
  return (
    <li>
      <a className="row" href={href('harga', g.key)}>
        <span className="grow"><strong>{g.name}</strong>
          <span className="muted">{compared ? `Termurah di ${best.store}, dari ${g.stores.length} toko` : `Baru dicatat di ${best.store}`}</span></span>
        <span className={compared ? 'tag' : 'num'}>{rp(best.perUnit)}/{g.base}</span>
      </a>
    </li>
  )
}

export function PricePage({ id }: { id: string }) {
  const { notes } = useStore()
  const g = useMemo(() => priceIndex(notes).get(id), [notes, id])
  if (!g) return <NotFound message="Belum ada harga untuk barang ini." to={href('harga')} />
  const best = g.stores[0]
  return (
    <>
      <Back to={href('harga')}>Harga</Back>
      <h1>{g.name}</h1>
      <div className="shelf-label">
        <span>{g.stores.length > 1 ? 'Paling murah di' : 'Baru tercatat di'} <b>{best.store}</b></span>
        <strong>{rp(best.perUnit)}<small>/{g.base}</small></strong>
        <span>{rp(best.price)} isi {pack(best)}, {fmtDate(best.date)}</span>
      </div>
      <div className="section-head"><h2>Harga terakhir per toko</h2></div>
      <ul className="list">
        {g.stores.map((s) => {
          const diff = s.perUnit - best.perUnit
          return (
            <li key={keyOf(s.store)} className="row">
              <span className="grow"><strong>{s.store}</strong><span className="muted">{rp(s.price)} isi {pack(s)}, {fmtDate(s.date)}</span></span>
              <span className="right"><strong className="num">{rp(s.perUnit)}/{g.base}</strong>
                {diff >= 0.5 && <span className="muted num">+{rp(diff)} ({num(Math.round((diff / best.perUnit) * 100))}%)</span>}</span>
            </li>
          )
        })}
      </ul>
      <div className="section-head"><h2>Riwayat harga</h2></div>
      <ul className="list">
        {g.entries.map((e, k) => (
          <li key={k}><a className="row" href={href('catatan', e.noteId)}>
            <span className="grow"><strong>{fmtDate(e.date)}</strong><span className="muted">{e.store}, {rp(e.price)} isi {pack(e)}</span></span>
            <span className="num">{rp(e.perUnit)}/{g.base}</span></a></li>
        ))}
      </ul>
      <Rename key={g.key} group={g} />
    </>
  )
}

function Rename({ group }: { group: PriceGroup }) {
  const [name, setName] = useState(group.name)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = cleanText(name)
    if (!next || next === group.name || !setNotes((notes) => renameItem(notes, group.name, next, Date.now()))) return
    toast('Nama barang diganti.')
    replaceWith('harga', `${keyOf(next)}|${group.base}`)
  }
  return (
    <form className="rename" onSubmit={submit}>
      <h2>Ganti nama barang</h2>
      <p className="muted">Barang yang sama tercatat dengan dua nama? Samakan namanya supaya harganya tergabung.</p>
      <div><input aria-label="Nama barang" maxLength={200} autoComplete="off" required value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn">Simpan</button></div>
    </form>
  )
}
