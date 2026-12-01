// Captures real screens of the OkurmenKids student portal (frontend/, run by Vite
// on 127.0.0.1:5173) with a SAMPLE student. The backend API is replaced by
// Playwright route mocks that return data shaped exactly like
// frontend/src/types/studentPortal.ts, so every pixel is the product's own UI.
// Nothing here is a real child's data: names and numbers are invented.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('/opt/node-tools/node_modules/playwright/index.js')

const BASE = 'http://127.0.0.1:5173'
const here = dirname(fileURLToPath(import.meta.url))
const OUT = join(here, '..', 'public', 'shots')
mkdirSync(OUT, { recursive: true })

const today = '2026-12-01'
const student = {
  id: 1, first_name: 'Амина', last_name: 'Касымова', full_name: 'Амина Касымова', photo: null,
  birth_date: '2013-05-14', status: 'active',
  group: { id: 3, name: 'Python · Группа 2' }, course: { id: 2, name: 'Python' },
  branch: { id: 1, name: 'Бишкек', name_ky: 'Бишкек', address: '', phone: '' }, enrollment_date: '2026-09-01',
}
const teacher = { id: 9, name: 'Нурлан Т.' }
const subject = { id: 5, name: 'Python' }
const group = student.group
const course = student.course

const user = {
  id: 77, username: 'amina.k', email: 'student@example.com', first_name: 'Амина', last_name: 'Касымова',
  role: 'student_parent', is_verified: true, is_active: true, must_change_password: false,
}

const lessonUpcoming = {
  id: 101, date: '2026-12-03', start: '16:00', end: '17:30', subject, teacher, group, course,
  room: { id: 4, name: 'Кабинет 2' }, branch: { id: 1, name: 'Бишкек' }, topic: 'Функции и аргументы',
  lesson_number: 15, numbering: null, status: 'scheduled', cancellation_reason: '', attendance: null,
}

const homework = {
  id: 31, title: 'Калькулятор на функциях', assigned_date: '2026-11-26', deadline: '2026-12-04', days_left: 3,
  state: 'awaiting', is_open: true,
  lesson: { id: 90, date: '2026-11-26', topic: 'Функции', lesson_number: 14, numbering: null },
  subject, group, teacher, score: null, has_feedback: false, evaluated_at: null, checked_at: null,
  created_at: '2026-11-26T10:00:00Z',
}

const homeworkDetail = {
  ...homework,
  description: 'Напиши три функции: сложение, вычитание и деление. Деление должно проверять ноль. Затем вызови их в главном блоке программы и выведи результат.',
  lesson: { ...homework.lesson, description: 'Как создавать функции и передавать аргументы.' },
  attachments: [{ kind: 'presentation', url: '#' }, { kind: 'video', url: '#' }],
  feedback: '',
}

const attMonth = { marked: 8, present: 7, late: 1, absent: 0, excused: 0, attended: 8, percent: 100 }
const attOverall = { marked: 46, present: 42, late: 2, absent: 1, excused: 1, attended: 44, percent: 95.7 }

const dashboard = {
  student, today, course_progress: { course, group, lessons_done: 14, lessons_total: 24, percent: 58.3 },
  today_lessons: [], upcoming_lessons: [lessonUpcoming],
  homework: { open: [homework], open_count: 1, not_submitted_count: 0, next_deadline: '2026-12-04' },
  attendance: { month: attMonth, overall: attOverall },
  performance: { average_score: 9.1, month_average_score: 9.4, homework_rate: 93, scored_count: 11 },
  xp: {
    month: { attendance: 40, homework: 30, tests: 20, total: 90 }, total: 260,
    level: { level: 4, floor: 200, next: 350, progress: 40 },
  },
  achievements: [
    { code: 'homework_streak', date: '2026-11-20', params: { count: 5 } },
    { code: 'top_homework', date: '2026-11-28', params: { count: 3 } },
    { code: 'level', date: '2026-10-20', params: { level: 4 } },
  ],
  feedback: [{
    kind: 'evaluation', date: '2026-11-28', title: 'Функции', score: 10, subject, teacher,
    text: 'Отличная логика и аккуратный код. Продолжай в том же духе!',
  }],
  notifications: [{ id: 'n1', kind: 'homework_due', date: today, priority: 1, params: { homework_id: 31, days_left: 3, title: 'Калькулятор на функциях' } }],
  payments: null,
}

