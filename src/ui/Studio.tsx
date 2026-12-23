import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { ITEM_BY_ID, ITEMS, MULTI_SLOTS, TAG_LABEL, type Item, type SlotId } from '../data/catalog'
import { EYES, HAIR, LIPS, SKIN, TINTS } from '../data/palettes'
import { bangsFor, isRasterHair, RASTER_BANGS, RASTER_HAIR } from '../data/hair'
import { BANGS, BROW_STYLES, EYE_STYLES, HAIR_STYLES, MOUTH_STYLES, SCENES, SEASONAL_SCENES } from '../doll/art'
import { activeEvent } from '../game/events'
import { Doll } from '../doll/Doll'
import { outfitThumb } from '../doll/exportPng'
import { assetUrl, backgroundLoad, browsSVG, faceSVG, hairBackSVG, hairFrontSVG, headSVG, preload, sceneSVG, scopeSvg } from '../doll/layers'
import type { Challenge } from '../game/challenges'
import { sfx } from '../game/sound'
import { milestone, sweet } from '../game/sweet'
import { clearSlot, isEquipped, toggleItem, type Outfit } from '../game/state'
import { useGame } from '../game/store'
import { CoinIcon, CoinPill, IconButton, Modal, SparkleBurst, Toast, useToast } from './common'

type Zoom = 'full' | 'face' | 'upper' | 'legs'
interface Cat { id: string; label: string; emoji: string; slot?: SlotId; slot2?: SlotId; zoom: Zoom }

const CATS: Cat[] = [
  { id: 'hair', label: 'Cabello', emoji: '💇‍♀️', zoom: 'face' },
  { id: 'face', label: 'Rostro', emoji: '😊', zoom: 'face' },
  { id: 'skin', label: 'Piel', emoji: '🎨', zoom: 'upper' },
  { id: 'top', label: 'Blusas', emoji: '👚', slot: 'top', zoom: 'upper' },
  { id: 'bottom', label: 'Faldas y pants', emoji: '👖', slot: 'bottom', zoom: 'full' },
  { id: 'dress', label: 'Vestidos', emoji: '👗', slot: 'dress', zoom: 'full' },
  { id: 'jacket', label: 'Capas', emoji: '🧥', slot: 'jacket', zoom: 'upper' },
  { id: 'underwear', label: 'Básicos', emoji: '🎀', slot: 'underwear', slot2: 'brief', zoom: 'full' },
  { id: 'socks', label: 'Medias', emoji: '🧦', slot: 'socks', zoom: 'full' },
  { id: 'shoes', label: 'Zapatos', emoji: '👠', slot: 'shoes', zoom: 'legs' },
  { id: 'accessories', label: 'Accesorios', emoji: '💍', slot: 'accessories', zoom: 'full' },
  { id: 'faceitems', label: 'Cara', emoji: '👓', slot: 'faceitems', zoom: 'face' },
  { id: 'wings', label: 'Alas', emoji: '🦋', slot: 'wings', zoom: 'full' },
  { id: 'tail', label: 'Colas', emoji: '🦊', slot: 'tail', zoom: 'full' },
  { id: 'ears', label: 'Orejas', emoji: '🧝‍♀️', slot: 'ears', zoom: 'face' },
  { id: 'horns', label: 'Cuernos', emoji: '😈', slot: 'horns', zoom: 'face' },
  { id: 'bodydecor', label: 'Arte corporal', emoji: '✨', slot: 'bodydecor', zoom: 'full' },
  { id: 'aura', label: 'Auras', emoji: '😇', slot: 'aura', zoom: 'upper' },
  { id: 'effects', label: 'Efectos', emoji: '🌸', slot: 'effects', zoom: 'full' },
  { id: 'scene', label: 'Fondos', emoji: '🏞️', zoom: 'full' },
]

const SINGLE_REMOVABLE: SlotId[] = ['top', 'bottom', 'dress', 'jacket', 'socks', 'shoes', 'wings', 'tail', 'ears', 'horns']

interface Props {
  outfit: Outfit
  setOutfit: (o: Outfit) => void
  challenge?: Challenge
  onBack: () => void
  onDone?: () => void
  /** boutique: prendas que son parte de la clienta (no se quitan) */
  locked?: string[]
  /** boutique: su piel, rostro y cabello no se cambian */
  lockIdentity?: boolean
  build?: { sx: number; sy: number }
  doneLabel?: string
}

