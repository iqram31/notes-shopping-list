import { useState } from 'react'
import { Download, Monitor, X } from 'lucide-react'
import { install, platform, useInstallState } from '../lib/install'
import { Dialog } from '../components'

type Phone = 'android' | 'ios'
const PHONES: { id: Phone; label: string }[] = [{ id: 'android', label: 'Android' }, { id: 'ios', label: 'iPhone' }]
const HIDDEN = 'catatan-belanja:badge-hidden'

/** Badge unduh aplikasi. Di HP cuma tampil untuk sistemnya sendiri, di komputer tampil dua-duanya. */
export function InstallBadges() {
  const state = useInstallState()
  const [guide, setGuide] = useState<Phone | null>(null)
  if (state === 'installed') return <p>Aplikasi sudah terpasang dan bisa dibuka tanpa internet.</p>
  const click = (phone: Phone) => {
    if (phone === 'android' && platform === 'android' && state === 'ready') void install()
    else setGuide(phone)
  }
  return (
    <>
      <div className="badges">
        {PHONES.filter((p) => platform === 'desktop' || platform === p.id).map((p) => (
          <button key={p.id} type="button" className="store-badge" onClick={() => click(p.id)}>
            <Download aria-hidden /><span><small>Download untuk</small>{p.label}</span>
          </button>
        ))}
        {platform === 'desktop' && state === 'ready' && (
          <button type="button" className="store-badge" onClick={() => void install()}>
            <Monitor aria-hidden /><span><small>Pasang di</small>Komputer ini</span>
          </button>
        )}
      </div>
      {guide && <Guide phone={guide} onClose={() => setGuide(null)} />}
    </>
  )
}

function Guide({ phone, onClose }: { phone: Phone; onClose: () => void }) {
  const url = window.location.origin + import.meta.env.BASE_URL
  const browser = phone === 'ios' ? 'Safari' : 'Chrome'
  return (
    <Dialog title={phone === 'ios' ? 'Pasang di iPhone' : 'Pasang di Android'} closeLabel="Tutup" onClose={onClose}>
      <ol className="steps">
        {platform === phone ? <li>Pastikan halaman ini dibuka di {browser}.</li> : <li>Di HP, buka <b className="url">{url}</b> lewat {browser}.</li>}
        {phone === 'ios'
          ? <><li>Tekan tombol <b>Bagikan</b>.</li><li>Pilih <b>Tambahkan ke Layar Utama</b>.</li></>
          : <><li>Tekan menu titik tiga di kanan atas.</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li></>}
      </ol>
      <p className="muted">{platform === phone && phone === 'ios'
        ? 'Sudah punya catatan? Ekspor dulu di tab Data, karena data di Safari bisa tidak ikut ke aplikasi yang dipasang.'
        : 'Catatan tidak pindah otomatis antar perangkat. Pakai ekspor dan muat file cadangan di tab Data.'}</p>
    </Dialog>
  )
}

export function InstallPromo() {
  const state = useInstallState()
  const [hidden, setHidden] = useState(() => { try { return !!localStorage.getItem(HIDDEN) } catch { return false } })
  if (hidden || state === 'installed') return null
  const hide = () => {
    setHidden(true)
    try { localStorage.setItem(HIDDEN, '1') } catch { /* muncul lagi nanti, tidak masalah */ }
  }
  return (
    <section className="promo" aria-label="Download aplikasi">
      <div><strong>Pakai sebagai aplikasi</strong>
        <button type="button" className="icon-btn" aria-label="Sembunyikan" onClick={hide}><X aria-hidden /></button></div>
      <InstallBadges />
    </section>
  )
}