const item = (over) => ({ xp_reward: null, unlocked_on: null, params: undefined, ...over })
const achievements = {
  level: { level: 4, floor: 200, next: 350, progress: 40, total_xp: 260, to_next: 90, reached_on: '2026-10-20' },
  xp: {
    total: { attendance: 120, homework: 95, tests: 45, total: 260 },
    month: { attendance: 40, homework: 30, tests: 20, total: 90 },
    projects_supported: false,
  },
  achievements: [
    item({ id: 'a1', code: 'homework_done', category: 'homework', rarity: 'epic', threshold: 10, current: 11, unlocked: true, unlocked_on: '2026-11-20' }),
    item({ id: 'a2', code: 'top_homework', category: 'quality', rarity: 'rare', threshold: 3, current: 3, unlocked: true, unlocked_on: '2026-11-28' }),
    item({ id: 'a3', code: 'attendance', category: 'attendance', rarity: 'common', threshold: 20, current: 20, unlocked: true, unlocked_on: '2026-11-15' }),
    item({ id: 'a4', code: 'level', category: 'level', rarity: 'rare', threshold: 4, current: 4, unlocked: true, unlocked_on: '2026-10-20' }),
    item({ id: 'a5', code: 'perfect_month', category: 'attendance', rarity: 'legendary', threshold: 1, current: 1, unlocked: true, unlocked_on: '2026-11-30', params: { month: 11, year: 2026 } }),
    item({ id: 'a6', code: 'homework_done', category: 'homework', rarity: 'legendary', threshold: 30, current: 11, unlocked: false }),
    item({ id: 'a7', code: 'level', category: 'level', rarity: 'epic', threshold: 6, current: 4, unlocked: false }),
    item({ id: 'a8', code: 'scholarship', category: 'scholarship', rarity: 'legendary', threshold: 1, current: 0, unlocked: false }),
  ],
  categories: ['homework', 'quality', 'attendance', 'level', 'scholarship'],
  goals: [
    { code: 'homework_done', category: 'homework', rarity: 'legendary', current: 11, target: 30, remaining: 19, xp_reward: null },
    { code: 'level', category: 'level', rarity: 'epic', current: 4, target: 6, remaining: 2, xp_reward: null },
  ],
  weekly: {
    start: '2026-11-24', end: '2026-11-30', total: 90, previous_total: 70,
    days: [
      ['2026-11-24', 20, 10, 10, 0], ['2026-11-25', 0, 0, 0, 0], ['2026-11-26', 25, 10, 15, 0],
      ['2026-11-27', 0, 0, 0, 0], ['2026-11-28', 35, 10, 15, 10], ['2026-11-29', 10, 10, 0, 0], ['2026-11-30', 0, 0, 0, 0],
    ].map(([date, xp, a, h, t]) => ({ date, xp, xp_attendance: a, xp_homework: h, xp_tests: t, lessons: a ? 1 : 0, homework: h ? 1 : 0, tests: t ? 1 : 0 })),
  },
  timeline: [
    { kind: 'achievement', date: '2026-11-30', achievement: { id: 'a5', code: 'perfect_month', category: 'attendance', rarity: 'legendary', threshold: 1, current: 1, unlocked: true, unlocked_on: '2026-11-30', xp_reward: null, params: { month: 11, year: 2026 } } },
    { kind: 'xp', date: '2026-11-28', xp: 35, parts: { attendance: 10, homework: 10, tests: 15 } },
    { kind: 'level', date: '2026-10-20', level: 4 },
  ],
}

const json = (body, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) })

async function run() {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] })
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, colorScheme: 'light', locale: 'ru-RU' })
  await ctx.addInitScript(() => { try { localStorage.setItem('okk-student-portal-lang', 'ru') } catch { /* noop */ } })
  let loggedIn = false
  await ctx.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url())
    const p = url.pathname.replace('/api/v1', '')
    const method = route.request().method()
    if (p === '/auth/login/' && method === 'POST') { loggedIn = true; return route.fulfill(json({ access: 'demo', refresh: 'demo', user })) }
    if (p === '/auth/me/') return loggedIn ? route.fulfill(json(user)) : route.fulfill(json({ detail: 'Unauthorized' }, 401))
    if (p === '/auth/refresh/') return route.fulfill(json({ detail: 'Unauthorized' }, 401))
    if (p === '/portal/me/') return route.fulfill(json({ login: 'amina.k', must_change_password: false, can_view_payments: false, students: [student] }))
    if (/\/students\/1\/dashboard\/$/.test(p)) return route.fulfill(json(dashboard))
    if (/\/students\/1\/achievements\/$/.test(p)) return route.fulfill(json(achievements))
    if (/\/students\/1\/notifications\/$/.test(p)) return route.fulfill(json({ results: dashboard.notifications }))
    if (/\/homework\/31\/?$/.test(p)) return route.fulfill(json(homeworkDetail))
    if (/\/homework\/?$/.test(p)) return route.fulfill(json({ results: [homework], count: 1, next: null, previous: null }))
    return route.fulfill(json({ results: [], count: 0, next: null, previous: null }))
  })

  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))

  // 1. Real login screen.
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' })
  await page.waitForSelector('#username')
  await page.screenshot({ path: join(OUT, 'login.png') })

  // 2. Real sign-in with the sample account (username + password, session-based).
  await page.fill('#username', 'amina.k')
  await page.fill('#password', 'sample-password')
  await page.click('button[type=submit]')
  await page.waitForURL(/\/student/, { timeout: 15000 })
  await page.waitForSelector('text=Привет, Амина', { timeout: 15000 })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: join(OUT, 'dashboard-viewport.png') })
  await page.screenshot({ path: join(OUT, 'dashboard-full.png'), fullPage: true })

  // 3. Achievements (medallions, level ring, goals, weekly XP).
  await page.goto(`${BASE}/student/achievements`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1800)
  await page.screenshot({ path: join(OUT, 'achievements-viewport.png') })
  await page.screenshot({ path: join(OUT, 'achievements-full.png'), fullPage: true })

  // 4. Homework / lesson content page.
  await page.goto(`${BASE}/student/homework/31`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)
  await page.screenshot({ path: join(OUT, 'homework-viewport.png') })
  await page.screenshot({ path: join(OUT, 'homework-full.png'), fullPage: true })

  // 5. Profile (name, group, branch, password section).
  await page.goto(`${BASE}/student/profile`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)
  await page.screenshot({ path: join(OUT, 'profile-viewport.png') })

  await browser.close()
  console.log(JSON.stringify({ shots: 'ok', pageErrors: errors.slice(0, 5) }, null, 2))
}

run().catch((e) => { console.error(e); process.exit(1) })