export function Studio({ outfit, setOutfit: setOutfitRaw, challenge, onBack, onDone, locked, lockIdentity, build, doneLabel = '¡A la pasarela! ✨' }: Props) {
  // los rasgos de la clienta siempre se quedan puestos
  const setOutfit = (o: Outfit) => {
    if (!locked?.length) return setOutfitRaw(o)
    const equipped = { ...o.equipped }
    for (const id of locked) {
      const it = ITEM_BY_ID[id]
      if (!it) continue
      const cur = equipped[it.slot] ?? []
      if (!cur.includes(id)) equipped[it.slot] = MULTI_SLOTS.includes(it.slot) ? [...cur, id] : [id]
    }
    // y conservan su color (p. ej. las pecas de Marina)
    const tints = { ...o.tints }
    for (const id of locked) if (outfit.tints[id] && !tints[id]) tints[id] = outfit.tints[id]
    setOutfitRaw({ ...o, equipped, tints })
  }
  const lockedSingle = new Set((locked ?? []).map((id) => ITEM_BY_ID[id]?.slot).filter((sl) => sl && !MULTI_SLOTS.includes(sl)))
  const cats = CATS.filter((c) => !(lockIdentity && ['hair', 'face', 'skin'].includes(c.id)) && !(c.slot && lockedSingle.has(c.slot)))
  const { p, update } = useGame()
  const [cat, setCat] = useState<Cat>(() => CATS.find((c) => c.id === 'top')!)
  const [history, setHistory] = useState<Outfit[]>([])
  const [burst, setBurst] = useState(0)
  const [buying, setBuying] = useState<Item | null>(null)
  const [saving, setSaving] = useState(false)
  const [lookName, setLookName] = useState('')
  const [zoomOff, setZoomOff] = useState(false)
  const [toast, setToast] = useToast()
  // en la boutique el pedido ya se presentó al llegar la clienta
  const [briefOpen, setBriefOpen] = useState(!!challenge && !lockIdentity)
  const navRef = useRef<HTMLElement>(null)

  const owned = useMemo(() => new Set(p.owned), [p.owned])

  const commit = (o: Outfit) => {
    setHistory((h) => [...h.slice(-29), outfit])
    setOutfit(o)
  }

  const onItem = (it: Item) => {
    if (locked?.includes(it.id)) { sfx.tap(); setToast('Eso es parte de su estilo ✨'); return }
    if (!owned.has(it.id)) { sfx.tap(); setBuying(it); return }
    const was = isEquipped(outfit, it.id)
    if (was && it.slot === 'underwear') return
    commit(toggleItem(outfit, it.id))
    if (was) sfx.off()
    else { sfx.pop(); setBurst((b) => b + 1); sweet('dress') }
  }

  const buy = () => {
    if (!buying) return
    if (p.coins < buying.price) { sfx.error(); setToast('¡No te alcanzan las monedas! Gana más en los desafíos 💖'); setBuying(null); return }
    update((s) => ({ ...s, coins: s.coins - buying.price, owned: [...s.owned, buying.id] }))
    sfx.coin()
    const bought = p.owned.filter((id) => (ITEM_BY_ID[id]?.price ?? 0) > 0).length + 1
    if (bought === 1) milestone('firstBuy')
    else if (bought === 10) milestone('buy10')
    else if (bought === 30) milestone('buy30')
    sweet('buy')
    commit(toggleItem(outfit, buying.id))
    setBurst((b) => b + 1)
    setToast(`¡${buying.name} es tuyo! ✨`)
    setBuying(null)
  }

  const undo = () => {
    if (!history.length) return
    sfx.tap()
    setOutfit(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
  }

  const randomize = () => {
    sfx.sparkle()
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
    const mine = (slot: SlotId) => ITEMS.filter((i) => i.slot === slot && owned.has(i.id))
    const chance = (k: number) => Math.random() < k
    const eq: Outfit['equipped'] = { underwear: [pick(mine('underwear')).id], brief: [pick(mine('brief')).id] }
    const dresses = mine('dress')
    if (dresses.length && chance(0.3)) eq.dress = [pick(dresses).id]
    else { eq.top = [pick(mine('top')).id]; eq.bottom = [pick(mine('bottom')).id] }
    eq.shoes = [pick(mine('shoes')).id]
    if (chance(0.55)) eq.socks = [pick(mine('socks')).id]
    if (chance(0.3) && mine('jacket').length) eq.jacket = [pick(mine('jacket')).id]
    const acc = mine('accessories').sort(() => Math.random() - 0.5)
    eq.accessories = acc.slice(0, Math.floor(Math.random() * 3)).map((i) => i.id)
    for (const s of ['wings', 'ears', 'tail'] as SlotId[]) {
      const m = mine(s)
      if (m.length && chance(0.18)) eq[s] = [pick(m).id]
    }
    if (chance(0.5)) eq.faceitems = [pick(mine('faceitems')).id]
    if (lockIdentity) {
      commit({ ...outfit, equipped: eq, tints: {} })
      setBurst((b) => b + 1)
      return
    }
    commit({
      ...outfit,
      equipped: eq,
      tints: {},
      hair: (() => {
        const style = pick([...HAIR_STYLES, ...RASTER_HAIR]).id
        return { style, color: pick(HAIR), bangs: isRasterHair(style) ? pick(RASTER_BANGS).id : pick(BANGS).id }
      })(),
      face: { ...outfit.face, eyes: pick(EYE_STYLES.filter((e) => e.id !== 'guino')).id, eyeColor: pick(EYES), mouth: pick(MOUTH_STYLES).id, lipColor: pick(LIPS) },
      scene: challenge ? outfit.scene : pick(availableScenes(outfit.scene)).id,
    })
    setBurst((b) => b + 1)
  }

  const resetOutfit = () => {
    sfx.off()
    commit({ ...outfit, equipped: { underwear: ['underwear/3'] }, tints: {} })
  }

  const saveLook = async () => {
    const thumb = await outfitThumb(outfit)
    const name = lookName.trim() || `Look ${p.looks.length + 1}`
    update((s) => ({ ...s, looks: [{ id: crypto.randomUUID(), name, date: Date.now(), outfit: structuredClone(outfit), thumb }, ...s.looks].slice(0, 40) }))
    sfx.sparkle()
    setSaving(false)
    setLookName('')
    setToast('Look guardado en tu armario 💾')
    const n = p.looks.length + 1
    if (n === 1) milestone('firstLook')
    else if (n === 5) milestone('looks5')
    sweet('save')
  }

  // precarga en segundo plano las capas de la categoría abierta
  useEffect(() => {
    if (!cat.slot) return
    const list = ITEMS.filter((i) => i.slot === cat.slot && owned.has(i.id))
    let n = 0
    let h = 0
    const hasIdle = typeof window.requestIdleCallback === 'function'
    const idle = (cb: () => void) => (hasIdle ? window.requestIdleCallback(cb) : setTimeout(cb, 120))
    let stop = false
    // de una en una (descarga + decodificación), para no saturar el teléfono
    const step = () => {
      const it = list[n++]
      if (!it || stop) return
      Promise.all([backgroundLoad(assetUrl(it.src)), it.back ? backgroundLoad(assetUrl(it.back)) : null]).then(() => { if (!stop) h = idle(step) as number })
    }
    h = idle(step) as number
    return () => { stop = true; if (hasIdle) window.cancelIdleCallback(h); else clearTimeout(h) }
  }, [cat.slot, owned])

  const zoom: Zoom = zoomOff ? 'full' : cat.zoom
  const currentSlotItems = cat.slot ? outfit.equipped[cat.slot] ?? [] : []
  const tintTarget = currentSlotItems[currentSlotItems.length - 1]

  return (
    <div className="bg-cozy flex h-full flex-col wide:flex-row">
      {/* escenario */}
      <div className="relative flex min-h-0 flex-1 flex-col wide:h-full">
        <header className="safe-top safe-x z-10 flex items-center gap-2 pb-2 short:pb-1">
          <IconButton label="Volver" onClick={() => { sfx.tap(); onBack() }}>‹</IconButton>
          <div className="min-w-0 flex-1">
            {challenge ? (
              <button onClick={() => setBriefOpen(true)} className="flex max-w-full items-center gap-1.5 truncate rounded-full bg-white/85 px-3 py-1.5 text-sm font-semibold shadow ring-2 ring-blush-100">
                <span>{challenge.emoji}</span><span className="truncate">{challenge.title}</span>
              </button>
            ) : (
              <h1 className="font-script text-xl text-blush-500 drop-shadow-sm sm:text-2xl">Estilo libre</h1>
            )}
          </div>
          <CoinPill coins={p.coins} />
        </header>

        <div className="relative mx-auto flex min-h-0 w-full flex-1 items-center justify-center px-3 pb-2 wide:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="relative h-full">
            <div className="relative h-full overflow-hidden rounded-[2rem] shadow-[0_16px_40px_-16px_rgba(156,45,86,.5)] ring-4 ring-white" onDoubleClick={() => setZoomOff((z) => !z)}>
              <Doll outfit={outfit} zoom={zoom} build={build} className="h-full" />
              {burst > 0 && <SparkleBurst key={burst} y={zoom === 'face' ? 50 : 40} />}
            </div>
            {/* herramientas flotantes */}
            <div className="absolute top-3 -right-2 flex translate-x-full flex-col gap-2 sm:-right-1 sm:translate-x-1/2">
              <IconButton label="Deshacer" onClick={undo} className={history.length ? '' : 'opacity-50'}>↩️</IconButton>
              <IconButton label="Sorpréndeme" onClick={randomize}>🎲</IconButton>
              <IconButton label={zoomOff ? 'Acercar' : 'Ver completo'} onClick={() => { sfx.tap(); setZoomOff((z) => !z) }} active={zoomOff}>🔍</IconButton>
              <IconButton label="Quitar todo" onClick={resetOutfit}>🧺</IconButton>
              {!challenge && <IconButton label="Guardar look" onClick={() => { sfx.tap(); setSaving(true) }}>💾</IconButton>}
            </div>
          </div>
        </div>
        {challenge && (
          <div className="pointer-events-none fixed right-0 bottom-[max(0.9rem,env(safe-area-inset-bottom))] left-0 z-30 flex justify-center wide:hidden">
            <button onClick={() => { sfx.fanfare(); onDone?.() }} className="btn-candy pointer-events-auto px-8 py-3 text-lg">
              {doneLabel}
            </button>
          </div>
        )}
      </div>

      {/* guardarropa */}
      <aside className="flex h-[46%] min-h-[290px] flex-col rounded-t-[2rem] bg-white/80 shadow-[0_-10px_30px_-15px_rgba(156,45,86,.4)] backdrop-blur wide:h-full wide:min-h-0 wide:w-[460px] wide:rounded-none wide:rounded-l-[2rem] short:w-[56%] lg:w-[520px]">
        <nav ref={navRef} className="scroll-x fade-x md-wrap flex shrink-0 snap-x gap-2 px-3 pt-3 pb-2 md:flex-wrap md:justify-center md:gap-1.5">
          {cats.map((c) => {
            const active = c.id === cat.id
            const count = (c.slot ? (outfit.equipped[c.slot]?.length ?? 0) : 0) + (c.slot2 ? (outfit.equipped[c.slot2]?.length ?? 0) : 0)
            return (
              <button
                key={c.id}
                data-cat={c.id}
                onClick={(e) => { sfx.tap(); setCat(c); setZoomOff(false); e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }) }}
                className={`relative flex shrink-0 snap-start flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[11px] font-medium transition ${active ? 'bg-blush-400 text-white shadow-md' : 'bg-blush-50 text-plum/80 hover:bg-blush-100'}`}
              >
                <span className="text-2xl leading-none">{c.emoji}</span>
                <span className="whitespace-nowrap">{c.label}</span>
                {count > 0 && !active && <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-blush-500 px-1 text-[10px] text-white">{count}</span>}
              </button>
            )
          })}
        </nav>

        {cat.slot && tintTarget && cat.slot !== 'effects' && cat.slot !== 'aura' && (
          <div className="scroll-x fade-x flex shrink-0 items-center gap-1.5 px-3 pb-2">
            <span className="mr-1 shrink-0 text-xs font-semibold text-plum/60">Color</span>
            {TINTS.map((t) => {
              const sel = (outfit.tints[tintTarget] ?? 'orig') === t.id
              return (
                <button
                  key={t.id}
                  title={t.name}
                  onClick={() => { sfx.tap(); commit({ ...outfit, tints: { ...outfit.tints, [tintTarget]: t.id } }) }}
                  className={`h-7 w-7 shrink-0 rounded-full border-2 transition ${sel ? 'scale-110 border-blush-500 shadow-md' : 'border-white shadow-sm'}`}
                  style={{ background: t.swatch }}
                />
              )
            })}
          </div>
        )}

        <div key={cat.id} className="scroll-y min-h-0 flex-1 animate-fade-in px-3 pb-[calc(6rem+env(safe-area-inset-bottom))] wide:pb-6">
          {cat.id === 'hair' && <HairPanel outfit={outfit} commit={commit} />}
          {cat.id === 'face' && <FacePanel outfit={outfit} commit={commit} />}
          {cat.id === 'skin' && (
            <Section title="Tono de piel">
              <Swatches colors={SKIN} value={outfit.skin} onPick={(c) => commit({ ...outfit, skin: c })} big />
            </Section>
          )}
          {cat.id === 'scene' && <ScenePicker value={outfit.scene} hint={challenge?.scenes} onPick={(id) => { sfx.pop(); commit({ ...outfit, scene: id }) }} />}
          {cat.slot && (
            <Section title={cat.slot2 ? 'Arriba' : ''}>
              <ItemGrid
                slot={cat.slot}
                outfit={outfit}
                owned={owned}
                challenge={challenge}
                onItem={onItem}
                onClear={() => { sfx.off(); commit(clearSlot(outfit, cat.slot!)) }}
              />
            </Section>
          )}
          {cat.slot2 && (
            <Section title="Abajo">
              <ItemGrid slot={cat.slot2} outfit={outfit} owned={owned} challenge={challenge} onItem={onItem} onClear={() => {}} />
            </Section>
          )}
        </div>
        {challenge && (
          <div className="hidden shrink-0 justify-center border-t-2 border-blush-50 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] wide:flex short:pt-2 short:pb-2">
            <button onClick={() => { sfx.fanfare(); onDone?.() }} className="btn-candy w-full max-w-xs py-3 text-lg short:py-2 short:text-base">
              {doneLabel}
            </button>
          </div>
        )}
      </aside>

      {/* compra */}
      <Modal open={!!buying} onClose={() => setBuying(null)}>
        {buying && (
          <div className="text-center">
            <div className="checker mx-auto mb-3 h-40 w-40 overflow-hidden rounded-3xl ring-4 ring-blush-100">
              <img src={`${import.meta.env.BASE_URL}${buying.thumb}`} alt="" className="h-full w-full" />
            </div>
            <h3 className="text-xl font-bold">{buying.name}</h3>
            <div className="my-2 flex flex-wrap justify-center gap-1">
              {buying.tags.map((t) => <span key={t} className="rounded-full bg-blush-50 px-2 py-0.5 text-xs text-blush-600">{TAG_LABEL[t]}</span>)}
            </div>
            <div className="my-3 flex items-center justify-center gap-2 text-2xl font-bold text-amber-600"><CoinIcon size={30} /> {buying.price}</div>
            <div className="flex gap-3">
              <button className="btn-candy white flex-1 py-2.5" onClick={() => setBuying(null)}>Ahora no</button>
              <button className="btn-candy flex-1 py-2.5" onClick={buy} disabled={p.coins < buying.price}>Comprar</button>
            </div>
            {p.coins < buying.price && <p className="mt-3 text-sm text-plum/70">Te faltan {buying.price - p.coins} monedas. ¡Juega desafíos para ganar más!</p>}
          </div>
        )}
      </Modal>

      {/* guardar */}
      <Modal open={saving} onClose={() => setSaving(false)}>
        <h3 className="mb-3 text-center text-xl font-bold">Guardar look 💖</h3>
        <input
          autoFocus
          value={lookName}
          onChange={(e) => setLookName(e.target.value)}
          placeholder={`Look ${p.looks.length + 1}`}
          maxLength={28}
          className="mb-4 w-full rounded-2xl border-2 border-blush-200 bg-white px-4 py-2.5 outline-none focus:border-blush-400"
          onKeyDown={(e) => e.key === 'Enter' && void saveLook()}
        />
        <div className="flex gap-3">
          <button className="btn-candy white flex-1 py-2.5" onClick={() => setSaving(false)}>Cancelar</button>
          <button className="btn-candy flex-1 py-2.5" onClick={() => void saveLook()}>Guardar</button>
        </div>
      </Modal>

      {/* tema del desafío */}
      <Modal open={briefOpen && !!challenge} onClose={() => setBriefOpen(false)}>
        {challenge && (
          <div className="text-center">
            <div className="mx-auto mb-2 grid h-20 w-20 animate-float place-items-center rounded-full text-5xl" style={{ background: challenge.color }}>{challenge.emoji}</div>
            <h3 className="text-xl font-bold">{challenge.title}</h3>
            <p className="my-2 text-plum/80">{challenge.blurb}</p>
            <p className="text-sm font-semibold text-plum/70">Los jueces buscan:</p>
            <div className="my-2 flex flex-wrap justify-center gap-1.5">
              {challenge.tags.map((t, i) => <span key={t} className={`rounded-full px-3 py-1 text-sm font-semibold ${i === 0 ? 'bg-blush-400 text-white' : 'bg-blush-100 text-blush-700'}`}>{TAG_LABEL[t]}</span>)}
            </div>
            <p className="mb-4 text-xs text-plum/60">💡 Las prendas con corazón combinan con el tema. ¡No olvides el fondo!</p>
            <button className="btn-candy w-full py-3" onClick={() => { sfx.pop(); setBriefOpen(false) }}>¡A vestirse!</button>
          </div>
        )}
      </Modal>
      <Toast text={toast} />
    </div>
  )
}

