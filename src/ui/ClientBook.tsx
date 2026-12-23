import { CLIENTS, RATINGS } from '../game/clients'
import { activeEvent } from '../game/events'
import { sfx } from '../game/sound'
import { useGame } from '../game/store'
import { IconButton } from './common'

/** Libro de clientas: cada una con su mejor calificación y la foto de su mejor look. */
export function ClientBook({ onBack }: { onBack: () => void }) {
  const { p } = useGame()
  const ev = activeEvent()
  const b = p.boutique
  const list = CLIENTS.filter((c) => !c.season || c.season === ev?.id || (b.visits[c.id] ?? 0) > 0)
  const delighted = list.filter((c) => (b.best[c.id] ?? 0) >= RATINGS[0].min).length

  return (
    <div className="bg-cozy flex h-full flex-col">
      <header className="safe-top safe-x flex items-center gap-2 pb-2">
        <IconButton label="Volver" onClick={() => { sfx.tap(); onBack() }}>‹</IconButton>
        <div className="min-w-0 flex-1">
          <h1 className="font-script text-2xl text-blush-500 drop-shadow-sm">Libro de clientas</h1>
          <p className="text-xs font-semibold text-plum/60">🤩 {delighted} de {list.length} encantadas · 💐 {b.served} visitas</p>
        </div>
      </header>
      <main className="scroll-y safe-x min-h-0 flex-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {list.map((c, i) => {
            const visits = b.visits[c.id] ?? 0
            const best = b.best[c.id]
            const met = visits > 0 || best !== undefined
            const r = best !== undefined ? RATINGS.find((x) => best >= x.min) : undefined
            const thumb = b.thumbs[c.id]
            return (
              <article key={c.id} className="card-soft animate-fade-up overflow-hidden p-0" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="relative aspect-[2/3] w-full overflow-hidden" style={{ background: c.color }}>
                  {thumb ? (
                    <img src={thumb} alt={`Mejor look de ${c.name}`} className="h-full w-full object-cover object-top" />
                  ) : (
                    <div className="grid h-full w-full place-items-center">
                      <div className="text-center">
                        <div className={`text-5xl ${met ? '' : 'opacity-40 grayscale'}`}>{c.emoji}</div>
                        <div className="mt-2 text-xs font-semibold text-plum/60">{met ? 'Aún sin foto' : 'Todavía no viene'}</div>
                      </div>
                    </div>
                  )}
                  {c.season && <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-blush-600 shadow-sm">🎄 de temporada</span>}
                  {r?.id === 'excelente' && <span className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-lg shadow">🤩</span>}
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-1.5 leading-tight font-bold">
                    <span>{c.emoji}</span><span className="truncate">{met ? c.name : '???'}</span>
                  </div>
                  <div className="truncate text-xs text-plum/60">{c.role}</div>
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <span className="text-sm tracking-tight" aria-label={r ? `${r.hearts} de 5 corazones` : 'sin calificación'}>
                      {[0, 1, 2, 3, 4].map((h) => <span key={h} className={r && h < r.hearts ? 'text-blush-400' : 'text-blush-100'}>♥</span>)}
                    </span>
                    <span className="text-[11px] font-semibold text-plum/60">{visits} {visits === 1 ? 'visita' : 'visitas'}</span>
                  </div>
                  {r && <div className="mt-0.5 text-xs font-bold" style={{ color: r.color }}>Mejor: {r.label}</div>}
                </div>
              </article>
            )
          })}
        </div>
      </main>
    </div>
  )
}
