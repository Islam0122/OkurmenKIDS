import type { LessonNumbering } from './lessonNumbering'

/** Student & Parent Portal API (backend: apps.portal, /api/v1/portal/). */

export interface Ref {
  id: number
  name: string
}

export interface PortalStudent {
  id: number
  first_name: string
  last_name: string
  full_name: string
  photo: string | null
  birth_date: string | null
  status: string
  group: Ref | null
  course: Ref | null
  branch: { id: number; name: string; name_ky: string; address: string; phone: string } | null
  enrollment_date: string | null
}

export interface PortalMe {
  login: string
  must_change_password: boolean
  can_view_payments: boolean
  students: PortalStudent[]
}

export type LessonStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
export type AttendanceMark = 'present' | 'absent' | 'late' | 'excused'

export interface PortalLesson {
  id: number
  date: string
  start: string | null
  end: string | null
  subject: Ref | null
  teacher: Ref | null
  group: Ref | null
  course: Ref | null
  room: Ref | null
  branch: Ref | null
  topic: string
  lesson_number: number | null
  numbering?: LessonNumbering | null
  status: LessonStatus
  cancellation_reason: string
  attendance: AttendanceMark | null
}

/** The trainer's own status from the offline grading form, or `awaiting` until one is saved. */
export type HomeworkState = 'awaiting' | 'not_submitted' | 'submitted' | 'late' | 'checked'

export interface PortalHomework {
  id: number
  title: string
  /** The date of the lesson the homework was given on. */
  assigned_date: string
  deadline: string | null
  days_left: number | null
  state: HomeworkState
  is_open: boolean
  lesson: { id: number; date: string; topic: string; lesson_number: number | null; numbering?: LessonNumbering | null }
  subject: Ref | null
  group: Ref | null
  teacher: Ref | null
  /** Only a grade the trainer entered; null before evaluation. */
  score: number | null
  has_feedback: boolean
  evaluated_at: string | null
  checked_at: string | null
  created_at: string
}

/** Read-only: homework is done outside the LMS and checked offline by the trainer. */
export interface PortalHomeworkDetail extends Omit<PortalHomework, 'lesson'> {
  description: string
  lesson: PortalHomework['lesson'] & { description: string }
  attachments: { kind: 'video' | 'presentation'; url: string }[]
  feedback: string
}

/** `/homework/next/`: the next scheduled lesson of each program with its homework (possibly none). */
export interface NextHomework {
  has_group: boolean
  lessons: { lesson: PortalLesson; homework: PortalHomeworkDetail[] }[]
}

export interface AttendanceSummary {
  marked: number
  present: number
  late: number
  absent: number
  excused: number
  attended: number
  percent: number | null
}

export interface XpParts {
  attendance: number
  homework: number
  tests: number
  total: number
}

export interface Achievement {
  code: 'scholarship' | 'perfect_attendance' | 'top_homework' | 'homework_streak' | 'level'
  date: string | null
  params: Record<string, number>
}

export interface FeedbackItem {
  kind: 'homework' | 'lesson' | 'evaluation'
  date: string | null
  text: string
  score: number | null
  title: string
  subject: Ref | null
  teacher: Ref | null
  criteria?: { progress: number; participation: number; discipline: number; understanding: number }
}

export type NotificationKind =
  | 'homework_not_submitted' | 'homework_due' | 'homework_new' | 'homework_checked' | 'lesson_cancelled' | 'payment_due'
  // «Сообщество» (apps.community): stored events, unread, last 30 days.
  | 'community_comment' | 'community_reply' | 'community_like' | 'community_approved' | 'community_rejected' | 'community_hidden'

export interface PortalNotification {
  id: string
  kind: NotificationKind
  date: string | null
  priority: number
  params: { homework_id?: number; lesson_id?: number; post_id?: number | null; actor?: string; note?: string; title?: string; days_left?: number; score?: number | null;
    subject?: string; start?: string | null; amount?: string }
}

export interface FinanceSummary {
  contract_price: string | null
  invoiced: string
  paid: string
  discount: string
  adjusted: string
  debt: string
  due_now: string
  overpayment: string
  contracts_count: number
  has_debt: boolean
}

