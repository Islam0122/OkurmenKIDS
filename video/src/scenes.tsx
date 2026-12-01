import React from 'react'
import {AbsoluteFill, Img, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion'
import {BrowserWindow, Backdrop, C, Caption, Chip, FONT, Medal, clamp, reveal, sceneFade} from './lib'

/* Every screenshot below is a real capture of the product (see scripts/capture*.mjs).
 * All on-screen Russian copy is copied from the codebase. Overlays marked "concept"
 * are motion graphics, not features of the product. */

const WIN = {x: 820, y: 228, width: 1040}

/** Coordinates of real UI elements in the 1920×1080 captures (measured from the screenshots). */
const LOGIN = {user: {x: 795, y: 558, w: 316, h: 40}, pass: {x: 795, y: 640, w: 316, h: 40}, btn: {x: 795, y: 696, w: 316, h: 40}}
const PROFILE = {child: {x: 726, y: 157, w: 726, h: 81}, lang: {x: 722, y: 335, w: 200, h: 44}, password: {x: 706, y: 417, w: 766, h: 424}}

function Box({r, color = C.gold, opacity = 1, pad = 6}: {r: {x: number; y: number; w: number; h: number}; color?: string; opacity?: number; pad?: number}) {
  return (
    <div style={{
      position: 'absolute', left: r.x - pad, top: r.y - pad, width: r.w + pad * 2, height: r.h + pad * 2,
      border: `4px solid ${color}`, borderRadius: 16, opacity, boxShadow: `0 0 0 6px ${color}33, 0 0 40px ${color}55`,
    }} />
  )
}

/* ---------- 1. First impression: 0–5 s ---------- */
export function SceneWelcome({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const logo = reveal(frame, 0, 30)
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="green" />
      <div style={{position: 'absolute', left: 120, top: 96, opacity: logo, transform: `translateY(${(1 - logo) * 20}px)`, display: 'flex', alignItems: 'center', gap: 18}}>
        <Img src={staticFile('logo.png')} style={{width: 96, height: 96, borderRadius: '50%'}} />
        <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: C.white, letterSpacing: 0.5}}>
          Okurmen<span style={{color: C.gold}}>KIDS</span>
        </div>
      </div>
      <Caption
        kicker="IT-академия для детей 9–15 лет"
        title={<>Welcome to<br />OkurmenKids!</>}
        sub={<>Your future starts with one click.<br /><span style={{color: C.mint}}>Будущее начинается с первой строки кода</span></>}
        delay={8}
        top={300}
      />
      <BrowserWindow x={WIN.x} y={300} width={WIN.width} src="shots/site-hero.png" imgW={1920} imgH={830} keys={[[0, 1.0, 0.5, 0.45], [dur, 1.12, 0.5, 0.35]]} />
    </AbsoluteFill>
  )
}

