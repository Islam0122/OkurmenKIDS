import React from 'react'
import {AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion'

/* Brand tokens. Greens and indigo are the LMS palette (frontend/src/index.css, --color-brand-*
 * and --color-ok-indigo-*). Gold is the public website's CTA yellow. */
export const C = {
  indigo: '#170e45',
  indigoDeep: '#0c0826',
  indigoSoft: '#27186d',
  green: '#2f8f5b',
  greenDeep: '#1f5f3c',
  mint: '#a3d3bb',
  gold: '#f6b82f',
  goldDeep: '#b7791f',
  white: '#ffffff',
  body: '#d9d4f2',
  muted: '#9d96c9',
  ink: '#202622',
}

export const FONT = 'Manrope, system-ui, sans-serif'

/* Load the product's own typeface (Manrope, shipped with frontend/) before any frame renders. */
let fontsLoaded = false
const fontHandle = delayRender('Loading Manrope')
const cyr = new FontFace('Manrope', `url(${staticFile('fonts/manrope-cyrillic-wght-normal.woff2')})`, {
  weight: '200 800',
  unicodeRange: 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
})
const lat = new FontFace('Manrope', `url(${staticFile('fonts/manrope-latin-wght-normal.woff2')})`, {
  weight: '200 800',
  unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212',
})
Promise.all([cyr.load(), lat.load()]).then((faces) => {
  faces.forEach((f) => (document.fonts as unknown as {add(face: FontFace): void}).add(f))
  fontsLoaded = true
  continueRender(fontHandle)
})
export const fontsReady = () => fontsLoaded

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Fade in at the start and out at the end of a scene (scenes share an indigo base, so this reads as a dissolve). */
export function sceneFade(frame: number, dur: number, inF = 12, outF = 12) {
  return interpolate(frame, [0, inF, dur - outF, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
}

/** 0 → 1 over `dur` frames starting at `delay`, eased out. */
export function reveal(frame: number, delay = 0, dur = 24) {
  return Easing.out(Easing.cubic)(clamp((frame - delay) / dur, 0, 1))
}

/** Keyframed camera. Each key: [frame, scale, focusX, focusY] with focus in 0..1 of the screenshot. */
export type Key = [number, number, number, number]
export function camera(frame: number, keys: Key[]) {
  if (frame <= keys[0][0]) return {s: keys[0][1], fx: keys[0][2], fy: keys[0][3]}
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, s0, x0, y0] = keys[i]
    const [f1, s1, x1, y1] = keys[i + 1]
    if (frame <= f1) {
      const t = Easing.inOut(Easing.cubic)(clamp((frame - f0) / (f1 - f0), 0, 1))
      return {s: s0 + (s1 - s0) * t, fx: x0 + (x1 - x0) * t, fy: y0 + (y1 - y0) * t}
    }
  }
  const last = keys[keys.length - 1]
  return {s: last[1], fx: last[2], fy: last[3]}
}

/** Deterministic pseudo-random so every render is identical. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function Backdrop({glow = 'green'}: {glow?: 'green' | 'gold' | 'violet'}) {
  const frame = useCurrentFrame()
  const {width, height} = useVideoConfig()
  const rnd = seeded(42)
  const particles = Array.from({length: 46}, () => ({
    x: rnd() * width,
    y: rnd() * height,
    r: 1.5 + rnd() * 3.5,
    v: 0.25 + rnd() * 0.7,
    o: 0.25 + rnd() * 0.55,
  }))
  const glowColor = glow === 'gold' ? 'rgba(246,184,47,0.22)' : glow === 'violet' ? 'rgba(124,92,255,0.25)' : 'rgba(47,143,91,0.28)'
  const drift = Math.sin(frame / 90) * 40
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -200 + drift, top: -260, width: 1000, height: 1000, borderRadius: '50%', background: `radial-gradient(closest-side, ${glowColor}, transparent)`}} />
      <div style={{position: 'absolute', right: -240 - drift, bottom: -300, width: 1100, height: 1100, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(246,184,47,0.14), transparent)'}} />
      {particles.map((p, i) => {
        const y = ((p.y - frame * p.v) % height + height) % height
        const twinkle = 0.6 + 0.4 * Math.sin(frame / 20 + i)
        return <div key={i} style={{position: 'absolute', left: p.x, top: y, width: p.r * 2, height: p.r * 2, borderRadius: '50%', background: C.white, opacity: p.o * twinkle * 0.6}} />
      })}
    </AbsoluteFill>
  )
}

export function Caption({kicker, title, sub, delay = 0, width = 640, left = 120, top, center = false}: {
  kicker?: string
  title: React.ReactNode
  sub?: React.ReactNode
  delay?: number
  width?: number
  left?: number
  top?: number
  center?: boolean
}) {
  const frame = useCurrentFrame()
  const r = reveal(frame, delay, 26)
  const style: React.CSSProperties = {
    position: 'absolute',
    left: center ? undefined : left,
    width,
    top,
    fontFamily: FONT,
    opacity: r,
    transform: `translateY(${(1 - r) * 36}px)`,
    textAlign: center ? 'center' : 'left',
    ...(center ? {left: 0, right: 0, margin: '0 auto'} : {}),
  }
  return (
    <div style={style}>
      {kicker ? (
        <div style={{fontSize: 22, fontWeight: 700, letterSpacing: 3.5, textTransform: 'uppercase', color: C.gold, marginBottom: 18}}>{kicker}</div>
      ) : null}
      <div style={{fontSize: 74, fontWeight: 800, lineHeight: 1.04, letterSpacing: -1.5, color: C.white}}>{title}</div>
      {sub ? <div style={{marginTop: 26, fontSize: 30, lineHeight: 1.4, fontWeight: 500, color: C.body}}>{sub}</div> : null}
    </div>
  )
}

/** A browser-style window around a real screenshot. `overlay` children are drawn in screenshot pixels
 * (1920×1080 space) so annotations stay locked to the UI while the camera moves. */
export function BrowserWindow({x, y, width, src, imgW, imgH, keys, overlay, bar = true, shadow = true}: {
  x: number
  y: number
  width: number
  src: string
  imgW: number
  imgH: number
  keys: Key[]
  overlay?: React.ReactNode
  bar?: boolean
  shadow?: boolean
}) {
  const frame = useCurrentFrame()
  const barH = bar ? 42 : 0
  const h = (width * imgH) / imgW
  const k = width / imgW
  const cam = camera(frame, keys)
  const tx = clamp(width / 2 - cam.fx * width * cam.s, width - width * cam.s, 0)
  const ty = clamp(h / 2 - cam.fy * h * cam.s, h - h * cam.s, 0)
  return (
    <div style={{position: 'absolute', left: x, top: y, width, height: h + barH, borderRadius: 18, overflow: 'hidden', background: '#fff', boxShadow: shadow ? '0 50px 140px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08)' : undefined}}>
      {bar ? (
        <div style={{height: barH, background: '#eef2ef', display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px'}}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />)}
          <span style={{marginLeft: 16, height: 22, flex: 1, maxWidth: 380, borderRadius: 11, background: '#fff'}} />
        </div>
      ) : null}
      <div style={{position: 'relative', width, height: h, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width, height: h, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${cam.s})`}}>
          <Img src={staticFile(src)} style={{width, height: h, display: 'block'}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: imgW, height: imgH, transformOrigin: '0 0', transform: `scale(${k})`}}>{overlay}</div>
        </div>
      </div>
    </div>
  )
}

/** Floating glass chip used for "live" numbers over the scene. */
export function Chip({x, y, children, delay = 0, bob = 0, color = C.gold}: {x: number; y: number; children: React.ReactNode; delay?: number; bob?: number; color?: string}) {
  const frame = useCurrentFrame()
  const r = reveal(frame, delay, 22)
  const dy = Math.sin((frame + delay * 3) / 26) * (bob || 0)
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translateY(${(1 - r) * 30 + dy}px) scale(${0.92 + 0.08 * r})`, opacity: r,
      fontFamily: FONT, fontSize: 26, fontWeight: 700, color: C.white, padding: '14px 22px', borderRadius: 18,
      background: 'rgba(255,255,255,0.1)', border: `1.5px solid ${color}`, backdropFilter: 'blur(10px)', boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
      whiteSpace: 'nowrap',
    }}>{children}</div>
  )
}

/** Hexagonal medal, same geometry as the LMS achievement medallions (AchievementsPage.tsx). */
export function Medal({size = 120, from, to, rim, icon, locked = false}: {size?: number; from: string; to: string; rim: string; icon: React.ReactNode; locked?: boolean}) {
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <svg viewBox="0 0 72 72" width={size} height={size} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id={`g${from.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <path d="M36 3l28.6 16.5v33L36 69 7.4 52.5v-33z" fill={rim} />
        <path d="M36 9l23.4 13.5v27L36 63 12.6 49.5v-27z" fill={`url(#g${from.slice(1)})`} />
        <path d="M36 9l23.4 13.5L36 36 12.6 22.5z" fill="#fff" opacity={0.16} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: locked ? '#9aa79f' : C.white, fontFamily: FONT, fontWeight: 800, fontSize: size * 0.28}}>{icon}</div>
    </div>
  )
}
