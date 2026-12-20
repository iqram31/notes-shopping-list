import { useState } from 'react'
import { Moon, Palette, Sun } from 'lucide-react'
import { COLORS, MODES, setTheme, useTheme } from './lib/theme'
import { Dialog } from './components'

export function ThemeControls() {
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const toggleLabel = theme.dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'
  return (
    <>
      <button type="button" className="icon-btn" aria-label={toggleLabel} title={toggleLabel} onClick={() => setTheme({ mode: theme.dark ? 'light' : 'dark' })}>
        {theme.dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
      </button>
      <button type="button" className="icon-btn" aria-label="Pilih warna" title="Pilih warna" onClick={() => setOpen(true)}><Palette aria-hidden /></button>
      {open && (
        <Dialog title="Tampilan" closeLabel="Selesai" onClose={() => setOpen(false)}>
          <fieldset className="segmented three">
            <legend className="sr-only">Mode</legend>
            {MODES.map((m) => (
              <label key={m.id}><input type="radio" name="mode" checked={theme.mode === m.id} onChange={() => setTheme({ mode: m.id })} /><span>{m.label}</span></label>
            ))}
          </fieldset>
          <fieldset className="swatches">
            <legend>Warna</legend>
            {COLORS.map((c) => (
              <label key={c.id}><input type="radio" name="color" checked={theme.color === c.id} onChange={() => setTheme({ color: c.id })} /><span><i data-color={c.id} />{c.label}</span></label>
            ))}
          </fieldset>
        </Dialog>
      )}
    </>
  )
}
