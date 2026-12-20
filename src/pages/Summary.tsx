import { useState } from 'react'
import { ChartColumn, ChevronLeft, ChevronRight } from 'lucide-react'
import { monthOf, monthStats, shiftMonth, type Spend } from '../lib/core'
import { fmtMonth, fmtMonthShort, rp, rpShort, today } from '../lib/format'
import { href } from '../lib/router'
import { useStore } from '../lib/store'
import { Empty } from '../components'

export function SummaryPage() {
  const { notes } = useStore()
  const now = monthOf(today())
  const [month, setMonth] = useState(now)

  if (!notes.length) {
    return (
      <>
        <h1>Ringkasan</h1>
        <Empty icon={<ChartColumn />} title="Belum ada pengeluaran" action={<a className="btn primary" href={href('baru')}>Catat belanja</a>}>
          Pengeluaran per bulan dan per toko muncul di sini setelah ada catatan belanja.
        </Empty>
      </>
    )
  }

  const last = notes.map((n) => monthOf(n.date)).reduce((a, b) => (a > b ? a : b), now)
  const end = month < shiftMonth(now, -5) || month > now ? month : now
  const columns = [-5, -4, -3, -2, -1, 0].map((d) => shiftMonth(end, d)).map((m) => ({ m, total: monthStats(notes, m).total }))
  const max = Math.max(1, ...columns.map((c) => c.total))
  const stats = monthStats(notes, month)
  const prev = monthStats(notes, shiftMonth(month, -1)).total
  const diff = stats.total - prev

  return (
    <>
      <h1>Ringkasan</h1>
      <section className="panel">
        <div className="month-nav">
          <button type="button" className="icon-btn" aria-label="Bulan sebelumnya" onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft aria-hidden /></button>
          <h2 aria-live="polite">{fmtMonth(month)}</h2>
          <button type="button" className="icon-btn" aria-label="Bulan berikutnya" disabled={month >= last} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight aria-hidden /></button>
        </div>
        <p className="hero" data-testid="hero">{rp(stats.total)}</p>
        <p className="muted center">{stats.trips} kali belanja{prev > 0 && (diff === 0 ? ', sama dengan bulan sebelumnya' : `, ${rp(Math.abs(diff))} ${diff > 0 ? 'lebih banyak' : 'lebih sedikit'} dari bulan sebelumnya`)}</p>
        <div className="columns" role="group" aria-label="Pengeluaran 6 bulan, pilih bulan">
          {columns.map((c) => (
            <button key={c.m} type="button" aria-pressed={c.m === month} aria-label={`${fmtMonth(c.m)}: ${rp(c.total)}`} title={`${fmtMonth(c.m)}: ${rp(c.total)}`} onClick={() => setMonth(c.m)}>
              <span className="column-plot">
                {c.m === month && <span className="num">{rpShort(c.total)}</span>}
                <i style={{ height: c.total ? Math.max(3, (c.total / max) * 116) : 0 }} />
              </span>
              <span className="column-label">{fmtMonthShort(c.m)}</span>
            </button>
          ))}
        </div>
      </section>
      {stats.trips ? (
        <div className="split">
          <section><div className="section-head"><h2>Per toko</h2></div><Bars list={stats.stores} suffix="kali belanja" /></section>
          <section><div className="section-head"><h2>Pengeluaran terbesar</h2></div><Bars list={stats.items.slice(0, 8)} suffix="kali beli" /></section>
        </div>
      ) : <p className="muted center">Tidak ada belanja di bulan ini.</p>}
    </>
  )
}

function Bars({ list, suffix }: { list: Spend[]; suffix: string }) {
  const max = list[0]?.total || 1
  return (
    <ul className="list">
      {list.map((x) => (
        <li key={x.name} className="bar-row">
          <div><strong>{x.name}</strong><span className="num">{rp(x.total)}</span></div>
          <i style={{ width: `${(x.total / max) * 100}%` }} />
          <span className="muted">{x.times} {suffix}</span>
        </li>
      ))}
    </ul>
  )
}