export interface CourseProgress {
  course: Ref | null
  group: Ref | null
  lessons_done: number
  lessons_total: number
  percent: number | null
}

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export type AchievementCategory = 'homework' | 'quality' | 'attendance' | 'level' | 'scholarship'
export type AchievementCode = 'homework_done' | 'top_homework' | 'attendance' | 'level' | 'perfect_month' | 'scholarship'

/** One collectible (backend: portal.services.gamification). Unlocked only by real records. */
export interface CollectionItem {
  id: string
  code: AchievementCode
  category: AchievementCategory
  rarity: Rarity
  threshold: number
  current: number
  unlocked: boolean
  unlocked_on: string | null
  /** Achievements carry no XP of their own in the LMS — always null today. */
  xp_reward: number | null
  params?: Record<string, number>
}

export interface Goal {
  code: 'homework_done' | 'top_homework' | 'attendance' | 'level'
  category: AchievementCategory
  rarity: Rarity | null
  current: number
  target: number
  remaining: number
  xp_reward: number | null
  params?: Record<string, number>
}

export interface WeeklyDay {
  date: string
  xp: number
  xp_attendance: number
  xp_homework: number
  xp_tests: number
  lessons: number
  homework: number
  tests: number
}

export type TimelineEvent =
  | { kind: 'xp'; date: string; xp: number; parts: { attendance: number; homework: number; tests: number } }
  | { kind: 'level'; date: string; level: number }
  | { kind: 'achievement'; date: string; achievement: CollectionItem }

export interface AchievementsOverview {
  level: { level: number; floor: number; next: number; progress: number; total_xp: number; to_next: number; reached_on: string | null }
  xp: { total: XpParts; month: XpParts; projects_supported: boolean }
  achievements: CollectionItem[]
  categories: AchievementCategory[]
  goals: Goal[]
  weekly: { start: string; end: string; days: WeeklyDay[]; total: number; previous_total: number | null }
  timeline: TimelineEvent[]
}

export interface PortalDashboard {
  student: PortalStudent
  today: string
  course_progress: CourseProgress | null
  today_lessons: PortalLesson[]
  upcoming_lessons: PortalLesson[]
  homework: { open: PortalHomework[]; open_count: number; not_submitted_count: number; next_deadline: string | null }
  attendance: { month: AttendanceSummary; overall: AttendanceSummary }
  performance: { average_score: number | null; month_average_score: number | null; homework_rate: number | null; scored_count: number }
  xp: { month: XpParts; total: number; level: { level: number; floor: number; next: number; progress: number } }
  achievements: Achievement[]
  feedback: FeedbackItem[]
  notifications: PortalNotification[]
  payments: FinanceSummary | null
}

/** Attendance summary by the KPI rules: attended = present + late, missed = absent + excused, percent over marked. */
export interface AttendanceStats extends AttendanceSummary { missed: number }

/** How one of the student's lessons looks in the calendar. */
export type LessonState = AttendanceMark | 'unmarked' | 'future' | 'cancelled'

export interface CalendarLesson extends PortalLesson {
  state: LessonState
  comment: string
  excuse_reason: string
}

export interface PortalAttendanceMonth {
  year: number
  month: number
  today: string
  summary: AttendanceStats
  lessons: CalendarLesson[]
}

export interface AttendanceOverview {
  rules: { attended: AttendanceMark[]; missed: AttendanceMark[]; percent: string; unmarked_counts_as_missed: boolean; cancelled_counts: boolean }
  summary: AttendanceStats & { held: number; unmarked: number }
  streak: { current: number; best: number }
  months: (AttendanceStats & { year: number; month: number })[]
  subjects: (AttendanceStats & { subject: string | null })[]
  weeks: (AttendanceStats & { start: string; end: string })[]
  since: string
}

export interface AttendanceHistoryRow {
  id: number
  status: AttendanceMark
  comment: string
  excuse_reason: string
  lesson: PortalLesson
}

