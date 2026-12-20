import { useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { isSample } from '../lib/sample'
import { loadSample, removeSample, useStore } from '../lib/store'
import { Dialog } from '../components'

export const LoadSample = () => (
  <button type="button" className="btn" onClick={loadSample}><FlaskConical aria-hidden />Coba data contoh</button>
)

export function SampleNotice() {
  const count = useStore().notes.filter(isSample).length
  const [confirming, setConfirming] = useState(false)
  if (!count) return null
  return (
    <div className="notice">
      <span>Ada {count} catatan contoh.</span>
      <button type="button" className="btn small" onClick={() => setConfirming(true)}>Hapus contoh</button>
      {confirming && (
        <Dialog title="Hapus data contoh?" onClose={() => setConfirming(false)}
          actions={<button type="button" className="btn danger" onClick={() => { setConfirming(false); removeSample() }}>Hapus {count} catatan contoh</button>}>
          <p>Catatan contoh yang sudah diubah juga ikut terhapus. Catatan buatan sendiri tetap aman.</p>
        </Dialog>
      )}
    </div>
  )
}
