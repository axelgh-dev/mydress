import { useState } from 'react'
import { downloadOutfit } from '../doll/exportPng'
import { CHALLENGE_BY_ID } from '../game/challenges'
import { sfx } from '../game/sound'
import { sanitizeOutfit, type SavedLook } from '../game/state'
import { useGame } from '../game/store'
import { IconButton, Modal } from './common'

export function Closet({ onBack, onWear }: { onBack: () => void; onWear: () => void }) {
  const { p, update } = useGame()
  const [sel, setSel] = useState<SavedLook | null>(null)
  const [busy, setBusy] = useState(false)

  const wear = (l: SavedLook) => {
    update((s) => ({ ...s, outfit: sanitizeOutfit(structuredClone(l.outfit)) }))
    sfx.sparkle()
    onWear()
  }
  const remove = (l: SavedLook) => {
    update((s) => ({ ...s, looks: s.looks.filter((x) => x.id !== l.id) }))
    sfx.off()
    setSel(null)
  }
  const download = async (l: SavedLook) => {
    setBusy(true)
    try { await downloadOutfit(sanitizeOutfit(l.outfit), l.name.replace(/\s+/g, '-').toLowerCase()) } finally { setBusy(false) }
  }

  return (
    <div className="bg-cozy flex h-full flex-col">
      <header className="safe-top safe-x flex items-center gap-3 pb-3">
        <IconButton label="Volver" onClick={() => { sfx.tap(); onBack() }}>‹</IconButton>
        <h1 className="font-script flex-1 text-2xl text-blush-500 sm:text-3xl">Mi armario</h1>
      </header>
      <div className="scroll-y safe-x flex-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
        {p.looks.length === 0 ? (
          <div className="mx-auto mt-16 max-w-xs text-center text-plum/70">
            <div className="mb-3 text-6xl">🪞</div>
            <p>Aún no tienes looks guardados. Crea uno en <b>Estilo libre</b> con 💾 o guarda tus mejores looks de los desafíos.</p>
          </div>
        ) : (
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {p.looks.map((l, i) => (
              <button key={l.id} onClick={() => { sfx.tap(); setSel(l) }} className="card-soft animate-fade-up overflow-hidden p-1.5 text-left transition hover:-translate-y-1" style={{ animationDelay: `${i * 30}ms` }}>
                <img src={l.thumb} alt={l.name} className="aspect-[2/3] w-full rounded-[1.1rem] object-cover" />
                <div className="px-1.5 pt-1.5 pb-0.5">
                  <div className="truncate text-sm font-semibold">{l.name}</div>
                  <div className="flex justify-between text-[11px] text-plum/60">
                    <span>{new Date(l.date).toLocaleDateString('es')}</span>
                    {l.score ? <span>⭐ {l.score}</span> : null}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!sel} onClose={() => setSel(null)}>
        {sel && (
          <div className="text-center">
            <img src={sel.thumb} alt="" className="mx-auto mb-3 aspect-[2/3] w-52 rounded-3xl object-cover shadow-lg ring-4 ring-white" />
            <h3 className="text-lg font-bold">{sel.name}</h3>
            {sel.challenge && <p className="text-sm text-plum/60">{CHALLENGE_BY_ID[sel.challenge]?.emoji} {CHALLENGE_BY_ID[sel.challenge]?.title} · {sel.score} pts</p>}
            <div className="mt-4 grid gap-2">
              <button className="btn-candy py-2.5" onClick={() => wear(sel)}>👗 Ponérmelo</button>
              <button className="btn-candy lilac py-2.5" disabled={busy} onClick={() => void download(sel)}>{busy ? 'Preparando…' : '📸 Descargar imagen'}</button>
              <button className="btn-candy white py-2.5" onClick={() => remove(sel)}>🗑️ Borrar</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