export interface MonthlyReport {
  student: PortalStudent
  period: { year: number; month: number; start: string; end: string; is_complete: boolean }
  attendance: { percent: number | null; total_lessons: number; marked: number; attended: number; missed: number; late: number; excused: number }
  homework: { assigned: number; completed: number; completion_rate: number | null; average_score: number | null; scored_count: number }
  tests: { count: number; average: number | null; items: { id: string; title: string; date: string | null; score: number; passed: boolean | null }[] }
  progress: {
    subjects: { subject: string; lessons: number; attendance_rate: number | null; homework_rate: number | null; average_score: number | null }[]
    change: { attendance_rate: number | null; homework_rate: number | null; average_score: number | null }
  }
  xp: XpParts
  comments: FeedbackItem[]
  trend: { year: number; month: number; attendance_rate: number | null; homework_rate: number | null; average_score: number | null; xp: number }[]
  lessons: { id: number; date: string; topic: string; subject: string | null; attendance: AttendanceMark | null; group: string;
    homework: { id: number; title: string; status: string | null; score: number | null }[] }[]
}

/** Billing stage of an invoice (billing.services.contracts.payment_stage). */
export type InvoiceStage = 'awaiting' | 'deadline' | 'overdue' | 'paid'
export type FinanceStatus = 'no_contract' | 'paid' | 'upcoming' | 'due' | 'overdue'
export type PaymentMethod = 'cash' | 'bank' | 'card' | 'other'

export interface PortalInvoice {
  id: number
  number: string | null
  kind: 'PACKAGE' | 'MONTH' | 'COURSE'
  month_number: number | null
  package_number: number | null
  course: string
  subject: string | null
  issue_date: string
  period_date: string
  due_date: string
  due_lesson: number | null
  lessons_used: number | null
  amount: string
  paid: string
  adjusted: string
  balance: string
  status: string
  stage: InvoiceStage
  overdue_since: string | null
  paid_at: string | null
}

export interface PortalFinance {
  status: FinanceStatus
  summary: FinanceSummary | null
  percent_paid: number | null
  next_payment: PortalInvoice | null
  open_invoices: PortalInvoice[]
  contracts: {
    id: number; course: string; subject: string | null; plan: string; status: string; start_date: string
    contract_price: string | null; invoiced: string; paid: string; discount: string; adjusted: string
    debt: string; due_now: string; overpayment: string
  }[]
  currency: string
}

export type TransactionStatus = 'completed' | 'refunded' | 'cancelled'

export interface ReceiptRef { id: number; number: string | null; status: 'ISSUED' | 'CANCELLED' }

export interface PortalTransaction {
  id: number
  date: string
  kind: 'payment' | 'refund'
  status: TransactionStatus
  amount: string
  currency: string
  course: string | null
  method: PaymentMethod
  reference: string
  purpose: string
  service_start: string | null
  service_end: string | null
  cashier: string
  /** The accounting system's receipt for this operation, if one was issued. */
  receipt: ReceiptRef | null
}

/** An internal Okurmen Kids receipt (billing.Receipt) — not a fiscal document. */
export interface PortalReceipt {
  id: number
  number: string | null
  kind: 'PAYMENT' | 'REFUND'
  status: 'ISSUED' | 'CANCELLED'
  issued_at: string
  received_date: string
  amount: string
  currency: string
  student: string
  course: string
  group: string
  method: PaymentMethod
  reference: string
  cashier: string
  cancelled_at: string | null
}

export interface PortalReceiptDetail extends PortalReceipt {
  payer: string
  purpose: string
  purpose_lines: string[]
  previously_paid: string | null
  outstanding: string | null
  credit: string | null
  has_balances: boolean
}

/** «Рейтинг учеников» (GET /portal/students/:id/leaderboard/) — the public
 * leaderboard's own rankings plus the signed-in student's own row. */
export type LeaderboardPeriodKind = 'week' | 'month' | 'year'
export type RankChange = { status: 'up' | 'down' | 'same' | 'new'; value: number } | null

export interface PortalRankRow {
  key: string
  rank: number
  name: string
  initials: string
  /** The student asked not to be listed by name — the name is a placeholder. */
  hidden: boolean
  xp: number
  change: RankChange
}

export interface PortalLeaderboard {
  period: { type: LeaderboardPeriodKind; start: string; end: string; is_current: boolean; year?: number; month?: number; week_start?: string }
  previous_period: { start: string; end: string }
  generated_at: string
  participants: number
  /** null — the student has no XP in this period (never a made-up place). */
  me: (PortalRankRow & { breakdown: { attendance: number; homework: number; tests: number }; xp_to_next_place: number; next_place_rank: number | null }) | null
  top: PortalRankRow[]
  group: { name: string | null; me: { rank: number; of: number } | null; top: PortalRankRow[] }
  rules: Record<string, unknown>
}
