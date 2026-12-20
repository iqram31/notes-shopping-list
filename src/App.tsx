import { useEffect, useRef } from 'react'
import { ChartColumn, CircleHelp, HardDriveDownload, Plus, ReceiptText, Tag } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { href, parseHash, useHash } from './lib/router'
import { useStore } from './lib/store'
import { useToast } from './lib/toast'
import { ThemeControls } from './ThemeControls'
import { DataPage } from './pages/Data'
import { GuidePage } from './pages/Guide'
import { NoteFormPage } from './pages/NoteForm'
import { NotePage, NotesPage } from './pages/Notes'
import { PricePage, PricesPage } from './pages/Prices'
import { SummaryPage } from './pages/Summary'

const TABS = [
  { page: 'catatan', label: 'Catatan', Icon: ReceiptText },
  { page: 'harga', label: 'Harga', Icon: Tag },
  { page: 'ringkasan', label: 'Ringkasan', Icon: ChartColumn },
  { page: 'data', label: 'Data', Icon: HardDriveDownload },
]

function Page({ page, arg }: { page: string; arg?: string }) {
  switch (page) {
    case 'baru': return <NoteFormPage key="baru" />
    case 'ubah': return <NoteFormPage key={arg} id={arg ?? '-'} />
    case 'harga': return arg ? <PricePage id={arg} /> : <PricesPage />
    case 'ringkasan': return <SummaryPage />
    case 'data': return <DataPage />
    case 'panduan': return <GuidePage />
    default: return arg ? <NotePage id={arg} /> : <NotesPage />
  }
}

export function App() {
  const hash = useHash()
  const { page, arg } = parseHash(hash)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    window.scrollTo(0, 0)
    if (!main.current?.contains(document.activeElement)) main.current?.focus({ preventScroll: true })
  }, [hash])

  const hasNotes = useStore().notes.length > 0
  const editing = page === 'baru' || page === 'ubah'
  return (
    <div className={editing ? 'app editing' : 'app'}>
      <nav className="nav" aria-label="Menu utama">
        <a className="brand" href={href('catatan')}><img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width="36" height="36" />Catatan Belanja</a>
        {TABS.map(({ page: p, label, Icon }) => (
          <a key={p} className="nav-link" href={href(p)} aria-current={p === page ? 'page' : undefined}><Icon aria-hidden />{label}</a>
        ))}
        <a className="nav-link nav-guide" href={href('panduan')} aria-current={page === 'panduan' ? 'page' : undefined}><CircleHelp aria-hidden />Panduan</a>
        <a className="btn primary nav-add" href={href('baru')}><Plus aria-hidden />Catat belanja</a>
        <div className="nav-theme"><ThemeControls /></div>
      </nav>
      {!editing && (
        <header className="topbar">
          <a className="brand" href={href('catatan')}><img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width="30" height="30" />Catatan Belanja</a>
          <ThemeControls />
          <a className="icon-btn" href={href('panduan')} aria-label="Panduan" title="Panduan"><CircleHelp aria-hidden /></a>
        </header>
      )}
      <main ref={main} tabIndex={-1}><Page page={page} arg={arg} /></main>
      {hasNotes && !editing && !arg && page !== 'data' && page !== 'panduan' && <a className="btn primary fab" href={href('baru')}><Plus aria-hidden />Catat belanja</a>}
      <Messages />
    </div>
  )
}

function Messages() {
  const message = useToast()
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW()
  return (
    <div className="messages">
      <div role="status">{message && <div className="toast">{message}</div>}</div>
      {needRefresh && <div className="toast">Versi baru tersedia.<button type="button" onClick={() => void updateServiceWorker(true)}>Perbarui</button></div>}
    </div>
  )
}
