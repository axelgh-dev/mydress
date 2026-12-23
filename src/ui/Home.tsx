import { useRef, useState } from 'react'
import { ITEMS } from '../data/catalog'
import { Doll } from '../doll/Doll'
import { sfx } from '../game/sound'
import { GAME_TITLE, initialProgress, PLAYER_NAME, todayKey } from '../game/state'
import { useGame } from '../game/store'
import { milestone, resetSweet, sweet } from '../game/sweet'
import { letterUnlocked, LetterView } from './Letter'
import { activeEvent } from '../game/events'
import { downloadBackup, parseBackup, restoreSweet, type ParsedBackup } from '../game/backup'
import { CoinIcon, CoinPill, Confetti, IconButton, LevelBadge, Modal } from './common'

interface Props {
  onChallenges: () => void
  onBoutique: () => void
  onFree: () => void
  onCloset: () => void
}

export function Home({ onChallenges, onBoutique, onFree, onCloset }: Props) {
  const { p, update } = useGame()
  const [settings, setSettings] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [gift, setGift] = useState<number | null>(null)
  const [reading, setReading] = useState(false)
  const ev = activeEvent()
  // copia de seguridad
  const fileRef = useRef<HTMLInputElement>(null)
  const [restore, setRestore] = useState<Extract<ParsedBackup, { ok: true }> | null>(null)
  const [backupMsg, setBackupMsg] = useState<string | null>(null)
  const onFile = async (f: File | undefined) => {
    if (!f) return
    const r = parseBackup(await f.text())
    if (fileRef.current) fileRef.current.value = ''
    if (!r.ok) { sfx.error(); setBackupMsg(r.error); return }
    sfx.tap()
    setRestore(r)
  }
  const dailyReady = p.lastDaily !== todayKey()
  const totalStars = Object.values(p.stars).reduce((a, b) => a + b, 0)

  const claim = () => {
    const y = new Date(); y.setDate(y.getDate() - 1)
    const yKey = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`
    const streak = p.lastDaily === yKey ? p.streak + 1 : 1
    const amount = (80 + Math.min(streak, 7) * 20) * (ev?.giftBonus ?? 1)
    update((s) => ({ ...s, coins: s.coins + amount, lastDaily: todayKey(), streak }))
    setGift(amount)
    sfx.coin()
    window.setTimeout(() => sfx.sparkle(), 250)
    if (streak === 3) milestone('streak3')
    else if (streak === 7) milestone('streak7')
    sweet('daily')
  }

  return (
    <div className="bg-cozy relative flex h-full flex-col overflow-hidden">
      {/* adornos flotantes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {(ev ? ['❄', '✦', '❄', '♥', '❄', '✦', '❄'] : ['♥', '✿', '✦', '♥', '✿', '✦', '♥']).map((c, i) => (
          <span key={i} className={`absolute animate-float ${ev && c === '❄' ? 'text-sky-300/80' : 'text-blush-300/70'}`} style={{ left: `${(i * 15 + 5) % 95}%`, top: `${(i * 23 + 10) % 85}%`, fontSize: 18 + (i % 3) * 10, animationDelay: `${i * 0.7}s` }}>{c}</span>
        ))}
      </div>

      <header className="safe-top safe-x relative z-10 flex items-center justify-between gap-2 pb-2 short:pb-0">
        <LevelBadge xp={p.xp} />
        <div className="flex items-center gap-2">
          <CoinPill coins={p.coins} />
          {p.letterRead && letterUnlocked(p) && <IconButton label="Leer mi carta" onClick={() => { sfx.tap(); setReading(true) }}>💌</IconButton>}
          <IconButton label="Ajustes" onClick={() => { sfx.tap(); setSettings(true) }}>⚙️</IconButton>
        </div>
      </header>

      <main className="safe-x relative z-10 mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center gap-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] wide:flex-row wide:gap-10 short:gap-6 short:pb-3">
        <div className="text-center wide:order-2 wide:flex-1 wide:text-left">
          <p className="text-sm font-semibold tracking-widest text-blush-500/80 uppercase">¡Hola, {PLAYER_NAME}! ♡</p>
          {ev && (
            <div className="mx-auto mb-1 inline-flex animate-fade-up items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-blush-600 shadow-sm ring-2 ring-blush-100 wide:mx-0">
              {ev.emoji} Evento de {ev.name}<span className="hidden sm:inline">: fondo especial, invitada en la boutique y regalo doble</span> ✨
            </div>
          )}
          <h1 className="font-script text-4xl leading-tight text-blush-500 drop-shadow-[0_3px_0_#fff] sm:text-5xl md:text-6xl short:text-4xl">{GAME_TITLE}</h1>
          <p className="mt-1 hidden text-plum/70 md:block short:hidden">Viste, combina y brilla en la pasarela. Gana monedas, desbloquea prendas y guarda tus looks favoritos.</p>

          <div className="mt-4 hidden flex-col gap-3 wide:flex wide:max-w-sm short:mt-3 short:gap-2">
            <MenuButtons p={{ dailyReady, totalStars }} onChallenges={onChallenges} onBoutique={onBoutique} served={p.boutique.served} onFree={onFree} onCloset={onCloset} onGift={claim} looks={p.looks.length} />
          </div>
        </div>

        <div className="relative min-h-0 w-full flex-1 wide:order-1 wide:h-full wide:w-auto wide:flex-none wide:basis-[42%] short:basis-[34%]">
          <div className="mx-auto aspect-[2/3] h-full max-h-full overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-[0_20px_50px_-20px_rgba(156,45,86,.55)] ring-[6px] ring-white">
            <Doll outfit={p.outfit} className="h-full" />
          </div>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-2.5 wide:hidden">
          <MenuButtons p={{ dailyReady, totalStars }} onChallenges={onChallenges} onBoutique={onBoutique} served={p.boutique.served} onFree={onFree} onCloset={onCloset} onGift={claim} looks={p.looks.length} />
        </div>
      </main>

      {reading && <LetterView surprise={false} onClose={() => setReading(false)} />}
      <Modal open={gift !== null} onClose={() => setGift(null)}>
        <Confetti count={30} />
        <div className="text-center">
          <div className="mx-auto mb-2 animate-wiggle text-6xl">🎁</div>
          <h3 className="text-xl font-bold">{ev ? `¡Regalo doble de ${ev.name}! ${ev.emoji}` : '¡Regalo del día!'}</h3>
          <p className="text-plum/70">Racha de {p.streak} {p.streak === 1 ? 'día' : 'días'} 💕</p>
          <div className="my-4 flex items-center justify-center gap-2 text-3xl font-bold text-amber-600"><CoinIcon size={36} /> +{gift}</div>
          <button className="btn-candy w-full py-3" onClick={() => setGift(null)}>¡Gracias!</button>
        </div>
      </Modal>

      <Modal open={settings} onClose={() => setSettings(false)}>
        <h3 className="mb-4 text-center text-xl font-bold">Ajustes</h3>
        <Toggle label="Efectos de sonido 🔔" value={p.sound} onChange={(v) => update((s) => ({ ...s, sound: v }))} />
        <Toggle label="Música de cajita 🎶" value={p.music} onChange={(v) => update((s) => ({ ...s, music: v }))} />
        <div className="my-4 rounded-2xl bg-blush-50 p-3 text-sm">
          <div>⭐ Estrellas: <b>{totalStars}</b></div>
          <div>👗 Colección: <b>{p.owned.length}</b> / {ITEMS.length} prendas</div>
          <div>💾 Looks guardados: <b>{p.looks.length}</b></div>
        </div>
        <div className="mb-3 rounded-2xl bg-mint/30 p-3">
          <div className="mb-1 text-sm font-bold">💾 Copia de seguridad</div>
          <p className="mb-2 text-xs text-plum/70">Guarda tu progreso en un archivo por si cambias de teléfono o se borran los datos del navegador.</p>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-candy white py-2 text-sm" onClick={() => { sfx.pop(); downloadBackup(p); setBackupMsg('Copia guardada en tus descargas 💖') }}>📥 Guardar copia</button>
            <button className="btn-candy white py-2 text-sm" onClick={() => { sfx.tap(); fileRef.current?.click() }}>📤 Restaurar copia</button>
          </div>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
          {backupMsg && <p className="mt-2 text-center text-xs font-semibold text-blush-600">{backupMsg}</p>}
        </div>
        <button className="w-full py-2 text-sm text-plum/50 underline" onClick={() => setConfirmReset(true)}>Reiniciar progreso</button>
        <button className="btn-candy mt-2 w-full py-2.5" onClick={() => setSettings(false)}>Listo</button>
      </Modal>

      <Modal open={!!restore} onClose={() => setRestore(null)}>
        {restore && (
          <div className="text-center">
            <div className="mb-2 text-5xl">📤</div>
            <h3 className="text-lg font-bold">¿Restaurar esta copia?</h3>
            <p className="my-2 text-sm text-plum/70">Del {restore.date.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}: {restore.progress.coins} monedas, {restore.progress.owned.length} prendas y {restore.progress.looks.length} looks.</p>
            <p className="mb-4 text-xs text-plum/60">Tu progreso actual se reemplazará por el de la copia.</p>
            <div className="flex gap-3">
              <button className="btn-candy white flex-1 py-2.5" onClick={() => setRestore(null)}>Cancelar</button>
              <button className="btn-candy flex-1 py-2.5" onClick={() => {
                const r = restore
                update(() => r.progress)
                restoreSweet(r.sweet)
                setRestore(null)
                setBackupMsg('¡Copia restaurada! Todo volvió a su lugar 💖')
                sfx.sparkle()
              }}>Restaurar</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)}>
        <p className="mb-4 text-center">¿Seguro? Se borrarán monedas, prendas y looks guardados.</p>
        <div className="flex gap-3">
          <button className="btn-candy white flex-1 py-2.5" onClick={() => setConfirmReset(false)}>No</button>
          <button className="btn-candy flex-1 py-2.5" onClick={() => { update(() => initialProgress()); resetSweet(); setConfirmReset(false); setSettings(false) }}>Sí, reiniciar</button>
        </div>
      </Modal>
    </div>
  )
}

function MenuButtons({ p, onChallenges, onBoutique, served, onFree, onCloset, onGift, looks }: { p: { dailyReady: boolean; totalStars: number }; onChallenges: () => void; onBoutique: () => void; served: number; onFree: () => void; onCloset: () => void; onGift: () => void; looks: number }) {
  return (
    <>
      <button className="btn-candy flex items-center justify-center gap-2 py-3.5 text-lg" onClick={() => { sfx.pop(); onChallenges() }}>
        👑 Desafíos de moda <span className="rounded-full bg-white/30 px-2 text-sm">⭐ {p.totalStars}</span>
      </button>
      <button className="btn-candy mint flex items-center justify-center gap-2 py-3 text-lg short:py-2.5" onClick={() => { sfx.pop(); onBoutique() }}>
        💐 Boutique: viste a tus clientas {served > 0 && <span className="rounded-full bg-white/30 px-2 text-sm">{served}</span>}
      </button>
      <div className="grid grid-cols-2 gap-2.5">
        <button className="btn-candy lilac py-3 short:py-2.5" onClick={() => { sfx.pop(); onFree() }}>👗 Estilo libre</button>
        <button className="btn-candy white py-3 short:py-2.5" onClick={() => { sfx.pop(); onCloset() }}>💖 Armario {looks > 0 ? `(${looks})` : ''}</button>
      </div>
      {p.dailyReady && (
        <button className="btn-candy peach animate-pulse py-2.5" onClick={onGift}>🎁 ¡Reclama tu regalo diario!</button>
      )}
    </>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => { sfx.tap(); onChange(!value) }} className="mb-2 flex w-full items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
      <span>{label}</span>
      <span className={`relative h-7 w-12 rounded-full transition ${value ? 'bg-blush-400' : 'bg-gray-200'}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${value ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
  )
}
