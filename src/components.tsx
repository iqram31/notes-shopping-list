import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { parseRupiah } from './lib/core'
import { num } from './lib/format'

export function Dialog({ title, onClose, closeLabel = 'Batal', children, actions }: {
  title: string; onClose: () => void; closeLabel?: string; children: ReactNode; actions?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!el.open) el.showModal()
    el.querySelector<HTMLElement>('input:checked')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <h2 id="dialog-title">{title}</h2>
      {children}
      <div className="dialog-actions">
        {actions}
        <button type="button" className="btn" onClick={onClose}>{closeLabel}</button>
      </div>
    </dialog>
  )
}

/** Input rupiah dengan titik ribuan; posisi kursor dijaga saat format berubah. */
export function RupiahInput({ value, onValue, ...rest }: { value: number; onValue: (n: number) => void } &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const ref = useRef<HTMLInputElement>(null)
  const digitsAfter = useRef<number | null>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    if (digitsAfter.current === null || document.activeElement !== el) return
    let pos = el.value.length
    for (let left = digitsAfter.current; left > 0 && pos > 0; pos -= 1) if (/\d/.test(el.value[pos - 1])) left -= 1
    el.setSelectionRange(pos, pos)
    digitsAfter.current = null
  })
  return (
    <input {...rest} ref={ref} inputMode="numeric" autoComplete="off" value={value ? num(value) : ''}
      onChange={(e) => {
        const el = e.target
        digitsAfter.current = el.value.slice(el.selectionEnd ?? el.value.length).replace(/\D/g, '').length
        onValue(parseRupiah(el.value))
      }} />
  )
}

export function Empty({ icon, title, children, action }: { icon: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty-icon">{icon}</span>
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  )
}

export const Back = ({ to, children }: { to: string; children: ReactNode }) => (
  <a className="back" href={to}><ChevronLeft aria-hidden />{children}</a>
)

export const StoreBadge = ({ name }: { name: string }) => (
  <span className="badge" aria-hidden>{name.split(' ').slice(0, 2).map((w) => [...w][0]).join('').toUpperCase()}</span>
)

export function NotFound({ message, to }: { message: string; to: string }) {
  return <><h1>Tidak ditemukan</h1><p>{message}</p><a className="btn" href={to}>Kembali</a></>
}
