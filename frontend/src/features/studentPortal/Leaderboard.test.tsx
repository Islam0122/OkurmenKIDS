import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/test/testUtils'
import type { PortalDashboard, PortalLeaderboard, PortalMe, PortalRankRow, PortalStudent } from '@/types/studentPortal'

vi.mock('@/api/studentPortal', () => ({
  studentPortalApi: { me: vi.fn(), dashboard: vi.fn(), leaderboard: vi.fn() },
}))
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 9, role: 'student_parent', username: 'aibek' }, logout: vi.fn() }),
}))

import { studentPortalApi } from '@/api/studentPortal'

import { StudentPortalLayout } from './StudentPortalLayout'
import { StudentDashboardPage } from './pages/DashboardPage'
import { StudentLeaderboardPage } from './pages/LeaderboardPage'

const STUDENT: PortalStudent = {
  id: 1, first_name: 'Айбек', last_name: 'Асанов', full_name: 'Айбек Асанов', photo: null, birth_date: null, status: 'active',
  group: { id: 1, name: 'PRO-01' }, course: { id: 1, name: 'Python' }, branch: null, enrollment_date: '2026-09-01',
}
const ME: PortalMe = { login: 'aibek', must_change_password: false, can_view_payments: false, students: [STUDENT] }

const row = (key: string, rank: number, name: string, xp: number, extra: Partial<PortalRankRow> = {}): PortalRankRow =>
  ({ key, rank, name, initials: name.slice(0, 1), hidden: false, xp, change: null, ...extra })

const BOARD: PortalLeaderboard = {
  period: { type: 'month', start: '2026-11-01', end: '2026-11-30', is_current: true, year: 2026, month: 11 },
  previous_period: { start: '2026-10-01', end: '2026-10-31' },
  generated_at: '2026-11-14T10:00:00Z',
  participants: 14,
  me: { ...row('me', 12, 'Айбек А.', 40, { change: { status: 'up', value: 2 } }), breakdown: { attendance: 40, homework: 0, tests: 0 }, xp_to_next_place: 15, next_place_rank: 11 },
  top: [row('a', 1, 'Бакыт К.', 300), row('b', 2, 'Айжан С.', 250), row('c', 2, 'Тилек Э.', 250, { hidden: true, name: 'Скрыт', initials: '' }), row('d', 4, 'Нурай Д.', 90)],
  group: { name: 'PRO-01', me: { rank: 2, of: 3 }, top: [row('a', 1, 'Бакыт К.', 300), row('me', 12, 'Айбек А.', 40), row('z', 20, 'Зира М.', 10)] },
  rules: {},
}

function dashboard(): PortalDashboard {
  const empty = { marked: 0, present: 0, late: 0, absent: 0, excused: 0, attended: 0, percent: null }
  return {
    student: STUDENT, today: '2026-11-14', course_progress: null, today_lessons: [], upcoming_lessons: [],
    homework: { open: [], open_count: 0, not_submitted_count: 0, next_deadline: null },
    attendance: { month: empty, overall: empty },
    performance: { average_score: null, month_average_score: null, homework_rate: null, scored_count: 0 },
    xp: { month: { attendance: 0, homework: 0, tests: 0, total: 0 }, total: 120, level: { level: 2, floor: 100, next: 300, progress: 10 } },
    achievements: [], feedback: [], notifications: [], payments: null,
  }
}

const app = (route: string) => renderWithProviders(
  <Routes>
    <Route path="/student" element={<StudentPortalLayout />}>
      <Route index element={<StudentDashboardPage />} />
      <Route path="leaderboard" element={<StudentLeaderboardPage />} />
    </Route>
  </Routes>,
  { route },
)