/* ---------- 2. Start: 5–10 s  (real login, one shared entry for every role) ---------- */
export function SceneLogin({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const typed = (s: string, start: number, every: number) => s.slice(0, clamp(Math.floor((frame - start) / every), 0, s.length))
  const pressT = interpolate(frame, [100, 106, 116], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
  const ringT = clamp((frame - 100) / 26, 0, 1)
  const cursorT = Easing.inOut(Easing.cubic)(clamp((frame - 56) / 40, 0, 1))
  const cx = 1330 + (LOGIN.btn.x + LOGIN.btn.w / 2 - 1330) * cursorT
  const cy = 300 + (LOGIN.btn.y + LOGIN.btn.h / 2 - 300) * cursorT
  const overlay = (
    <>
      <div style={{position: 'absolute', left: LOGIN.user.x + 40, top: LOGIN.user.y + 9, fontFamily: FONT, fontSize: 20, fontWeight: 600, color: C.ink}}>{typed('amina.k', 16, 3)}</div>
      <div style={{position: 'absolute', left: LOGIN.pass.x + 40, top: LOGIN.pass.y + 12, fontFamily: FONT, fontSize: 22, color: C.ink, letterSpacing: 2}}>{'•'.repeat(Math.floor(clamp((frame - 44) / 2.4, 0, 10)))}</div>
      <div style={{position: 'absolute', left: LOGIN.btn.x, top: LOGIN.btn.y, width: LOGIN.btn.w, height: LOGIN.btn.h, borderRadius: 10, background: 'rgba(255,255,255,0.18)', transform: `scale(${1 - pressT * 0.03})`}} />
      <div style={{position: 'absolute', left: LOGIN.btn.x + LOGIN.btn.w / 2 - 60 - 40 * ringT, top: LOGIN.btn.y + LOGIN.btn.h / 2 - 60 - 40 * ringT, width: 120 * (0.4 + 0.6 * ringT), height: 120 * (0.4 + 0.6 * ringT), borderRadius: '50%', border: `4px solid ${C.gold}`, opacity: 1 - ringT}} />
      <svg style={{position: 'absolute', left: cx - 4, top: cy - 4, width: 40, height: 40, opacity: frame > 56 ? 1 : 0}} viewBox="0 0 24 24">
        <path d="M3 2l16 9-7 2-3 7z" fill={C.white} stroke={C.ink} strokeWidth={1.2} />
      </svg>
    </>
  )
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="green" />
      <Caption kicker="Вход в кабинет" title={<>Один вход.<br />Твой кабинет.</>} sub="Логин и пароль из академии. Каждый пользователь попадает в свой раздел: ученик, родитель или тренер." delay={6} top={300} />
      <BrowserWindow x={WIN.x} y={WIN.y - 10} width={WIN.width} src="shots/login.png" imgW={1920} imgH={1080} keys={[[0, 1, 0.5, 0.5], [40, 2.0, 0.5, 0.56], [dur, 2.0, 0.5, 0.56]]} overlay={overlay} />
    </AbsoluteFill>
  )
}

/* ---------- 3. Meet your profile: 10–17 s ---------- */
export function SceneProfile({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const hl = reveal(frame, 40, 20)
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="violet" />
      <Caption kicker="Профиль ученика" title={<>Твой кабинет<br />в одном месте</>} sub="Имя, группа, филиал и дата начала учёбы. Аватар собирается из инициалов." delay={6} top={300} />
      <BrowserWindow
        x={WIN.x} y={WIN.y} width={WIN.width} src="shots/profile-viewport.png" imgW={1920} imgH={1080}
        keys={[[0, 1, 0.5, 0.5], [70, 1.9, 0.57, 0.2], [dur, 1.9, 0.57, 0.2]]}
        overlay={<Box r={PROFILE.child} opacity={hl} pad={8} />}
      />
      <Chip x={120} y={700} delay={60} bob={6}>Группа · Python · Группа 2</Chip>
      <Chip x={120} y={780} delay={80} bob={6} color={C.mint}>Филиал · Бишкек</Chip>
    </AbsoluteFill>
  )
}

/* ---------- 4. Simple, safe access: 17–24 s ---------- */
export function SceneSecurity({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const pulse = 0.55 + 0.45 * Math.sin(frame / 8)
  const pw = reveal(frame, 100, 24)
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="green" />
      <Caption kicker="Безопасность" title={<>Пароль под<br />контролем</>} sub="Смена пароля прямо в кабинете. Интерфейс на русском и кыргызском языках." delay={6} top={300} />
      <BrowserWindow
        x={WIN.x} y={WIN.y} width={WIN.width} src="shots/profile-viewport.png" imgW={1920} imgH={1080}
        keys={[[0, 1.25, 0.42, 0.3], [70, 1.25, 0.42, 0.3], [130, 1.6, 0.57, 0.6], [dur, 1.6, 0.57, 0.6]]}
        overlay={
          <>
            <Box r={PROFILE.lang} opacity={pulse} pad={8} color={C.mint} />
            <div style={{opacity: pw}}><Box r={PROFILE.password} opacity={1} pad={10} /></div>
          </>
        }
      />
      <Chip x={120} y={700} delay={50} color={C.mint}>Русский · Кыргызча</Chip>
      <Chip x={120} y={780} delay={110} color={C.gold}>Не короче 8 символов</Chip>
    </AbsoluteFill>
  )
}

/* ---------- 5. The WOW moment: 24–32 s ---------- */
export function SceneDashboard({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="gold" />
      <Caption kicker="Главная" title={<>Прогресс виден<br />сразу</>} sub="Уровень, опыт, посещаемость и задания на одном экране ученика." delay={4} top={250} />
      <BrowserWindow
        x={WIN.x} y={WIN.y} width={WIN.width} src="shots/dashboard-viewport.png" imgW={1920} imgH={1080}
        keys={[[0, 1, 0.5, 0.5], [70, 2.0, 0.79, 0.3], [140, 2.0, 0.79, 0.3], [200, 2.0, 0.35, 0.52], [dur, 2.0, 0.35, 0.52]]}
      />
      <Chip x={120} y={640} delay={30} bob={8} color={C.gold}>Уровень 4</Chip>
      <Chip x={120} y={730} delay={50} bob={8} color={C.gold}>260 XP всего</Chip>
      <Chip x={120} y={820} delay={70} bob={8} color={C.mint}>Посещаемость 100%</Chip>
    </AbsoluteFill>
  )
}

/* ---------- 6. Choose your IT adventure: 32–40 s (the six directions from the public site) ---------- */
const DIRECTIONS = [
  {title: 'HTML / CSS / JavaScript', text: 'Вёрстка и программирование сайтов: от первой страницы до интерактивного проекта.', glyph: '</>', from: '#2f8f5b', to: '#1f5f3c'},
  {title: 'Python', text: 'Язык с понятным синтаксисом: логика, алгоритмы и первые собственные программы.', glyph: 'Py', from: '#3b82c4', to: '#1f4f8a'},
  {title: 'React', text: 'Современные интерфейсы из компонентов — следующий шаг после JavaScript.', glyph: '⚛', from: '#0ea5b7', to: '#0b5f6b'},
  {title: 'FastAPI', text: 'Серверная часть на Python: как устроены API и веб-сервисы.', glyph: 'API', from: '#f6b82f', to: '#b7791f'},
  {title: 'VibeCoding', text: 'Создание проектов вместе с ИИ-помощниками: идея, запросы и проверка результата.', glyph: 'AI', from: '#7c5cff', to: '#3a2a8f'},
  {title: 'Компьютерная грамотность', text: 'Уверенная работа с компьютером: файлы, интернет, безопасность и полезные программы.', glyph: 'PC', from: '#64748b', to: '#334155'},
]

export function SceneDirections({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const active = Math.floor(frame / 38) % DIRECTIONS.length
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="violet" />
      <Caption center kicker="Направления" title="Выбери своё IT-приключение" sub="Программы академии: от первой строки кода до ИИ-проектов." delay={4} top={70} width={1500} />
      {DIRECTIONS.map((d, i) => {
        const col = i % 3
        const row = Math.floor(i / 3)
        const r = reveal(frame, 20 + i * 7, 24)
        const on = i === active
        return (
          <div key={d.title} style={{
            position: 'absolute', left: 174 + col * 536, top: 350 + row * 300, width: 500, height: 280, borderRadius: 26, padding: 26, boxSizing: 'border-box', overflow: 'hidden',
            background: `linear-gradient(145deg, ${d.from}, ${d.to})`, fontFamily: FONT, color: C.white,
            opacity: r * (on ? 1 : 0.82), transform: `translateY(${(1 - r) * 40}px) scale(${(on ? 1.04 : 1) * (0.96 + 0.04 * r)})`,
            boxShadow: on ? `0 40px 80px ${d.from}88, 0 0 0 3px rgba(255,255,255,0.7)` : '0 20px 40px rgba(0,0,0,0.3)',
          }}>
            <div style={{width: 72, height: 72, borderRadius: 20, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d.glyph.length > 2 ? 26 : 32, fontWeight: 800}}>{d.glyph}</div>
            <div style={{marginTop: 14, fontSize: 29, fontWeight: 800, letterSpacing: -0.4, lineHeight: 1.15}}>{d.title}</div>
            <div style={{marginTop: 8, fontSize: 19, lineHeight: 1.38, color: 'rgba(255,255,255,0.9)'}}>{d.text}</div>
          </div>
        )
      })}
    </AbsoluteFill>
  )
}

/* ---------- 7. Start the first lesson: 40–49 s (real homework/lesson page) ---------- */
export function SceneLesson({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="green" />
      <Caption kicker="Урок и задание" title={<>Первый урок<br />с заданием</>} sub="Описание, видео и презентация к уроку. Срок и статус задания видны сразу." delay={6} top={300} />
      <BrowserWindow
        x={WIN.x} y={WIN.y} width={WIN.width} src="shots/homework-viewport.png" imgW={1920} imgH={1080}
        keys={[[0, 1, 0.5, 0.5], [90, 1.7, 0.4, 0.25], [180, 1.7, 0.4, 0.55], [dur, 1.7, 0.4, 0.55]]}
      />
      <Chip x={120} y={700} delay={60} bob={6} color={C.gold}>Осталось дней: 3</Chip>
    </AbsoluteFill>
  )
}

/* ---------- 8. Complete a task: 49–56 s (concept celebration; XP rules are the real ones) ---------- */
export function SceneXp({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const grow = Easing.out(Easing.cubic)(clamp((frame - 40) / 50, 0, 1))
  const gained = Math.round(10 * grow)
  const barPct = 40 + (6.67 * grow) // 260 → 270 XP on the 200–350 level band
  const card = reveal(frame, 0, 24)
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="gold" />
      <div style={{position: 'absolute', left: 560, top: 150, width: 800, padding: '56px 60px', boxSizing: 'border-box', borderRadius: 36, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(246,184,47,0.5)', backdropFilter: 'blur(14px)', fontFamily: FONT, color: C.white, textAlign: 'center', opacity: card, transform: `scale(${0.94 + 0.06 * card})`, boxShadow: '0 40px 120px rgba(0,0,0,0.45)'}}>
        <div style={{fontSize: 68, fontWeight: 800, color: C.gold, letterSpacing: -1}}>Отличная работа!</div>
        <div style={{fontSize: 34, fontWeight: 600, marginTop: 6}}>Ты справился!</div>
        <div style={{fontSize: 150, fontWeight: 800, marginTop: 14, lineHeight: 1, background: `linear-gradient(180deg, ${C.gold}, ${C.goldDeep})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontVariantNumeric: 'tabular-nums'}}>+{gained} XP</div>
        <div style={{fontSize: 24, color: C.muted, marginTop: 4}}>за посещение занятия</div>

        <div style={{marginTop: 46, display: 'flex', justifyContent: 'space-between', fontSize: 22, color: C.body, fontWeight: 600}}>
          <span>Уровень 4</span>
          <span style={{fontVariantNumeric: 'tabular-nums'}}>{260 + gained} XP</span>
        </div>
        <div style={{marginTop: 12, height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.14)', overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${barPct}%`, borderRadius: 12, background: `linear-gradient(90deg, ${C.green}, ${C.mint})`}} />
        </div>
        <div style={{marginTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: 18, color: C.muted}}><span>200 XP</span><span>350 XP</span></div>

        <div style={{marginTop: 36, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap'}}>
          {['Посещение · +10', 'Задание · +10', 'Тест · до +20'].map((t) => (
            <span key={t} style={{padding: '10px 18px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', fontSize: 20, fontWeight: 700}}>{t}</span>
          ))}
        </div>
        <div style={{marginTop: 28, fontSize: 19, color: C.muted}}>Опыт начисляется по правилам LMS: за занятия, задания и тесты.</div>
      </div>
    </AbsoluteFill>
  )
}

/* ---------- 9. Achievements: 56–63 s (real achievements page + toast) ---------- */
export function SceneAchievements({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const {fps} = useVideoConfig()
  const toast = spring({frame: frame - 90, fps, config: {damping: 16, stiffness: 120}})
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur)}}>
      <Backdrop glow="gold" />
      <Caption kicker="Достижения" title={<>Награды за<br />реальный результат</>} sub="Каждая награда открывается по записям: посещению, заданиям и оценкам." delay={6} top={260} />
      <BrowserWindow
        x={WIN.x} y={WIN.y} width={WIN.width} src="shots/achievements-viewport.png" imgW={1920} imgH={1080}
        keys={[[0, 1, 0.5, 0.5], [70, 1.7, 0.42, 0.62], [140, 1.7, 0.42, 0.8], [dur, 1.7, 0.42, 0.8]]}
      />
      <div style={{position: 'absolute', left: 120, top: 600, width: 560, padding: 26, boxSizing: 'border-box', borderRadius: 24, background: '#fff', fontFamily: FONT, color: C.ink, display: 'flex', gap: 20, alignItems: 'center', opacity: clamp(toast, 0, 1), transform: `translateX(${(1 - clamp(toast, 0, 1)) * -80}px)`, boxShadow: '0 30px 60px rgba(0,0,0,0.4)'}}>
        <Medal size={96} from="#3b82c4" to="#1f4f8a" rim="#bcd6f0" icon={<span style={{fontSize: 34}}>★</span>} />
        <div>
          <div style={{fontSize: 18, fontWeight: 700, color: C.greenDeep, letterSpacing: 1.5, textTransform: 'uppercase'}}>Новое достижение</div>
          <div style={{fontSize: 30, fontWeight: 800, marginTop: 4}}>Идеальная работа · 3</div>
          <div style={{fontSize: 20, color: '#5d6a63', marginTop: 4}}>Получено 28.11.2026</div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ---------- 10. Final brand reveal: 63–70 s ---------- */
export function SceneBrand({dur}: {dur: number}) {
  const frame = useCurrentFrame()
  const {fps} = useVideoConfig()
  const logo = spring({frame, fps, config: {damping: 14, stiffness: 110}})
  const word = reveal(frame, 40, 28)
  const tag = reveal(frame, 80, 26)
  const ru = reveal(frame, 110, 26)
  const cta = reveal(frame, 150, 24)
  const ring = 1 + 0.04 * Math.sin(frame / 10)
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, dur, 12, 14), fontFamily: FONT}}>
      <Backdrop glow="green" />
      <div style={{position: 'absolute', left: 960 - 170, top: 150, width: 340, height: 340, borderRadius: '50%', border: `2px solid rgba(246,184,47,0.5)`, transform: `scale(${ring})`, opacity: logo}} />
      <Img src={staticFile('logo.png')} style={{position: 'absolute', left: 960 - 130, top: 170, width: 260, height: 260, borderRadius: '50%', transform: `scale(${0.4 + 0.6 * clamp(logo, 0, 1.05)})`, opacity: clamp(logo, 0, 1), boxShadow: '0 0 90px rgba(246,184,47,0.35)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', fontSize: 104, fontWeight: 800, letterSpacing: -2, color: C.white, opacity: word, transform: `translateY(${(1 - word) * 24}px)`}}>
        Okurmen<span style={{color: C.gold}}>KIDS</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 612, textAlign: 'center', fontSize: 40, fontWeight: 700, color: C.gold, letterSpacing: 1.5, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)`}}>
        Learn. Create. Achieve.
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontSize: 42, fontWeight: 700, color: C.white, opacity: ru, transform: `translateY(${(1 - ru) * 20}px)`}}>
        Твоё IT-приключение начинается здесь!
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center', opacity: cta, transform: `translateY(${(1 - cta) * 20}px)`}}>
        <span style={{padding: '22px 44px', borderRadius: 999, background: C.gold, color: C.ink, fontSize: 30, fontWeight: 800, boxShadow: '0 20px 50px rgba(246,184,47,0.35)'}}>Записать на пробное занятие →</span>
      </div>
    </AbsoluteFill>
  )
}
