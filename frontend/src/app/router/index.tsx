import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'

import { LoadingState } from '@/components/ui/LoadingState'

import { AppLayout } from '@/app/layouts/AppLayout'
import { AccessDeniedPage } from '@/features/auth/AccessDeniedPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { STAFF_ONLY_ROLES } from '@/lib/roles'

import { NotFoundPage } from './NotFoundPage'
import { ProtectedRoute } from './ProtectedRoute'
import { RequireRoles } from './RequireRoles'
import { RootRedirect } from './RootRedirect'
import { RouteErrorPage } from './RouteErrorPage'

/**
 * Routes are code-split (`lazy`). On the first load — opening a page by its
 * address or refreshing it — React Router 7 must load the lazy modules of the
 * matched routes before rendering; until then it renders the nearest
 * `HydrateFallback` (partial hydration is always on in v7). Without one it
 * renders nothing and warns «No `HydrateFallback` element provided». The app
 * has no SSR, so this is simply the initial loading screen: every top-level
 * route gets the same full-screen loader.
 */
function RouteHydrateFallback() {
  return <LoadingState fullScreen label="Загрузка…" />
}

export const withHydrateFallback = (routes: RouteObject[]): RouteObject[] =>
  routes.map((route) => (route.HydrateFallback || route.hydrateFallbackElement ? route : { ...route, HydrateFallback: RouteHydrateFallback }))