describe('Student leaderboard & navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
    vi.mocked(studentPortalApi.me).mockResolvedValue(ME)
    vi.mocked(studentPortalApi.dashboard).mockResolvedValue(dashboard())
    vi.mocked(studentPortalApi.leaderboard).mockResolvedValue(BOARD)
  })

  it('has exactly four primary navigation items and keeps every route reachable', async () => {
    app('/student/leaderboard')
    const nav = (await screen.findAllByRole('navigation', { name: 'Кабинет ученика' }))[0]
    const primary = within(nav).getAllByRole('link').concat(within(nav).getAllByRole('button'))
    // Home (link) + three section toggles; the section holding the page is open with its sub-links.
    expect(within(nav).getByRole('link', { name: 'Главная' })).toBeInTheDocument()
    for (const name of ['Обучение', 'Мой прогресс', 'Ещё']) expect(within(nav).getByRole('button', { name })).toBeInTheDocument()
    expect(within(nav).getAllByRole('button')).toHaveLength(3)
    expect(primary.length).toBeGreaterThanOrEqual(4)
    // The leaderboard lives under «Мой прогресс», highlighted as the current page.
    expect(within(nav).getByRole('link', { name: 'Рейтинг учеников' })).toHaveAttribute('aria-current', 'page')
    // Other sections open on demand and expose the existing routes.
    await userEvent.setup().click(within(nav).getByRole('button', { name: 'Обучение' }))
    expect(within(nav).getByRole('link', { name: 'Расписание' })).toHaveAttribute('href', '/student/schedule')
    expect(within(nav).getByRole('link', { name: 'Задания' })).toHaveAttribute('href', '/student/homework')
    await userEvent.setup().click(within(nav).getByRole('button', { name: 'Ещё' }))
    expect(within(nav).getByRole('link', { name: 'Профиль' })).toHaveAttribute('href', '/student/profile')
    expect(within(nav).getByRole('link', { name: 'Сообщество' })).toHaveAttribute('href', '/student/community')
    expect(within(nav).queryByRole('link', { name: 'Оплата' })).toBeNull() // payments hidden for this account
  })

  it('shows my place, the gap to the next place and a podium without private data', async () => {
    app('/student/leaderboard')
    expect(await screen.findByText('12 место из 14')).toBeInTheDocument()
    expect(screen.getByText('До 11 места не хватает 15 XP')).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: /1 место: Бакыт К\., 300 XP/ })).toBeInTheDocument()
    // Equal XP (250) shares a place; a hidden student is a placeholder, never a real name.
    expect(screen.getByRole('listitem', { name: /2 место: Айжан С\./ })).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: /2 место: Скрытый участник/ })).toBeInTheDocument()
    expect(studentPortalApi.leaderboard).toHaveBeenCalledWith(1, 'month')
  })

  it('finds me below the visible top, and switches period and scope', async () => {
    app('/student/leaderboard')
    expect(await screen.findByText('Это ты')).toBeInTheDocument()
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Неделя' }))
    expect(studentPortalApi.leaderboard).toHaveBeenLastCalledWith(1, 'week')
    await user.click(screen.getByRole('button', { name: 'Моя группа' }))
    expect(await screen.findByText('2 место из 3')).toBeInTheDocument()
  })

  it('never invents a place when the student has no XP yet', async () => {
    vi.mocked(studentPortalApi.leaderboard).mockResolvedValue({ ...BOARD, me: null })
    app('/student/leaderboard')
    expect(await screen.findByText(/пока нет XP/)).toBeInTheDocument()
  })

  it('previews the ranking on the dashboard with a link to the full page', async () => {
    app('/student')
    const widget = (await screen.findByText(/Рейтинг · за месяц/)).closest('section')!
    expect(await within(widget).findByText('Бакыт К.')).toBeInTheDocument()
    expect(within(widget).getByRole('link', { name: 'Весь рейтинг' })).toHaveAttribute('href', '/student/leaderboard')
  })

  it('is translated to Kyrgyz', async () => {
    app('/student/leaderboard')
    await screen.findByText('12 место из 14')
    await userEvent.setup().click(screen.getAllByRole('button', { name: 'KG' })[0])
    expect(await screen.findByRole('heading', { name: 'Окуучулардын рейтинги' })).toBeInTheDocument()
    expect(screen.getByText('12-орун 14 ичинен')).toBeInTheDocument()
  })
})
