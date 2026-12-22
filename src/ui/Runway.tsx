import { useEffect, useMemo, useRef, useState } from 'react'
import { Doll } from '../doll/Doll'
import { outfitThumb } from '../doll/exportPng'
import { CHALLENGES, judgeComments, rivals, scoreOutfit, starsFor, type Challenge } from '../game/challenges'
import { sfx } from '../game/sound'
import { milestone, sweet } from '../game/sweet'
import { levelFromXp, PLAYER_NAME, type Outfit } from '../game/state'
import { useGame } from '../game/store'
import { CoinIcon, CoinPill, Confetti, Stars, Toast, useToast } from './common'

interface Props {
  outfit: Outfit
  challenge: Challenge
  onRetry: () => void
  onNext: (c: Challenge) => void
  onHome: () => void
}

type Phase = 'walk' | 'judges' | 'results'

export function Runway({ outfit, challenge, onRetry, onNext, onHome }: Props) {
  const { p, update } = useGame()
  const [phase, setPhase] = useState<Phase>('walk')
  const [shownJudges, setShownJudges] = useState(0)
  const [flash, setFlash] = useState(0)
  const [saved, setSaved] = useState(false)
  const [toast, setToast] = useToast()
  const applied = useRef(false)

  const seed = useMemo(() => Math.floor(Math.random() * 10000), [])
  const result = useMemo(() => scoreOutfit(outfit, challenge), [outfit, challenge])
  const judges = useMemo(() => judgeComments(result.total, seed), [result.total, seed])
  const chIdx = CHALLENGES.findIndex((c) => c.id === challenge.id)
  const finalScore = Math.round((judges.reduce((s, j) => s + j.score, 0) / 30) * 100 * 0.5 + result.total * 0.5)
  const stars = starsFor(finalScore)
  const ranking = useMemo(() => {
    const list = [...rivals(chIdx, seed), { name: PLAYER_NAME, emoji: '💖', score: finalScore, me: true }]
    return list.sort((a, b) => b.score - a.score)
  }, [chIdx, seed, finalScore])
  const place = ranking.findIndex((r) => 'me' in r) + 1
  const [prevStars] = useState(() => p.stars[challenge.id] ?? 0)
  const firstThree = stars === 3 && prevStars < 3
  const coins = Math.round(finalScore * 0.8) + [0, 60, 30, 15, 0][place] + (firstThree ? 80 : 0)
  const xp = finalScore
  const nextCh = CHALLENGES[chIdx + 1]

  // secuencia: pasarela → jueces → resultados
  const timers = useRef<number[]>([])
  const skip = () => {
    if (phase === 'results') return
    timers.current.forEach((t) => window.clearTimeout(t))
    setShownJudges(3)
    setPhase('results')
    sfx.fanfare()
  }
  useEffect(() => {
    const ts = timers.current
    const at = (ms: number, f: () => void) => ts.push(window.setTimeout(f, ms))
    ;[500, 1100, 1700, 2300].forEach((ms) => at(ms, () => { sfx.camera(); setFlash((f) => f + 1) }))
    at(2900, () => setPhase('judges'))
    ;[3300, 4300, 5300].forEach((ms, i) => at(ms, () => { setShownJudges(i + 1); sfx.star(i) }))
    at(6600, () => { setPhase('results'); sfx.fanfare() })
    return () => ts.forEach((t) => window.clearTimeout(t))
  }, [])

  // aplicar recompensas una sola vez
  useEffect(() => {
    if (phase !== 'results' || applied.current) return
    applied.current = true
    const before = levelFromXp(p.xp).level
    const after = levelFromXp(p.xp + xp).level
    update((s) => ({
      ...s,
      coins: s.coins + coins + (after > before ? 100 : 0),
      xp: s.xp + xp,
      stars: { ...s.stars, [challenge.id]: Math.max(s.stars[challenge.id] ?? 0, stars) },
      best: { ...s.best, [challenge.id]: Math.max(s.best[challenge.id] ?? 0, finalScore) },
    }))
    window.setTimeout(() => sfx.coin(), 400)
    if (after > before) window.setTimeout(() => setToast(`¡Subiste a nivel ${after}! +100 monedas de regalo 🎁`), 1200)
    // notitas: logros únicos primero, luego (quizá) una notita normal
    const nextStars = { ...p.stars, [challenge.id]: Math.max(p.stars[challenge.id] ?? 0, stars) }
    const prev3 = Object.values(p.stars).some((v) => v >= 3)
    if (stars >= 3 && !prev3) milestone('first3')
    if (CHALLENGES.every((c) => (nextStars[c.id] ?? 0) >= 3)) milestone('all3')
    else if (CHALLENGES.slice(0, -1).every((c) => (nextStars[c.id] ?? 0) >= 1)) milestone('allOpen')
    if (after > before) sweet('levelup')
    else sweet(stars >= 3 ? 'stars3' : 'runway')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const save = async () => {
    const thumb = await outfitThumb(outfit)
    update((s) => ({
      ...s,
      looks: [{ id: crypto.randomUUID(), name: challenge.title, date: Date.now(), outfit: structuredClone(outfit), thumb, score: finalScore, challenge: challenge.id }, ...s.looks].slice(0, 40),
    }))
    setSaved(true)
    sfx.sparkle()
    setToast('Guardado en tu armario 💖')
  }

  return (
    <div className="bg-cozy relative h-full overflow-hidden" onClick={skip}>
      {/* muñeca en la pasarela */}
      <div className={`absolute inset-0 flex items-center justify-center transition-all duration-1000 ease-out ${phase === 'results' ? 'wide:justify-start wide:pl-[8%]' : ''}`}>
        <div className="h-full max-h-full" style={{ animation: 'walkIn 2.6s cubic-bezier(.22,.8,.3,1) both' }}>
          <Doll outfit={outfit} className={`h-full transition-all duration-700 ${phase === 'results' ? 'opacity-40 wide:opacity-100' : ''}`} />
        </div>
      </div>
      {flash > 0 && <div key={flash} className="pointer-events-none absolute inset-0 bg-white" style={{ animation: 'flash .5s ease-out forwards', opacity: 0 }} />}

      <header className="safe-top safe-x absolute top-0 right-0 left-0 z-10 flex items-center justify-between">
        <div className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold shadow">{challenge.emoji} {challenge.title}</div>
        <CoinPill coins={p.coins} />
      </header>

      {phase === 'walk' && (
        <div className="absolute inset-x-0 bottom-[max(2.5rem,env(safe-area-inset-bottom))] text-center">
          <p className="font-script animate-fade-up text-3xl text-white drop-shadow-[0_2px_10px_rgba(233,124,162,.9)]">¡{PLAYER_NAME} en la pasarela!</p>
          <p className="mt-2 text-xs font-medium text-white/90 drop-shadow">toca para continuar</p>
        </div>
      )}

      {phase === 'judges' && (
        <div className="safe-bottom absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-3 sm:flex-row sm:items-end sm:justify-center short:flex-row short:items-end short:justify-center">
          {judges.slice(0, shownJudges).map((j) => (
            <div key={j.id} className="card-soft flex w-full max-w-xs animate-pop items-center gap-3 p-3 sm:w-56 sm:flex-col sm:text-center">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-3xl" style={{ background: j.color }}>{j.emoji}</div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-plum/60">{j.name}</div>
                <div className="text-sm">{j.text}</div>
              </div>
              <div className="text-3xl font-bold text-blush-500">{j.score}</div>
            </div>
          ))}
        </div>
      )}

      {phase === 'results' && (
        <>
          {stars >= 2 && <Confetti />}
          <div className="safe-top safe-bottom safe-x absolute inset-0 z-10 flex items-center justify-center wide:justify-end wide:pr-[6%]">
            <div className="card-soft compact-card scroll-y max-h-full w-full max-w-md animate-pop p-5 short:grid short:max-w-3xl short:grid-cols-2 short:items-center short:gap-5">
              <div>
              <div className="text-center">
                <div className="text-sm font-semibold text-plum/60">Puntuación final</div>
                <div className="shine-text score-big text-6xl font-bold">{finalScore}</div>
                <div className="my-2 flex justify-center"><Stars n={stars} size={38} /></div>
                <div className="text-lg font-semibold">
                  {place === 1 ? '¡Primer lugar! 👑' : place === 2 ? '¡Segundo lugar! 🥈' : place === 3 ? 'Tercer lugar 🥉' : 'Cuarto lugar… ¡la próxima será! 💪'}
                </div>
              </div>

              <ol className="my-4 space-y-1.5">
                {ranking.map((r, i) => (
                  <li key={r.name} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${'me' in r ? 'bg-blush-100 font-bold ring-2 ring-blush-300' : 'bg-white/70'}`}>
                    <span className="w-6 text-center">{['🥇', '🥈', '🥉', '4'][i]}</span>
                    <span className="text-xl">{r.emoji}</span>
                    <span className="flex-1">{r.name}</span>
                    <span className="tabular-nums">{r.score}</span>
                  </li>
                ))}
              </ol>
              </div>
              <div>

              <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
                <Bar label="Estilo" v={result.style} max={55} />
                <Bar label="Completo" v={result.complete} max={25} />
                <Bar label="Armonía" v={result.harmony + result.scene} max={25} />
              </div>
              {result.notes.length > 0 && (
                <ul className="mb-3 rounded-2xl bg-butter/60 px-4 py-2 text-sm">
                  {result.notes.map((n) => <li key={n}>💡 {n}</li>)}
                </ul>
              )}

              <div className="mb-4 flex items-center justify-center gap-4 rounded-2xl bg-amber-50 py-2 font-bold text-amber-700">
                <span className="flex items-center gap-1"><CoinIcon /> +{coins}</span>
                <span className="text-blush-500">+{xp} XP</span>
                {firstThree && <span className="text-xs">⭐ ¡Bono 3 estrellas!</span>}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button className="btn-candy white py-2.5" onClick={() => { sfx.tap(); onRetry() }}>Reintentar ↻</button>
                <button className="btn-candy lilac py-2.5" disabled={saved} onClick={() => void save()}>{saved ? 'Guardado ✓' : 'Guardar look'}</button>
                <button className="btn-candy white py-2.5" onClick={() => { sfx.tap(); onHome() }}>Menú</button>
                {nextCh && (stars >= 1 || (p.stars[challenge.id] ?? 0) >= 1) ? (
                  <button className="btn-candy py-2.5" onClick={() => { sfx.pop(); onNext(nextCh) }}>Siguiente ›</button>
                ) : (
                  <button className="btn-candy py-2.5" onClick={() => { sfx.tap(); onHome() }}>Desafíos</button>
                )}
              </div>
              </div>
            </div>
          </div>
        </>
      )}
      <Toast text={toast} />
    </div>
  )
}

function Bar({ label, v, max }: { label: string; v: number; max: number }) {
  return (
    <div>
      <div className="mb-1 font-semibold text-plum/70">{label}</div>
      <div className="h-2.5 overflow-hidden rounded-full bg-blush-100">
        <div className="h-full rounded-full bg-gradient-to-r from-blush-300 to-blush-500" style={{ width: `${Math.min(100, (v / max) * 100)}%` }} />
      </div>
    </div>
  )
}
