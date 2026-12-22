// Sonidos sintetizados con WebAudio (sin archivos): tonos de campanita suaves,
// con filtro cálido y un eco ligero para una sensación "cozy".
let ctx: AudioContext | null = null
let master: GainNode | null = null
let sfxBus: GainNode | null = null
let musicBus: GainNode | null = null
let enabled = true

function ac() {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    master = ctx.createGain()
    master.gain.value = 0.8
    // filtro cálido: quita brillos agudos
    const warm = ctx.createBiquadFilter()
    warm.type = 'lowpass'
    warm.frequency.value = 5200
    warm.Q.value = 0.4
    // eco suave
    const delay = ctx.createDelay(1)
    delay.delayTime.value = 0.23
    const fb = ctx.createGain()
    fb.gain.value = 0.22
    const wet = ctx.createGain()
    wet.gain.value = 0.18
    const damp = ctx.createBiquadFilter()
    damp.type = 'lowpass'
    damp.frequency.value = 2400
    master.connect(warm)
    warm.connect(ctx.destination)
    warm.connect(delay)
    delay.connect(damp).connect(fb).connect(delay)
    damp.connect(wet).connect(ctx.destination)
    sfxBus = ctx.createGain()
    sfxBus.connect(master)
    musicBus = ctx.createGain()
    musicBus.gain.value = 0
    musicBus.connect(master)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function setSoundEnabled(v: boolean) { enabled = v }

interface ToneOpts { type?: OscillatorType; vol?: number; delay?: number; slide?: number; attack?: number; bus?: 'sfx' | 'music' }

/** Nota tipo campanita: fundamental + armónico suave, ataque rápido y caída larga. */
function bell(freq: number, dur: number, o: ToneOpts = {}) {
  const a = ac()
  const t0 = a.currentTime + (o.delay ?? 0)
  const dest = o.bus === 'music' ? musicBus! : sfxBus!
  const vol = o.vol ?? 0.08
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.linearRampToValueAtTime(vol, t0 + (o.attack ?? 0.008))
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  g.connect(dest)
  const partials: [number, number][] = [[1, 1], [2, 0.18], [3, 0.05]]
  for (const [mult, amp] of partials) {
    const osc = a.createOscillator()
    const pg = a.createGain()
    osc.type = o.type ?? 'sine'
    osc.frequency.setValueAtTime(freq * mult, t0)
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(freq * mult * o.slide, t0 + Math.min(dur, 0.18))
    pg.gain.value = amp
    osc.connect(pg).connect(g)
    osc.start(t0)
    osc.stop(t0 + dur + 0.05)
  }
}

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12)

export const sfx = {
  tap() { if (enabled) bell(midi(84), 0.12, { vol: 0.03 }) },
  pop() { if (enabled) bell(midi(79), 0.35, { vol: 0.06, slide: 1.5 }) },
  off() { if (enabled) bell(midi(76), 0.25, { vol: 0.04, slide: 0.75 }) },
  coin() {
    if (!enabled) return
    bell(midi(88), 0.3, { vol: 0.05 })
    bell(midi(93), 0.6, { vol: 0.05, delay: 0.09 })
  },
  sparkle() {
    if (!enabled) return
    ;[84, 88, 91, 96].forEach((n, i) => bell(midi(n), 0.5, { vol: 0.035, delay: i * 0.06 }))
  },
  fanfare() {
    if (!enabled) return
    ;[72, 76, 79, 84, 79, 84, 88].forEach((n, i) => bell(midi(n), i === 6 ? 1.4 : 0.6, { vol: 0.06, delay: i * 0.13 }))
  },
  camera() {
    if (!enabled) return
    // "clic" suave de cámara: ruido muy filtrado y corto
    const a = ac()
    const b = a.createBuffer(1, Math.floor(a.sampleRate * 0.05), a.sampleRate)
    const d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
    const s = a.createBufferSource()
    const f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 1800
    const g = a.createGain()
    g.gain.value = 0.05
    s.buffer = b
    s.connect(f).connect(g).connect(sfxBus!)
    s.start()
    bell(midi(96), 0.25, { vol: 0.015, delay: 0.02 })
  },
  star(i: number) { if (enabled) bell(midi(79 + i * 4), 0.8, { vol: 0.06 }) },
  error() { if (enabled) bell(midi(64), 0.35, { vol: 0.05, slide: 0.85 }) },
  /** campanita muy suave para las notitas sorpresa */
  sweet() {
    if (!enabled) return
    ;[91, 96].forEach((n, i) => bell(midi(n), 0.9, { vol: 0.022, delay: i * 0.14 }))
  },
}

// ---------- Cajita musical ----------
// Melodía pentatónica (Do mayor) con acordes suaves. Se programa con el reloj de audio
// (planificador con anticipación), así el ritmo no se desfasa.
const BEAT = 0.42
const MELODY: [number, number][] = [
  [76, 1], [79, 1], [84, 1], [79, 1], [81, 2], [79, 2],
  [76, 1], [74, 1], [72, 1], [74, 1], [76, 3], [0, 1],
  [76, 1], [79, 1], [81, 1], [84, 1], [83, 2], [79, 2],
  [81, 1], [79, 1], [76, 1], [74, 1], [72, 3], [0, 1],
]
const CHORDS = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]] // C Am F G
const LOOP_BEATS = MELODY.reduce((s, m) => s + m[1], 0)

let musicOn = false
let timer: number | null = null
let nextLoopAt = 0

function scheduleLoop(start: number) {
  const a = ac()
  let t = start
  for (const [n, len] of MELODY) {
    if (n) bell(midi(n), len * BEAT * 2.2, { vol: 0.045, delay: t - a.currentTime, bus: 'music' })
    t += len * BEAT
  }
  const barLen = (LOOP_BEATS / 8) * BEAT
  for (let bar = 0; bar < 8; bar++) {
    const chord = CHORDS[bar % 4]
    chord.forEach((n, k) => bell(midi(n), barLen * 1.6, { vol: 0.018, attack: 0.12, delay: start + bar * barLen + k * 0.09 - a.currentTime, bus: 'music' }))
  }
}

function tick() {
  if (!musicOn) return
  const a = ac()
  // programa con 1.5 s de anticipación
  while (nextLoopAt < a.currentTime + 1.5) {
    scheduleLoop(nextLoopAt)
    nextLoopAt += LOOP_BEATS * BEAT + BEAT * 2
  }
  timer = window.setTimeout(tick, 400)
}

export function audioUnlocked() { return !!ctx && ctx.state === 'running' }

export function setMusic(on: boolean) {
  if (!on && !ctx) return
  const a = ac()
  if (on === musicOn) return
  musicOn = on
  musicBus!.gain.cancelScheduledValues(a.currentTime)
  musicBus!.gain.setTargetAtTime(on ? 0.9 : 0, a.currentTime, on ? 0.8 : 0.4)
  if (on) {
    nextLoopAt = Math.max(nextLoopAt, a.currentTime + 0.2)
    tick()
  } else if (timer) {
    window.clearTimeout(timer)
    timer = null
  }
}
