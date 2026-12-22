import { useState } from 'react'
let ctx: AudioContext | undefined, loop: number | undefined
export const prefs = {
  volume: 55,
  sound: true,
  music: false,
  vibrate: true,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  ...JSON.parse(localStorage.getItem('prefs') || '{}'),
} as { volume: number; sound: boolean; music: boolean; vibrate: boolean; reduced: boolean }
function tone(hz: number, delay = 0, length = 0.11, volume = 0.075, kind: OscillatorType = 'sine') {
  if (!ctx) return
  const g = ctx.createGain(),
    o = ctx.createOscillator(),
    t = ctx.currentTime + delay
  o.type = kind
  o.frequency.value = hz
  o.connect(g)
  g.connect(ctx.destination)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime((volume * prefs.volume) / 100, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.00001, t + length)
  o.start(t)
  o.stop(t + length + 0.02)
}
const tunes = {
  tap: [520],
  deal: [1250, 1540, 1700],
  bet: [830, 1245],
  timer: [540],
  ok: [783, 988],
  bad: [270, 174],
  win: [392, 523, 659, 784, 1046],
  lose: [392, 370, 330, 294],
  wild: [622, 784, 932, 1174],
  event: [440, 554, 660, 880],
  final: [392, 523, 659, 784, 659, 784, 1046, 1318],
  spin: [],
}
export function sound(k: keyof typeof tunes) {
  if (prefs.vibrate && ['bad', 'win', 'bet', 'event'].includes(k)) navigator.vibrate?.(35)
  if (!prefs.sound) return
  if (k === 'spin') {
    for (let i = 0; i < 32; i++) tone(1030 - i * 9, i * 0.026 + i * i * 0.0023, 0.045, 0.09, 'triangle')
    return
  }
  tunes[k].forEach((f, i) =>
    tone(f, i * (k === 'deal' ? 0.052 : 0.12), k === 'tap' ? 0.07 : 0.32, 0.13, 'triangle'),
  )
}
function music() {
  window.clearInterval(loop)
  if (!prefs.music || !ctx) return
  let n = 0
  const tick = () => {
    const f = [146.83, 164.81, 174.61, 220][Math.floor(n / 8) % 4]
    if (n % 4 === 0) tone(f / 2, 0, 1.8, 0.036)
    tone(f * [2, 3, 2.38, 4, 3.56, 3, 2.38, 1.5][n % 8], 0.05, 1.14, 0.022)
    n++
  }
  tick()
  loop = window.setInterval(tick, 435)
}
function update() {
  document.documentElement.classList.toggle('reduced', prefs.reduced)
  music()
}
update()
document.addEventListener(
  'pointerdown',
  (e) => {
    try {
      if (!ctx) {
        ctx = new AudioContext()
        music()
      }
      if (ctx.state === 'suspended') void ctx.resume()
      if ((e.target as Element).closest('button:not(:disabled)')) sound('tap')
    } catch {
      /* audio no disponible */
    }
  },
  { passive: true },
)
export function usePrefs() {
  const [opt, set] = useState({ ...prefs })
  return [
    opt,
    (patch: Partial<typeof prefs>) => {
      Object.assign(prefs, patch)
      set({ ...prefs })
      localStorage.setItem('prefs', JSON.stringify(prefs))
      update()
    },
  ] as const
}