function ItemGrid({ slot, outfit, owned, challenge, onItem, onClear }: {
  slot: SlotId; outfit: Outfit; owned: Set<string>; challenge?: Challenge; onItem: (i: Item) => void; onClear: () => void
}) {
  const items = useMemo(() => {
    const list = ITEMS.filter((i) => i.slot === slot)
    // poseídas primero, luego por precio
    return [...list].sort((a, b) => Number(owned.has(b.id)) - Number(owned.has(a.id)) || a.price - b.price)
  }, [slot, owned])
  const eq = outfit.equipped[slot] ?? []
  const removable = SINGLE_REMOVABLE.includes(slot) || (slot !== 'underwear' && slot !== 'brief' && eq.length > 0)
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5">
      {removable && (
        <button onClick={onClear} className={`grid aspect-square place-items-center rounded-2xl border-2 border-dashed text-plum/50 transition hover:bg-blush-50 ${eq.length === 0 ? 'border-blush-400 bg-blush-50' : 'border-blush-200'}`}>
          <div className="text-center text-xs font-medium"><div className="text-2xl">⊘</div>Nada</div>
        </button>
      )}
      {items.map((it) => {
        const on = eq.includes(it.id)
        const mine = owned.has(it.id)
        const match = challenge && it.tags.some((t) => challenge.tags.includes(t))
        return (
          <button
            key={it.id}
            title={it.name}
            onPointerDown={() => { if (mine) { preload(assetUrl(it.src)); if (it.back) preload(assetUrl(it.back)) } }}
            onClick={() => onItem(it)}
            className={`checker group relative aspect-square overflow-hidden rounded-2xl ring-[3px] transition active:scale-95 ${on ? 'ring-blush-400 shadow-lg' : 'ring-blush-100 hover:ring-blush-200'}`}
          >
            <Thumb src={`${import.meta.env.BASE_URL}${it.thumb}`} alt={it.name} dim={!mine} style={on && outfit.tints[it.id] && outfit.tints[it.id] !== 'orig' ? { filter: TINTS.find((t) => t.id === outfit.tints[it.id])?.filter } : undefined} />
            {on && <span className="absolute top-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-blush-500 text-[11px] text-white shadow">✓</span>}
            {match && <span className="absolute top-1 left-1 text-xs drop-shadow">💗</span>}
            {!mine && (
              <span className="absolute inset-x-1 bottom-1 flex items-center justify-center gap-0.5 rounded-full bg-white/95 py-0.5 text-[11px] font-bold text-amber-700 shadow">
                <CoinIcon size={13} />{it.price}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-4">
      {title && <h3 className="mb-2 text-sm font-bold tracking-wide text-plum/70">{title}</h3>}
      {children}
    </section>
  )
}

function Swatches({ colors, value, onPick, big = false }: { colors: string[]; value: string; onPick: (c: string) => void; big?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button
          key={c}
          onClick={() => { sfx.tap(); onPick(c) }}
          className={`${big ? 'h-11 w-11' : 'h-8 w-8'} rounded-full border-[3px] transition ${value === c ? 'scale-110 border-blush-500 shadow-md' : 'border-white shadow-sm'}`}
          style={{ background: c }}
          aria-label={c}
        />
      ))}
    </div>
  )
}

function Chips<T extends { id: string; name: string }>({ list, value, onPick }: { list: T[]; value: string; onPick: (id: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((x) => (
        <button key={x.id} onClick={() => { sfx.tap(); onPick(x.id) }} className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${value === x.id ? 'bg-blush-400 text-white shadow' : 'bg-blush-50 text-plum/80 hover:bg-blush-100'}`}>
          {x.name}
        </button>
      ))}
    </div>
  )
}

const MiniSvg = memo(function MiniSvg({ svg, viewBox, active, onClick, label, id }: { svg: string; viewBox: string; active: boolean; onClick: () => void; label: string; id: string }) {
  return (
    <button onClick={onClick} className={`overflow-hidden rounded-2xl bg-gradient-to-b from-blush-50 to-white ring-[3px] transition active:scale-95 ${active ? 'ring-blush-400 shadow-md' : 'ring-blush-100'}`}>
      <svg viewBox={viewBox} className="block aspect-square w-full" dangerouslySetInnerHTML={{ __html: scopeSvg(svg, id) }} />
      <div className="truncate px-1 pb-1 text-[11px] font-medium">{label}</div>
    </button>
  )
}, (a, b) => a.svg === b.svg && a.active === b.active && a.viewBox === b.viewBox)

function HairPanel({ outfit, commit }: { outfit: Outfit; commit: (o: Outfit) => void }) {
  const h = outfit.hair
  const raster = isRasterHair(h.style)
  const headFor = (style: string) =>
    hairBackSVG({ ...h, style, bangs: bangsFor(style, h.bangs) }) + headSVG(outfit.skin) + faceSVG(outfit.face, outfit.skin, h.color) +
    browsSVG(outfit.face, h.color) + hairFrontSVG({ ...h, style, bangs: bangsFor(style, h.bangs) }) + `<g opacity="0.35">${browsSVG(outfit.face, h.color)}</g>`
  const setStyle = (style: string) => { sfx.pop(); commit({ ...outfit, hair: { ...h, style, bangs: bangsFor(style, h.bangs) } }) }
  return (
    <>
      <Section title="Peinado">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {HAIR_STYLES.map((s) => (
            <MiniSvg key={s.id} id={`hs${s.id}`} svg={headFor(s.id)} viewBox="290 165 220 220" label={s.name} active={h.style === s.id} onClick={() => setStyle(s.id)} />
          ))}
          {RASTER_HAIR.map((s) => (
            <HeadPreview key={s.id} outfit={outfit} hair={{ ...h, style: s.id, bangs: bangsFor(s.id, h.bangs) }} label={s.name} active={h.style === s.id} onClick={() => setStyle(s.id)} />
          ))}
        </div>
      </Section>
      <Section title="Flequillo">
        {raster ? (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-4 lg:grid-cols-6">
            {RASTER_BANGS.map((b) => (
              <HeadPreview key={b.id} outfit={outfit} hair={{ ...h, bangs: b.id }} label={b.name} active={h.bangs === b.id} onClick={() => { sfx.pop(); commit({ ...outfit, hair: { ...h, bangs: b.id } }) }} />
            ))}
          </div>
        ) : (
          <Chips list={BANGS} value={h.bangs} onPick={(id) => commit({ ...outfit, hair: { ...h, bangs: id } })} />
        )}
      </Section>
      <Section title="Color de cabello">
        <Swatches colors={HAIR} value={h.color} onPick={(c) => commit({ ...outfit, hair: { ...h, color: c } })} />
      </Section>
    </>
  )
}

/** Capa de cabello teñida, recortada a la cabeza (máscara + sombreado). */
function TintCrop({ file, color }: { file: string; color: string }) {
  const m = assetUrl(`thumbs/x-hair/${file}-m.webp`)
  return (
    <div className="absolute inset-0" style={{ isolation: 'isolate' }}>
      <div className="absolute inset-0" style={{ WebkitMaskImage: `url(${m})`, maskImage: `url(${m})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', backgroundColor: color }} />
      <img src={assetUrl(`thumbs/x-hair/${file}-s.webp`)} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full" style={{ mixBlendMode: 'multiply' }} />
    </div>
  )
}

/** Miniatura ligera de un peinado de imagen: cabeza en SVG + recortes teñidos. */
const HeadPreview = memo(function HeadPreview({ outfit, hair, label, active, onClick }: { outfit: Outfit; hair: Outfit['hair']; label: string; active: boolean; onClick: () => void }) {
  const n = hair.style.slice(1)
  const bn = hair.bangs.slice(1)
  const brows = browsSVG(outfit.face, hair.color)
  const head = headSVG(outfit.skin) + faceSVG(outfit.face, outfit.skin, hair.color)
  const id = `hp${hair.style}${hair.bangs}`
  return (
    <button onClick={onClick} className={`overflow-hidden rounded-2xl bg-gradient-to-b from-blush-50 to-white ring-[3px] transition active:scale-95 ${active ? 'ring-blush-400 shadow-md' : 'ring-blush-100'}`}>
      <div className="relative aspect-square w-full">
        <TintCrop file={`${n}b`} color={hair.color} />
        <svg viewBox="290 165 220 220" className="absolute inset-0 h-full w-full" dangerouslySetInnerHTML={{ __html: scopeSvg(head, id) }} />
        <TintCrop file={`${n}a`} color={hair.color} />
        <svg viewBox="290 165 220 220" className="absolute inset-0 h-full w-full" dangerouslySetInnerHTML={{ __html: brows }} />
        {bn !== '0' && <TintCrop file={`f${bn}`} color={hair.color} />}
      </div>
      <div className="truncate px-1 pb-1 text-[11px] font-medium">{label}</div>
    </button>
  )
}, (a, b) => a.active === b.active && a.label === b.label && a.hair.style === b.hair.style && a.hair.bangs === b.hair.bangs && a.hair.color === b.hair.color && a.outfit.skin === b.outfit.skin && a.outfit.face === b.outfit.face)

function FacePanel({ outfit, commit }: { outfit: Outfit; commit: (o: Outfit) => void }) {
  const f = outfit.face
  const set = (patch: Partial<Outfit['face']>) => commit({ ...outfit, face: { ...f, ...patch } })
  return (
    <>
      <Section title="Ojos">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-4 lg:grid-cols-6">
          {EYE_STYLES.map((e) => (
            <MiniSvg key={e.id} id={`ey${e.id}`} svg={headSVG(outfit.skin) + faceSVG({ ...f, eyes: e.id }, outfit.skin, outfit.hair.color) + browsSVG(f, outfit.hair.color)} viewBox="352 268 96 48" label={e.name} active={f.eyes === e.id} onClick={() => { sfx.pop(); set({ eyes: e.id }) }} />
          ))}
        </div>
      </Section>
      <Section title="Color de ojos">
        <Swatches colors={EYES} value={f.eyeColor} onPick={(c) => set({ eyeColor: c })} />
      </Section>
      <Section title="Pestañas">
        <Chips list={[{ id: 'si', name: 'Largas ✨' }, { id: 'no', name: 'Naturales' }]} value={f.lashes ? 'si' : 'no'} onPick={(id) => set({ lashes: id === 'si' })} />
      </Section>
      <Section title="Cejas">
        <Chips list={BROW_STYLES} value={f.brows} onPick={(id) => set({ brows: id })} />
      </Section>
      <Section title="Boca">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-4 lg:grid-cols-6">
          {MOUTH_STYLES.map((m) => (
            <MiniSvg key={m.id} id={`mo${m.id}`} svg={headSVG(outfit.skin) + faceSVG({ ...f, mouth: m.id }, outfit.skin, outfit.hair.color)} viewBox="376 306 48 32" label={m.name} active={f.mouth === m.id} onClick={() => { sfx.pop(); set({ mouth: m.id }) }} />
          ))}
        </div>
      </Section>
      <Section title="Labial">
        <Swatches colors={LIPS} value={f.lipColor} onPick={(c) => set({ lipColor: c })} />
      </Section>
      <Section title="Rubor">
        <input type="range" min={0} max={1} step={0.05} value={f.blush} onChange={(e) => set({ blush: Number(e.target.value) })} className="w-full accent-blush-400" />
      </Section>
    </>
  )
}

/** Miniatura que aparece con un fundido suave al cargar. */
function Thumb({ src, alt, dim, style }: { src: string; alt: string; dim?: boolean; style?: React.CSSProperties }) {
  const [ok, setOk] = useState(false)
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onLoad={() => setOk(true)}
      className={`h-full w-full transition duration-300 ease-out group-hover:scale-105 ${ok ? (dim ? 'opacity-55 saturate-50' : 'opacity-100') : 'scale-90 opacity-0'}`}
      style={style}
    />
  )
}

/** Fondos que se ofrecen hoy: los de temporada solo durante su evento (o si ya estaba puesto). */
function availableScenes(current?: string) {
  const ev = activeEvent()
  return SCENES.filter((s) => !SEASONAL_SCENES.has(s.id) || ev?.scene === s.id || current === s.id)
}

const ScenePicker = memo(function ScenePicker({ value, hint, onPick }: { value: string; hint?: string[]; onPick: (id: string) => void }) {
  const ev = activeEvent()
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {availableScenes(value).map((s) => (
        <button key={s.id} onClick={() => onPick(s.id)} className={`overflow-hidden rounded-2xl ring-4 transition duration-300 active:scale-95 ${value === s.id ? 'ring-blush-300 shadow-md' : 'ring-transparent hover:ring-blush-100'}`}>
          <SceneThumb id={s.id} />
          <div className="bg-white py-1 text-[11px] font-medium">{SEASONAL_SCENES.has(s.id) && ev ? `${ev.emoji} ` : ''}{s.name}{hint?.includes(s.id) ? ' 💡' : ''}</div>
        </button>
      ))}
    </div>
  )
}, (a, b) => a.value === b.value && a.hint === b.hint)

const SceneThumb = memo(function SceneThumb({ id }: { id: string }) {
  const html = useMemo(() => scopeSvg(sceneSVG(id), `sc${id}`), [id])
  return <svg viewBox="0 0 800 1200" className="block aspect-[2/3] w-full" dangerouslySetInnerHTML={{ __html: html }} />
})