export const router = createBrowserRouter(withHydrateFallback([
  { path: '/', element: <RootRedirect />, errorElement: <RouteErrorPage /> },
  { path: '/login', element: <LoginPage />, errorElement: <RouteErrorPage /> },
  // «Установить приложение»: куда ведёт официальный QR-код (публично, без входа).
  { path: '/install', lazy: async () => ({ Component: (await import('@/features/install/InstallPage')).InstallPage }), errorElement: <RouteErrorPage /> },
  {
    // Официальный QR-код установки (PNG / SVG / печать A4) — администрация и ассистенты.
    path: '/install/qr',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['admin', 'director', 'operations_director', 'assistant']} />,
        children: [{ index: true, lazy: async () => ({ Component: (await import('@/features/install/InstallQrPage')).InstallQrPage }) }],
      },
    ],
  },
  {
    // Короткий адрес «Моей зарплаты»: ведёт на страницу в кабинете своей роли.
    path: '/my-salary',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [{ index: true, lazy: async () => ({ Component: (await import('./MySalaryRedirect')).MySalaryRedirect }) }],
  },
  {
    // «OkurmenKIDS — Общая статистика» — ОТДЕЛЬНЫЙ сайт, не страница кабинета:
    // свой layout, без меню LMS и без ProtectedRoute. Доступ проверяет сама
    // страница: вход сотрудника или ключ «только чтение» (X-Dashboard-Key) для
    // телевизора; backend отдаёт только итоговые цифры (apps.performance).
    // ?tv=1 — режим телевизора, ?key=… — ключ (запоминается и убирается из адреса).
    path: '/monthly-performance',
    errorElement: <RouteErrorPage />,
    lazy: async () => ({ Component: (await import('@/features/performanceSite/MonthlyPerformanceSite')).MonthlyPerformanceSite }),
  },
  {
    // OKURMENKIDS DIGITAL — public launcher of every academy application (features/portal).
    path: '/portal',
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/portal/PortalPage')).PortalPage }) },
      { path: 'programs', lazy: async () => ({ Component: (await import('@/features/portal/ProgramsPage')).ProgramsPage }) },
      { path: '*', element: <Navigate to="/portal" replace /> },
    ],
  },
  {
    // Публичная галерея опубликованных проектов студентов (без входа) — OKURMENKIDS DIGITAL.
    // Создание, правка и публикация остаются в LMS (/trainer/projects). Backend: apps.projects.public.
    path: '/projects',
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/projectsSite/ProjectsGalleryPage')).ProjectsGalleryPage }) },
      { path: ':key', lazy: async () => ({ Component: (await import('@/features/projectsSite/ProjectDetailPage')).ProjectDetailPage }) },
    ],
  },
  {
    // Публичные новости академии (без входа) — OKURMENKIDS DIGITAL. Пишутся в Django admin
    // («Новости академии»), backend: apps.academy_news. Внутренние уведомления тренерам — /app/news.
    path: '/news',
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/newsSite/NewsPage')).NewsPage }) },
      { path: ':slug', lazy: async () => ({ Component: (await import('@/features/newsSite/ArticlePage')).ArticlePage }) },
    ],
  },
  { path: '/access-denied', element: <AccessDeniedPage />, errorElement: <RouteErrorPage /> },
  {
    path: '/app',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/app/dashboard" replace /> },
          {
            path: 'dashboard',
            lazy: async () => {
              const { DashboardPage } = await import('@/features/dashboard/DashboardPage')
              return { Component: DashboardPage }
            },
          },
          {
            path: 'schedule',
            lazy: async () => {
              const { SchedulePage } = await import('@/features/schedule/SchedulePage')
              return { Component: SchedulePage }
            },
          },
          {
            // «Параллельные занятия»: Admin manages, Team Lead reads, a Trainer
            // works with the sessions they give (backend: parallel_session_views).
            element: <RequireRoles roles={['admin', 'team_lead', 'teacher']} />,
            children: [
              { path: 'parallel-lessons', lazy: async () => ({ Component: (await import('@/features/parallelLessons/ParallelLessonsPage')).ParallelLessonsPage }) },
              { path: 'parallel-lessons/:id', lazy: async () => ({ Component: (await import('@/features/parallelLessons/SessionDetailPage')).SessionDetailPage }) },
            ],
          },
          {
            // Academy-wide sections: Admin and Team Lead (backend: IsAdminOrTeamLeadReadOnly).
            element: <RequireRoles roles={['admin', 'team_lead']} />,
            children: [
              {
                path: 'trainers',
                lazy: async () => {
                  const { TrainersListPage } = await import('@/features/trainers/TrainersListPage')
                  return { Component: TrainersListPage }
                },
              },
              {
                path: 'trainers/:id',
                lazy: async () => {
                  const { TrainerDetailPage } = await import('@/features/trainers/TrainerDetailPage')
                  return { Component: TrainerDetailPage }
                },
              },
              {
                path: 'tests',
                lazy: async () => {
                  const { TestsBankPage } = await import('@/features/exams/TestsBankPage')
                  return { Component: TestsBankPage }
                },
              },
              {
                path: 'analytics',
                lazy: async () => {
                  const { AnalyticsPage } = await import('@/features/analytics/AnalyticsPage')
                  return { Component: AnalyticsPage }
                },
              },
              {
                // Месячная матрица посещаемости и ДЗ по группам направления (backend: apps.attendance_matrix).
                path: 'attendance-monitoring',
                lazy: async () => {
                  const { AttendanceOverviewPage } = await import('@/features/attendanceMatrix/AttendanceOverviewPage')
                  return { Component: AttendanceOverviewPage }
                },
              },
              {
                // Рабочий журнал Team Lead (backend: apps.worklog, author-only writes).
                path: 'worklog',
                lazy: async () => {
                  const { WorklogPage } = await import('@/features/worklog/WorklogPage')
                  return { Component: WorklogPage }
                },
              },
              {
                path: 'worklog/reports/:id',
                lazy: async () => {
                  const { ReportPage } = await import('@/features/worklog/ReportPage')
                  return { Component: ReportPage }
                },
              },
            ],
          },
          {
            path: 'groups',
            lazy: async () => {
              const { GroupsListPage } = await import('@/features/groups/GroupsListPage')
              return { Component: GroupsListPage }
            },
          },
          {
            path: 'groups/:id',
            lazy: async () => {
              const { GroupDetailPage } = await import('@/features/groups/GroupDetailPage')
              return { Component: GroupDetailPage }
            },
          },
          {
            path: 'students',
            lazy: async () => {
              const { StudentsListPage } = await import('@/features/students/StudentsListPage')
              return { Component: StudentsListPage }
            },
          },
          {
            path: 'students/:id',
            lazy: async () => {
              const { StudentDetailPage } = await import('@/features/students/StudentDetailPage')
              return { Component: StudentDetailPage }
            },
          },
          {
            path: 'lessons',
            lazy: async () => {
              const { LessonsListPage } = await import('@/features/lessons/LessonsListPage')
              return { Component: LessonsListPage }
            },
          },
          {
            path: 'lessons/:id',
            lazy: async () => {
              const { LessonDetailPage } = await import('@/features/lessons/LessonDetailPage')
              return { Component: LessonDetailPage }
            },
          },
          {
            path: 'attendance',
            lazy: async () => {
              const { AttendancePage } = await import('@/features/attendance/AttendancePage')
              return { Component: AttendancePage }
            },
          },
          {
            path: 'homework',
            lazy: async () => {
              const { HomeworkListPage } = await import('@/features/homework/HomeworkListPage')
              return { Component: HomeworkListPage }
            },
          },
          {
            path: 'monitoring',
            lazy: async () => {
              const { MonitoringPage } = await import('@/features/monitoring/MonitoringPage')
              return { Component: MonitoringPage }
            },
          },
          {
            path: 'exams',
            lazy: async () => {
              const { ExamsListPage } = await import('@/features/exams/ExamsListPage')
              return { Component: ExamsListPage }
            },
          },
          {
            path: 'exams/:id',
            lazy: async () => {
              const { ExamDetailPage } = await import('@/features/exams/ExamDetailPage')
              return { Component: ExamDetailPage }
            },
          },
          {
            path: 'homework/:id',
            lazy: async () => {
              const { HomeworkDetailPage } = await import('@/features/homework/HomeworkDetailPage')
              return { Component: HomeworkDetailPage }
            },
          },
          {
            path: 'kpi',
            lazy: async () => {
              const { KPIPage } = await import('@/features/kpi/KPIPage')
              return { Component: KPIPage }
            },
          },
          {
            path: 'control',
            lazy: async () => {
              const { ControlPage } = await import('@/features/control/ControlPage')
              return { Component: ControlPage }
            },
          },
          {
            path: 'reports',
            lazy: async () => {
              const { ReportsListPage } = await import('@/features/reports/ReportsListPage')
              return { Component: ReportsListPage }
            },
          },
          {
            path: 'reports/:id',
            lazy: async () => {
              const { ReportDetailPage } = await import('@/features/reports/ReportDetailPage')
              return { Component: ReportDetailPage }
            },
          },
          {
            path: 'academy-report',
            lazy: async () => {
              const { AcademyReportsListPage } = await import('@/features/academyReport/AcademyReportsListPage')
              return { Component: AcademyReportsListPage }
            },
          },
          {
            path: 'academy-report/:id',
            lazy: async () => {
              const { AcademyReportDetailPage } = await import('@/features/academyReport/AcademyReportDetailPage')
              return { Component: AcademyReportDetailPage }
            },
          },
          {
            path: 'scholarships',
            lazy: async () => {
              const { ScholarshipsPage } = await import('@/features/scholarships/ScholarshipsPage')
              return { Component: ScholarshipsPage }
            },
          },
          {
            // Массовое копирование посещаемости, результатов ДЗ и оценок между группами /
            // предметами / периодами — администратор или сотрудник с правом bulk_copy.run_bulk_copy.
            path: 'bulk-copy',
            lazy: async () => {
              const { BulkCopyPage } = await import('@/features/bulkCopy/BulkCopyPage')
              return { Component: BulkCopyPage }
            },
          },
          {
            // Копирование оценок тренера между предметами — администратор или сотрудник
            // с правом scholarships.copy_scores (backend: apps.scholarships.score_copy_views).
            path: 'scholarships/copy-scores',
            lazy: async () => {
              const { ScoreCopyPage } = await import('@/features/scholarships/ScoreCopyPage')
              return { Component: ScoreCopyPage }
            },
          },
          {
            // «Моя зарплата» Тренера и Team Lead (backend: /accounting/my/salary/ — только свои, только чтение).
            element: <RequireRoles roles={['teacher', 'team_lead']} />,
            children: [
              {
                path: 'my-salary',
                lazy: async () => ({ Component: (await import('@/features/accounting/MySalaryPage')).MySalaryPage }),
              },
            ],
          },
          { path: 'salary', element: <Navigate to="/app/my-salary" replace /> },
          {
            // «Сообщество»: модерация публикаций учеников (backend: apps.community — тренер видит свои группы).
            element: <RequireRoles roles={['admin', 'teacher', 'team_lead', 'director', 'operations_director']} />,
            children: [{ path: 'community', lazy: async () => ({ Component: (await import('@/features/community/ModerationPage')).CommunityModerationPage }) }],
          },
          {
            path: 'news',
            lazy: async () => {
              const { NewsListPage } = await import('@/features/news/NewsListPage')
              return { Component: NewsListPage }
            },
          },
          {
            path: 'news/:id',
            lazy: async () => {
              const { NewsDetailPage } = await import('@/features/news/NewsDetailPage')
              return { Component: NewsDetailPage }
            },
          },
          {
            path: 'profile',
            lazy: async () => {
              const { ProfilePage } = await import('@/features/profile/ProfilePage')
              return { Component: ProfilePage }
            },
          },
        ],
      },
    ],
  },
  {
    // Team Lead: таблицы посещаемости групп своего направления — в том же
    // макете, что и /app (backend: apps.attendance_matrix.access).
    path: '/team-lead',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            element: <RequireRoles roles={['team_lead', 'admin']} />,
            children: [
              { index: true, element: <Navigate to="/team-lead/attendance" replace /> },
              { path: 'attendance', lazy: async () => ({ Component: (await import('@/features/attendanceMatrix/rolePages')).TeamLeadAttendancePage }) },
              // Настройки учебной программы — в рамках направлений Team Lead (backend: apps.academic_progress).
              { path: 'programs', lazy: async () => ({ Component: (await import('@/features/academicProgress/ProgramSettingsPage')).ProgramSettingsPage }) },
            ],
          },
        ],
      },
    ],
  },
  {
    // Проекты студентов: тренер регистрирует работы своих студентов, Team Lead
    // и администратор просматривают (backend: apps.projects.access).
    path: '/trainer',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            element: <RequireRoles roles={['teacher', 'team_lead', 'admin']} />,
            children: [
              { index: true, element: <Navigate to="/trainer/projects" replace /> },
              { path: 'projects', lazy: async () => ({ Component: (await import('@/features/projects/ProjectsPage')).ProjectsPage }) },
              { path: 'projects/new', lazy: async () => ({ Component: (await import('@/features/projects/ProjectFormPage')).ProjectFormPage }) },
              { path: 'projects/:id', lazy: async () => ({ Component: (await import('@/features/projects/ProjectDetailPage')).ProjectDetailPage }) },
              { path: 'projects/:id/edit', lazy: async () => ({ Component: (await import('@/features/projects/ProjectFormPage')).ProjectFormPage }) },
            ],
          },
        ],
      },
    ],
  },
  {
    // Assistant Workspace — daily academy operations (backend: apps.assistant,
    // IsAdminOrAssistant). Its own layout; never the Team Lead / Trainer pages.
    path: '/assistant',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['assistant', 'admin']} />,
        children: [
          {
            lazy: async () => {
              const { AssistantLayout } = await import('@/features/assistant/layout/AssistantLayout')
              return { Component: AssistantLayout }
            },
            children: [
              { index: true, lazy: async () => ({ Component: (await import('@/features/assistant/pages/DashboardPage')).AssistantDashboardPage }) },
              { path: 'groups', lazy: async () => ({ Component: (await import('@/features/assistant/pages/GroupsPage')).AssistantGroupsPage }) },
              { path: 'groups/create', lazy: async () => ({ Component: (await import('@/features/assistant/pages/GroupCreatePage')).AssistantGroupCreatePage }) },
              { path: 'groups/:id', lazy: async () => ({ Component: (await import('@/features/assistant/pages/GroupDetailPage')).AssistantGroupDetailPage }) },
              { path: 'students', lazy: async () => ({ Component: (await import('@/features/assistant/pages/StudentsPage')).AssistantStudentsPage }) },
              { path: 'students/accounts', lazy: async () => ({ Component: (await import('@/features/assistant/pages/BulkAccountsPage')).AssistantBulkAccountsPage }) },
              { path: 'students/create', lazy: async () => ({ Component: (await import('@/features/assistant/pages/StudentCreatePage')).AssistantStudentCreatePage }) },
              { path: 'students/:id', lazy: async () => ({ Component: (await import('@/features/assistant/pages/StudentDetailPage')).AssistantStudentDetailPage }) },
              { path: 'schedule', lazy: async () => ({ Component: (await import('@/features/assistant/pages/SchedulePage')).AssistantSchedulePage }) },
              { path: 'parallel-lessons', lazy: async () => ({ Component: (await import('@/features/parallelLessons/ParallelLessonsPage')).ParallelLessonsPage }) },
              { path: 'parallel-lessons/:id', lazy: async () => ({ Component: (await import('@/features/parallelLessons/SessionDetailPage')).SessionDetailPage }) },
              { path: 'control', lazy: async () => ({ Component: (await import('@/features/assistant/pages/ControlPage')).AssistantControlPage }) },
              { path: 'reports', lazy: async () => ({ Component: (await import('@/features/assistant/pages/MonthlyReportPage')).AssistantMonthlyReportPage }) },
              { path: 'attendance', lazy: async () => ({ Component: (await import('@/features/assistant/pages/AttendancePage')).AssistantAttendancePage }) },
              { path: 'attendance-matrix', lazy: async () => ({ Component: (await import('@/features/attendanceMatrix/rolePages')).AssistantAttendanceTablesPage }) },
              { path: 'attendance-summary', lazy: async () => ({ Component: (await import('@/features/attendanceMatrix/AttendanceOverviewPage')).AttendanceOverviewPage }) },
              { path: 'scholarships', lazy: async () => ({ Component: (await import('@/features/assistant/pages/ScholarshipsPage')).AssistantScholarshipsPage }) },
              { path: 'surveys', lazy: async () => ({ Component: (await import('@/features/assistant/pages/SurveysPage')).AssistantSurveysPage }) },
              { path: 'community', lazy: async () => ({ Component: (await import('@/features/community/ModerationPage')).CommunityModerationPage }) },
              { path: 'surveys/:id', lazy: async () => ({ Component: (await import('@/features/assistant/pages/SurveyDetailPage')).AssistantSurveyDetailPage }) },
              { path: 'my-salary', lazy: async () => ({ Component: (await import('@/features/accounting/MySalaryPage')).MySalaryPage }) },
              { path: 'profile', lazy: async () => ({ Component: (await import('@/features/assistant/pages/ProfilePage')).AssistantProfilePage }) },
              { path: '*', lazy: async () => ({ Component: (await import('@/features/assistant/pages/NotFoundPage')).AssistantNotFoundPage }) },
            ],
          },
        ],
      },
    ],
  },
  {
    // Кабинет ученика и родителя — роль student_parent (backend: apps.portal;
    // apps.portal.access keeps it out of every other API).
    path: '/student',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['student_parent']} />,
        children: [
          {
            lazy: async () => ({ Component: (await import('@/features/studentPortal/StudentPortalLayout')).StudentPortalLayout }),
            children: [
              { index: true, lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/DashboardPage')).StudentDashboardPage }) },
              { path: 'schedule', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/SchedulePage')).StudentSchedulePage }) },
              { path: 'homework', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/HomeworkPages')).StudentHomeworkPage }) },
              { path: 'homework/:id', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/HomeworkPages')).StudentHomeworkDetailPage }) },
              { path: 'attendance', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/AttendancePage')).StudentAttendancePage }) },
              { path: 'reports', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/ReportsPage')).StudentReportsPage }) },
              { path: 'achievements', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/AchievementsPage')).StudentAchievementsPage }) },
              { path: 'leaderboard', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/LeaderboardPage')).StudentLeaderboardPage }) },
              { path: 'community', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/CommunityPage')).StudentCommunityPage }) },
              { path: 'community/u/:id', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/CommunityProfilePage')).StudentCommunityProfilePage }) },
              { path: 'payments', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/PaymentsPage')).StudentPaymentsPage }) },
              { path: 'profile', lazy: async () => ({ Component: (await import('@/features/studentPortal/pages/ProfilePage')).StudentProfilePage }) },
              { path: '*', element: <Navigate to="/student" replace /> },
            ],
          },
        ],
      },
    ],
  },
  {
    // Кабинет операционного директора — ему, директору и администратору
    // (backend: apps.operations.permissions.CanOversee).
    path: '/operations',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['operations_director', 'director', 'admin']} />,
        children: [
          {
            lazy: async () => ({ Component: (await import('@/features/operations/OperationsLayout')).OperationsLayout }),
            children: [
              { index: true, lazy: async () => ({ Component: (await import('@/features/operations/DashboardPage')).OperationsDashboardPage }) },
              { path: 'team-leads', lazy: async () => ({ Component: (await import('@/features/operations/AcademyStaffPage')).OperationsTeamLeadsPage }) },
              { path: 'students', lazy: async () => ({ Component: (await import('@/features/operations/AcademyStaffPage')).OperationsStudentsPage }) },
              { path: 'trainers', lazy: async () => ({ Component: (await import('@/features/operations/TrainersPage')).OperationsTrainersPage }) },
              { path: 'trainers/:id', lazy: async () => ({ Component: (await import('@/features/operations/TrainersPage')).OperationsTrainerDetailPage }) },
              { path: 'sales', lazy: async () => ({ Component: (await import('@/features/operations/DepartmentsPages')).OperationsSalesPage }) },
              { path: 'sales-head', lazy: async () => ({ Component: (await import('@/features/operations/DepartmentsPages')).OperationsHeadOfSalesPage }) },
              { path: 'marketing', lazy: async () => ({ Component: (await import('@/features/operations/DepartmentsPages')).OperationsMarketingPage }) },
              { path: 'hr', lazy: async () => ({ Component: (await import('@/features/operations/DepartmentsPages')).OperationsHrPage }) },
              // Посещаемость групп — таблицы по датам занятий (backend: apps.attendance_matrix).
              { path: 'attendance', lazy: async () => ({ Component: (await import('@/features/attendanceMatrix/rolePages')).OperationsAttendanceTablesPage }) },
              // Посещаемость сотрудников (раньше — /operations/attendance).
              { path: 'staff-attendance', lazy: async () => ({ Component: (await import('@/features/operations/ControlPages')).OperationsAttendancePage }) },
              { path: 'tasks', lazy: async () => ({ Component: (await import('@/features/tasks/TasksBoardPage')).TasksBoardPage }) },
              { path: 'daily', lazy: async () => ({ Component: (await import('@/features/operations/ControlPages')).OperationsDailyPage }) },
              { path: 'kpi', lazy: async () => ({ Component: (await import('@/features/operations/ControlPages')).OperationsKpiPage }) },
              { path: 'reports', lazy: async () => ({ Component: (await import('@/features/operations/AdminPages')).OperationsReportsPage }) },
              { path: 'issues', lazy: async () => ({ Component: (await import('@/features/operations/AdminPages')).OperationsIssuesPage }) },
              { path: 'settings', lazy: async () => ({ Component: (await import('@/features/operations/AdminPages')).OperationsSettingsPage }) },
              { path: 'employees', lazy: async () => ({ Component: (await import('@/features/operations/PeoplePages')).OperationsEmployeesPage }) },
              { path: 'employees/:id', lazy: async () => ({ Component: (await import('@/features/operations/PeoplePages')).OperationsEmployeePage }) },
              { path: 'departments/:key', lazy: async () => ({ Component: (await import('@/features/operations/PeoplePages')).OperationsDepartmentPage }) },
              // Академия — только просмотр (backend: /operations/academy/…).
              { path: 'academy', element: <Navigate to="/operations/academy/groups" replace /> },
              { path: 'academy/groups', lazy: async () => ({ Component: (await import('@/features/operations/AcademyPages')).OperationsAcademyGroupsPage }) },
              { path: 'academy/groups/:id', lazy: async () => ({ Component: (await import('@/features/operations/AcademyPages')).OperationsAcademyGroupPage }) },
              { path: 'academy/students', lazy: async () => ({ Component: (await import('@/features/operations/AcademyPages')).OperationsAcademyStudentsPage }) },
              { path: 'academy/students/:id', lazy: async () => ({ Component: (await import('@/features/operations/AcademyPages')).OperationsAcademyStudentPage }) },
              { path: 'academy/performance', lazy: async () => ({ Component: (await import('@/features/operations/AcademyPages')).OperationsAcademyPerformancePage }) },
              { path: 'academy/monthly', lazy: async () => ({ Component: (await import('@/features/operations/AcademyPages')).OperationsAcademyMonthlyPage }) },
              { path: 'academy/programs', lazy: async () => ({ Component: (await import('@/features/academicProgress/ProgramSettingsPage')).ProgramSettingsPage }) },
              { path: 'academy/attendance', lazy: async () => ({ Component: (await import('@/features/attendanceMatrix/AttendanceOverviewPage')).AttendanceOverviewPage }) },
              // Проекты студентов — только просмотр опубликованных (backend: apps.projects.access).
              { path: 'academy/projects', lazy: async () => ({ Component: (await import('@/features/projects/ProjectsPage')).ProjectsPage }) },
              { path: 'academy/projects/:id', lazy: async () => ({ Component: (await import('@/features/projects/ProjectDetailPage')).ProjectDetailPage }) },
              // Своя зарплата — та же страница и тот же API, что у тренеров и HR (/accounting/my/salary/).
              { path: 'my-salary', lazy: async () => ({ Component: (await import('@/features/accounting/MySalaryPage')).MySalaryPage }) },
              { path: '*', element: <Navigate to="/operations" replace /> },
            ],
          },
        ],
      },
    ],
  },
  {
    // Свои задачи, отчёты и уведомления — у каждого сотрудника (backend:
    // /api/v1/tasks/, /work-reports/ — чужие записи сервер не отдаёт).
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        lazy: async () => ({ Component: (await import('@/features/tasks/WorkspaceLayout')).WorkspaceLayout }),
        children: [
          { path: '/tasks', lazy: async () => ({ Component: (await import('@/features/tasks/MyTasksPage')).MyTasksPage }) },
          { path: '/tasks/:id', lazy: async () => ({ Component: (await import('@/features/tasks/TaskDetailPage')).TaskDetailPage }) },
          { path: '/work-reports', lazy: async () => ({ Component: (await import('@/features/tasks/WorkReportsPage')).WorkReportsPage }) },
        ],
      },
    ],
  },
  {
    // Бухгалтерия — Бухгалтер, Директор; Администратор только просматривает
    // (backend: apps.accounting.permissions). Свой layout, как у ассистента.
    path: '/accounting',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['accountant', 'director', 'admin']} />,
        children: [
          // Главная бухгалтерии — четыре карточки разделов, без sidebar (вне AccountingLayout).
          { index: true, lazy: async () => ({ Component: (await import('@/features/accounting/HomePage')).AccountingHomePage }) },
          {
            lazy: async () => ({ Component: (await import('@/features/accounting/AccountingLayout')).AccountingLayout }),
            children: [
              { path: 'payroll', lazy: async () => ({ Component: (await import('@/features/accounting/DashboardPage')).AccountingDashboardPage }) },
              { path: 'expenses', lazy: async () => ({ Component: (await import('@/features/accounting/ExpensesPage')).ExpensesPage }) },
              { path: 'finance', lazy: async () => ({ Component: (await import('@/features/accounting/FinancePanelPage')).FinancePanelPage }) },
              { path: 'cash', lazy: async () => ({ Component: (await import('@/features/accounting/CashFlowPage')).CashFlowPage }) },
              { path: 'payrolls/:id', lazy: async () => ({ Component: (await import('@/features/accounting/PayrollDetailPage')).PayrollDetailPage }) },
              { path: 'earnings', lazy: async () => ({ Component: (await import('@/features/accounting/EarningsPage')).EarningsPage }) },
              { path: 'payout-plan', lazy: async () => ({ Component: (await import('@/features/accounting/PayoutPlanPage')).PayoutPlanPage }) },
              { path: 'payout-plan/:id', lazy: async () => ({ Component: (await import('@/features/accounting/PayoutPlanDetailPage')).PayoutPlanDetailPage }) },
              { path: 'settings', lazy: async () => ({ Component: (await import('@/features/accounting/SalarySettingsPage')).SalarySettingsPage }) },
              { path: 'courses', lazy: async () => ({ Component: (await import('@/features/accounting/CoursesPage')).CoursesPage }) },
              { path: 'billing', element: <Navigate to="/finance" replace /> },
              { path: 'student-payments', lazy: async () => ({ Component: (await import('@/features/accounting/StudentPaymentsPage')).StudentPaymentsPage }) },
              { path: 'audit', lazy: async () => ({ Component: (await import('@/features/accounting/AuditPage')).AuditPage }) },
              { path: 'pricing', lazy: async () => ({ Component: (await import('@/features/accounting/PricingPage')).PricingPage }) },
              { path: 'analytics', lazy: async () => ({ Component: (await import('@/features/accounting/AnalyticsPage')).AnalyticsPage }) },
              { path: 'reports', lazy: async () => ({ Component: (await import('@/features/accounting/ReportsPage')).ReportsPage }) },
              { path: '*', element: <Navigate to="/accounting" replace /> },
            ],
          },
        ],
      },
    ],
  },
  {
    // Финансы студентов: договоры по программам, учебные месяцы, оплаты, чеки
    // (backend: apps.billing). Бухгалтер — всё; Директор — только просмотр;
    // Менеджер (ассистент) — договоры и статусы. Права проверяет backend.
    path: '/finance',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['accountant', 'director', 'admin', 'assistant']} />,
        children: [
          {
            lazy: async () => ({ Component: (await import('@/features/finance/FinanceLayout')).FinanceLayout }),
            children: [
              { index: true, lazy: async () => ({ Component: (await import('@/features/finance/DashboardPage')).FinanceDashboardPage }) },
              { path: 'to-pay', lazy: async () => ({ Component: (await import('@/features/finance/QueuePage')).ToPayPage }) },
              { path: 'soon', lazy: async () => ({ Component: (await import('@/features/finance/SoonPage')).SoonPage }) },
              { path: 'overdue', lazy: async () => ({ Component: (await import('@/features/finance/QueuePage')).OverduePage }) },
              { path: 'students', lazy: async () => ({ Component: (await import('@/features/finance/StudentsPage')).StudentsPage }) },
              { path: 'students/:profileId', lazy: async () => ({ Component: (await import('@/features/finance/StudentCardPage')).StudentCardPage }) },
              { path: 'contracts/new', lazy: async () => ({ Component: (await import('@/features/finance/NewContractPage')).NewContractPage }) },
              { path: 'payments', lazy: async () => ({ Component: (await import('@/features/finance/PaymentsPage')).PaymentsPage }) },
              { path: 'payments/new', lazy: async () => ({ Component: (await import('@/features/finance/AddPaymentPage')).AddPaymentPage }) },
              { path: 'prepayments', lazy: async () => ({ Component: (await import('@/features/finance/PrepaymentsPage')).PrepaymentsPage }) },
              { path: 'payments/:paymentId', lazy: async () => ({ Component: (await import('@/features/finance/PaymentDetailPage')).PaymentDetailPage }) },
              { path: 'receipts', lazy: async () => ({ Component: (await import('@/features/finance/ReceiptPage')).ReceiptsPage }) },
              { path: 'receipts/:receiptId', lazy: async () => ({ Component: (await import('@/features/finance/ReceiptPage')).ReceiptPage }) },
              { path: 'analytics', lazy: async () => ({ Component: (await import('@/features/finance/AnalyticsPage')).AnalyticsPage }) },
              { path: 'archive', lazy: async () => ({ Component: (await import('@/features/finance/ArchivePage')).ArchivePage }) },
              { path: 'archive/:studentId', lazy: async () => ({ Component: (await import('@/features/finance/ArchiveStudentPage')).ArchiveStudentPage }) },
              { path: 'plans', lazy: async () => ({ Component: (await import('@/features/finance/AdminPages')).PlansPage }) },
              { path: 'audit', lazy: async () => ({ Component: (await import('@/features/finance/AdminPages')).AuditPage }) },
              { path: 'settings', lazy: async () => ({ Component: (await import('@/features/finance/AdminPages')).SettingsPage }) },
              { path: '*', element: <Navigate to="/finance" replace /> },
            ],
          },
        ],
      },
    ],
  },
  {
    // Учёт прихода и ухода сотрудников по QR-коду офиса (backend:
    // apps.staff_attendance). Личная страница — у каждой категории своя;
    // /attendance/scan — куда ведёт QR, отсканированный камерой телефона.
    path: '/attendance',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        lazy: async () => ({ Component: (await import('@/features/staffAttendance/AttendanceLayout')).AttendanceLayout }),
        children: [
          { index: true, lazy: async () => ({ Component: (await import('@/features/staffAttendance/pages')).AttendanceHomeRedirect }) },
          { path: 'scan', lazy: async () => ({ Component: (await import('@/features/staffAttendance/pages')).ScanLandingPage }) },
          {
            element: <RequireRoles roles={['teacher']} redirectTo="/attendance" />,
            children: [{ path: 'teacher', lazy: async () => ({ Component: (await import('@/features/staffAttendance/pages')).TeacherAttendancePage }) }],
          },
          {
            element: <RequireRoles roles={['accountant']} redirectTo="/attendance" />,
            children: [{ path: 'accounting', lazy: async () => ({ Component: (await import('@/features/staffAttendance/pages')).AccountingAttendancePage }) }],
          },
          {
            element: <RequireRoles roles={['assistant']} redirectTo="/attendance" />,
            children: [{ path: 'assistant', lazy: async () => ({ Component: (await import('@/features/staffAttendance/pages')).AssistantAttendancePage }) }],
          },
          {
            element: <RequireRoles roles={['admin', 'director', 'team_lead']} redirectTo="/attendance" />,
            children: [{ path: 'office', lazy: async () => ({ Component: (await import('@/features/staffAttendance/pages')).OfficeAttendancePage }) }],
          },
          {
            // ДОП, РОП, операционный директор, HR, продажи, маркетинг.
            element: <RequireRoles roles={STAFF_ONLY_ROLES} redirectTo="/attendance" />,
            children: [{ path: 'staff', lazy: async () => ({ Component: (await import('@/features/staffAttendance/pages')).StaffAttendancePage }) }],
          },
          // Отчёты руководства/HR: доступ решает backend (admin/meta → 403 → назад в кабинет).
          { path: 'management', lazy: async () => ({ Component: (await import('@/features/staffAttendance/AdminAttendancePage')).ManagementAttendancePage }) },
          { path: '*', element: <Navigate to="/attendance" replace /> },
        ],
      },
    ],
  },
  {
    // HR-кабинет: главная, сотрудники, кандидаты, собеседования, вакансии,
    // отчёты, своя зарплата (backend: apps.users.hr, apps.recruitment — только HR-менеджер).
    path: '/hr',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['hr_manager']} redirectTo="/attendance" />,
        children: [
          {
            lazy: async () => ({ Component: (await import('@/features/hr/HrLayout')).HrLayout }),
            children: [
              { index: true, lazy: async () => ({ Component: (await import('@/features/hr/DashboardPage')).HrDashboardPage }) },
              { path: 'employees', lazy: async () => ({ Component: (await import('@/features/hr/EmployeesPage')).HrEmployeesPage }) },
              { path: 'employees/:id', lazy: async () => ({ Component: (await import('@/features/hr/EmployeeCardPage')).HrEmployeeCardPage }) },
              { path: 'candidates', lazy: async () => ({ Component: (await import('@/features/hr/CandidatesPage')).HrCandidatesPage }) },
              { path: 'candidates/:id', lazy: async () => ({ Component: (await import('@/features/hr/CandidateCardPage')).HrCandidateCardPage }) },
              { path: 'interviews', lazy: async () => ({ Component: (await import('@/features/hr/InterviewsPage')).HrInterviewsPage }) },
              { path: 'vacancies', lazy: async () => ({ Component: (await import('@/features/hr/VacanciesPage')).HrVacanciesPage }) },
              { path: 'vacancies/new', lazy: async () => ({ Component: (await import('@/features/hr/VacancyEditPage')).HrVacancyEditPage }) },
              { path: 'vacancies/:id', lazy: async () => ({ Component: (await import('@/features/hr/VacancyEditPage')).HrVacancyEditPage }) },
              { path: 'reports', lazy: async () => ({ Component: (await import('@/features/hr/ReportsPage')).HrReportsPage }) },
              // Своя зарплата HR — та же страница и тот же API, что у тренеров (/accounting/my/salary/).
              { path: 'my-salary', lazy: async () => ({ Component: (await import('@/features/accounting/MySalaryPage')).MySalaryPage }) },
              { path: '*', element: <Navigate to="/hr" replace /> },
            ],
          },
        ],
      },
    ],
  },
  {
    // Кабинет маркетинга: обзор, контент-план, задачи, отчёты, своя зарплата
    // (backend: apps.marketing — только сотрудники маркетинга и администратор).
    // Приход и уход — существующий механизм apps.staff_attendance (/attendance).
    path: '/marketing',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Кабинет маркетинга — только маркетингу (директор и администратор
        // попадают в «Управление сайтом»). Права проверяет сервер.
        element: <RequireRoles roles={['marketing', 'admin', 'director', 'sales_manager', 'rop', 'dop']} />,
        children: [
          {
            lazy: async () => ({ Component: (await import('@/features/marketing/MarketingLayout')).MarketingLayout }),
            children: [
              {
                element: <RequireRoles roles={['marketing']} redirectTo="/marketing/site" />,
                children: [
                  { index: true, lazy: async () => ({ Component: (await import('@/features/marketing/OverviewPage')).MarketingOverviewPage }) },
                  { path: 'content', lazy: async () => ({ Component: (await import('@/features/marketing/ContentPlanPage')).MarketingContentPlanPage }) },
                  { path: 'tasks', lazy: async () => ({ Component: (await import('@/features/marketing/TasksPage')).MarketingTasksPage }) },
                  { path: 'reports', lazy: async () => ({ Component: (await import('@/features/marketing/ReportsPage')).MarketingReportsPage }) },
                  { path: 'campaigns', lazy: async () => ({ Component: (await import('@/features/marketing/CampaignsPage')).MarketingCampaignsPage }) },
                  // Своя зарплата — та же страница и тот же API, что у тренеров и HR (/accounting/my/salary/).
                  { path: 'my-salary', lazy: async () => ({ Component: (await import('@/features/accounting/MySalaryPage')).MySalaryPage }) },
                  { path: '*', element: <Navigate to="/marketing" replace /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    // «Управление сайтом» — CMS публичного сайта (backend apps.website.cms):
    // контент, медиа, заявки и настройки — маркетингу, директору и
    // администратору; заявки — ещё и отделу продаж. Права проверяет сервер.
    path: '/marketing/site',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireRoles roles={['marketing', 'admin', 'director', 'sales_manager', 'rop', 'dop']} />,
        children: [
          {
            lazy: async () => ({ Component: (await import('@/features/siteCms/CmsLayout')).CmsLayout }),
            children: [
              {
                element: <RequireRoles roles={['marketing', 'admin', 'director']} redirectTo="/marketing/site/leads" />,
                children: [
                  { index: true, lazy: async () => ({ Component: (await import('@/features/siteCms/DashboardPage')).DashboardPage }) },
                  { path: 'pages', lazy: async () => ({ Component: (await import('@/features/siteCms/PagesPage')).PagesPage }) },
                  { path: 'pages/home', lazy: async () => ({ Component: (await import('@/features/siteCms/HomepagePage')).HomepagePage }) },
                  { path: 'pages/about', lazy: async () => ({ Component: (await import('@/features/siteCms/HomepagePage')).AboutPage }) },
                  // Старый адрес главной — внутри «Страниц сайта».
                  { path: 'home', element: <Navigate to="/marketing/site/pages/home" replace /> },
                  { path: 'projects', lazy: async () => ({ Component: (await import('@/features/siteCms/ProjectsPage')).ProjectsPage }) },
                  { path: 'media', lazy: async () => ({ Component: (await import('@/features/siteCms/MediaLibraryPage')).MediaLibraryPage }) },
                  { path: 'media/images', lazy: async () => { const { MediaLibraryPage } = await import('@/features/siteCms/MediaLibraryPage'); return { Component: () => <MediaLibraryPage key="image" kind="image" /> } } },
                  { path: 'media/videos', lazy: async () => { const { MediaLibraryPage } = await import('@/features/siteCms/MediaLibraryPage'); return { Component: () => <MediaLibraryPage key="video" kind="video" /> } } },
                  { path: 'contacts', lazy: async () => ({ Component: (await import('@/features/siteCms/ContactsPage')).ContactsPage }) },
                  { path: 'settings', element: <Navigate to="/marketing/site/settings/seo" replace /> },
                  { path: 'settings/:tab', lazy: async () => ({ Component: (await import('@/features/siteCms/SettingsPage')).SettingsPage }) },
                  // Новости, события, достижения, отзывы, команда, курсы, баннеры…
                  { path: ':resource', lazy: async () => ({ Component: (await import('@/features/siteCms/ContentListPage')).ContentListRoute }) },
                  { path: ':resource/:id', lazy: async () => ({ Component: (await import('@/features/siteCms/ContentEditorPage')).ContentEditorRoute }) },
                ],
              },
              { path: 'leads', lazy: async () => ({ Component: (await import('@/features/siteCms/LeadsPage')).LeadsPage }) },
              { path: 'leads/board', lazy: async () => ({ Component: (await import('@/features/siteCms/LeadsPage')).LeadsBoardPage }) },
              { path: '*', element: <Navigate to="/marketing/site" replace /> },
            ],
          },
        ],
      },
    ],
  },
  {
    // Центральная панель учёта посещаемости, офисы с QR-кодами и настройки.
    // Права (отчёты / исправления / управление) — с backend, см. admin/meta.
    path: '/admin/attendance',
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        lazy: async () => ({ Component: (await import('@/features/staffAttendance/AttendanceLayout')).AttendanceLayout }),
        children: [
          { index: true, lazy: async () => ({ Component: (await import('@/features/staffAttendance/AdminAttendancePage')).AdminAttendancePage }) },
          { path: 'locations', lazy: async () => ({ Component: (await import('@/features/staffAttendance/LocationsPage')).LocationsPage }) },
          { path: 'settings', lazy: async () => ({ Component: (await import('@/features/staffAttendance/SettingsPage')).SettingsPage }) },
          { path: '*', element: <Navigate to="/admin/attendance" replace /> },
        ],
      },
    ],
  },
  {
    // «OkurmenKIDS Schedule» — the PUBLIC schedule site: no login, its own
    // layout, only the public read-only API (/api/v1/public/schedule/ —
    // whitelisted fields, no personal data). Never behind ProtectedRoute.
    path: '/schedule',
    errorElement: <RouteErrorPage />,
    lazy: async () => ({ Component: (await import('@/features/scheduleSite/SiteLayout')).SiteLayout }),
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/scheduleSite/SchedulePage')).ScheduleIndex }) },
      { path: 'day', lazy: async () => ({ Component: (await import('@/features/scheduleSite/SiteRoutes')).SiteDayPage }) },
      { path: 'week', lazy: async () => ({ Component: (await import('@/features/scheduleSite/SiteRoutes')).SiteWeekPage }) },
      { path: '*', element: <Navigate to="/schedule" replace /> },
    ],
  },
  {
    // «OkurmenKIDS Leaderboard» — the PUBLIC leaderboard site: no login, its
    // own layout, only the public read-only API (/api/v1/public/leaderboard/ —
    // public names, opaque keys and XP; no personal data). Never behind
    // ProtectedRoute.
    path: '/leaderboard',
    errorElement: <RouteErrorPage />,
    lazy: async () => ({ Component: (await import('@/features/leaderboardSite/SiteLayout')).SiteLayout }),
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/leaderboardSite/LeaderboardPages')).StudentsLeaderboardPage }) },
      { path: 'groups', lazy: async () => ({ Component: (await import('@/features/leaderboardSite/LeaderboardPages')).GroupsLeaderboardPage }) },
      { path: '*', element: <Navigate to="/leaderboard" replace /> },
    ],
  },
  {
    // Карьерный сайт — ПУБЛИЧНЫЙ: без входа, свой layout, только публичный API
    // вакансий (/api/v1/public/careers/ — белый список полей, без внутренних
    // данных). Отклик — без регистрации. Никогда не за ProtectedRoute.
    path: '/careers',
    errorElement: <RouteErrorPage />,
    lazy: async () => ({ Component: (await import('@/features/careers/SiteLayout')).CareersLayout }),
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/careers/CareersHomePage')).CareersHomePage }) },
      { path: 'vacancies/:slug', lazy: async () => ({ Component: (await import('@/features/careers/VacancyPage')).VacancyPage }) },
      { path: 'privacy', lazy: async () => ({ Component: (await import('@/features/careers/PrivacyPage')).CareersPrivacyPage }) },
      { path: '*', element: <Navigate to="/careers" replace /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]))
