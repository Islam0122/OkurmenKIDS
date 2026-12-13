import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  BarChart3, BookOpen, BookOpenCheck, CalendarDays, Check, ChevronDown, Crown, Home, LogOut, MoreHorizontal, TrendingUp, Trophy, UserCheck,
  UserRound, UsersRound, Wallet, X,
} from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

import logo from '@/assets/logo.png'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/utils/cn'

import { PortalProvider, usePortal, usePortalMe } from './context'
import { PortalI18nProvider, usePortalI18n } from './i18n'
import type { Lang } from './i18n'
import { ChangePasswordForm } from './pages/ProfilePage'
import { Avatar, LoadError, Loading } from './ui'

/**
 * Кабинет ученика и родителя (/student).
 *
 * Desktop (lg+): a fixed sidebar — compact logo, the student card (with the
 * child switcher for families with several children), icon navigation with
 * a clear active state, language switch and logout. Phone and tablet: a
 * compact top bar and a bottom navigation of the four main sections plus
 * «Дагы», a bottom sheet with the rest. Payments appear only when the
 * family's account may see them (PortalAccount.can_view_payments).
 *
 * Until the temporary password is replaced, only the password form is shown
 * (the backend refuses every data request meanwhile — apps.portal.access).
 */

type NavKey = 'nav.home' | 'nav.learning' | 'nav.progress' | 'nav.more' | 'nav.schedule' | 'nav.homework' | 'nav.attendance' | 'nav.reports'
  | 'nav.achievements' | 'nav.leaderboard' | 'nav.community' | 'nav.payments' | 'nav.profile'
interface NavLeaf { to: string; key: NavKey; icon: typeof Home; end?: boolean; payments?: boolean }
interface NavSection { id: 'home' | 'learning' | 'progress' | 'more'; key: NavKey; short: 'nav.short.home' | 'nav.short.learning' | 'nav.short.progress' | 'nav.short.more'; icon: typeof Home; to?: string; children: NavLeaf[] }

/** EXACTLY four primary items. «Главная» is a page; the other three group the
 * existing student routes (none was removed or renamed). */
const SECTIONS: NavSection[] = [
  { id: 'home', key: 'nav.home', short: 'nav.short.home', icon: Home, to: '/student', children: [] },
  { id: 'learning', key: 'nav.learning', short: 'nav.short.learning', icon: BookOpen, children: [
    { to: '/student/schedule', key: 'nav.schedule', icon: CalendarDays },
    { to: '/student/homework', key: 'nav.homework', icon: BookOpenCheck },
  ] },
  { id: 'progress', key: 'nav.progress', short: 'nav.short.progress', icon: TrendingUp, children: [
    { to: '/student/attendance', key: 'nav.attendance', icon: UserCheck },
    { to: '/student/reports', key: 'nav.reports', icon: BarChart3 },
    { to: '/student/achievements', key: 'nav.achievements', icon: Trophy },
    { to: '/student/leaderboard', key: 'nav.leaderboard', icon: Crown },
  ] },
  { id: 'more', key: 'nav.more', short: 'nav.short.more', icon: MoreHorizontal, children: [
    { to: '/student/community', key: 'nav.community', icon: UsersRound },
    { to: '/student/payments', key: 'nav.payments', icon: Wallet, payments: true },
    { to: '/student/profile', key: 'nav.profile', icon: UserRound },
  ] },
]

const isUnder = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`)
const sectionActive = (section: NavSection, pathname: string) =>
  section.to ? pathname === section.to : section.children.some((c) => isUnder(pathname, c.to))

function LangSwitch({ className }: { className?: string }) {
  const { lang, setLang } = usePortalI18n()
  return (
    <div className={cn('inline-flex rounded-xl bg-surface-muted p-1 text-xs font-bold', className)} role="group" aria-label="Язык / Тил">
      {(['ru', 'ky'] as Lang[]).map((code) => (
        <button key={code} type="button" onClick={() => setLang(code)} aria-pressed={lang === code}
          className={cn('sp-press min-w-9 rounded-lg px-2.5 py-1.5 uppercase', lang === code ? 'bg-surface text-brand-700 shadow-sm' : 'text-ink-muted hover:text-ink')}>
          {code === 'ru' ? 'RU' : 'KG'}
        </button>
      ))}
    </div>
  )
}

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) close() }
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open, close])
  return ref
}

/** The student card: who is shown, and — for a family with several children — the switch. */
function StudentCard({ compact = false }: { compact?: boolean }) {
  const { me, student, selectStudent } = usePortal()
  const { t } = usePortalI18n()
  const [open, setOpen] = useState(false)
  const ref = useOutsideClose(open, () => setOpen(false))
  const many = me.students.length > 1
  return (
    <div ref={ref} className="relative">
      <button type="button" disabled={!many} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="listbox"
        aria-label={`${t('switcher.label')}: ${student.full_name}`}
        className={cn('sp-press flex w-full items-center gap-3 text-left',
          compact ? 'rounded-full p-0.5' : 'rounded-2xl bg-gradient-to-br from-brand-50 to-surface p-3 ring-1 ring-brand-100',
          many && !compact && 'hover:ring-brand-200')}>
        <Avatar student={student} size={compact ? 'sm' : 'md'} />
        {!compact ? (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-ink">{student.full_name}</span>
            <span className="block truncate text-xs font-medium text-ink-secondary">{student.group?.name ?? '—'}{student.course ? ` · ${student.course.name}` : ''}</span>
          </span>
        ) : null}
        {many && !compact ? <ChevronDown className={cn('size-4 shrink-0 text-ink-muted transition-transform', open && 'rotate-180')} aria-hidden /> : null}
      </button>
      {open ? (
        <ul role="listbox" className={cn('sp-rise absolute z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-xl', compact ? 'right-0' : 'left-0')}>
          {me.students.map((child) => (
            <li key={child.id}>
              <button type="button" role="option" aria-selected={child.id === student.id}
                onClick={() => { selectStudent(child.id); setOpen(false) }}
                className={cn('flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-surface-hover', child.id === student.id && 'bg-brand-50')}>
                <Avatar student={child} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{child.full_name}</span>
                  <span className="block truncate text-xs text-ink-secondary">{child.group?.name ?? '—'}</span>
                </span>
                {child.id === student.id ? <Check className="size-4 text-brand-600" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function Logo({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={logo} alt="" className="size-9 shrink-0 object-contain" />
      <span className="leading-tight">
        <span className="block text-[15px] font-extrabold tracking-tight text-ink">Okurmen<span className="text-brand-600">KIDS</span></span>
        {subtitle ? <span className="block text-[11px] font-medium text-ink-muted">{subtitle}</span> : null}
      </span>
    </div>
  )
}

function LeafLink({ item, onClick, nested = false }: { item: NavLeaf; onClick?: () => void; nested?: boolean }) {
  const { t } = usePortalI18n()
  return (
    <NavLink to={item.to} end={item.end} onClick={onClick}
      className={({ isActive }) => cn('sp-press flex items-center gap-3 rounded-[var(--ok-radius-md)] text-sm font-semibold',
        nested ? 'py-2 pl-11 pr-3' : 'px-3 py-2.5',
        isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-secondary hover:bg-surface-hover hover:text-ink')}>
      {!nested ? <item.icon className="size-5 text-brand-600" aria-hidden /> : null}
      {t(item.key)}
    </NavLink>
  )
}

/** One of the four primary items. «Главная» is a link; the others are
 * disclosures that open onto their pages (the section holding the current
 * page is open and highlighted). */
function SidebarSection({ section, items, pathname, open, onToggle }: {
  section: NavSection; items: NavLeaf[]; pathname: string; open: boolean; onToggle: () => void
}) {
  const { t } = usePortalI18n()
  const active = sectionActive(section, pathname)
  const base = 'sp-press flex w-full items-center gap-3 rounded-[var(--ok-radius-md)] px-3 py-2.5 text-left text-sm font-bold'
  if (section.to) {
    return (
      <NavLink to={section.to} end className={({ isActive }) => cn(base, isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-surface-hover')}>
        <section.icon className="size-5 text-brand-600" aria-hidden />{t(section.key)}
      </NavLink>
    )
  }
  const panel = `sp-nav-${section.id}`
  return (
    <div>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={panel}
        className={cn(base, active && !open ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-surface-hover')}>
        <section.icon className="size-5 text-brand-600" aria-hidden />
        <span className="flex-1">{t(section.key)}</span>
        <ChevronDown className={cn('size-4 text-ink-muted transition-transform duration-200', open && 'rotate-180')} aria-hidden />
      </button>
      {open ? (
        <div id={panel} className="mt-0.5 space-y-0.5">
          {items.map((item) => <LeafLink key={item.to} item={item} nested />)}
        </div>
      ) : null}
    </div>
  )
}

/** Phone / tablet: the section's pages in a bottom sheet. */
function SectionSheet({ section, items, onClose }: { section: NavSection; items: NavLeaf[]; onClose: () => void }) {
  const { t } = usePortalI18n()
  const { logout } = useAuth()
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t(section.key)}>
      <button type="button" className="absolute inset-0 bg-ink/30" aria-label={t('nav.close')} onClick={onClose} tabIndex={-1} />
      <div className="sp-sheet absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-surface px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 shadow-2xl">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-ink">{t(section.key)}</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t('nav.close')}
            className="sp-press flex size-10 items-center justify-center rounded-full text-ink-secondary hover:bg-surface-hover"><X className="size-5" aria-hidden /></button>
        </div>
        {section.id === 'more' ? <div className="mb-3"><StudentCard /></div> : null}
        <nav className="grid gap-1.5" aria-label={t(section.key)}>
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={onClose}
              className={({ isActive }) => cn('sp-press flex min-h-12 items-center gap-3 rounded-[var(--ok-radius-md)] px-3 text-sm font-semibold',
                isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-surface-hover')}>
              <item.icon className="size-5 text-brand-600" aria-hidden />{t(item.key)}
            </NavLink>
          ))}
        </nav>
        {section.id === 'more' ? (
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <LangSwitch />
            <button type="button" onClick={logout} className="sp-press inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-secondary hover:bg-surface-hover hover:text-ink">
              <LogOut className="size-4" aria-hidden />{t('nav.logout')}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Shell() {
  const { me, student } = usePortal()
  const { t } = usePortalI18n()
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const [sheet, setSheet] = useState<NavSection['id'] | null>(null)
  const [opened, setOpened] = useState<Set<NavSection['id']>>(new Set())
  useEffect(() => setSheet(null), [pathname])

  // Payments appear only when the family's account may see them.
  const sections = SECTIONS.map((s) => ({ section: s, items: s.children.filter((c) => !c.payments || me.can_view_payments) }))
  const activeId = sections.find(({ section }) => sectionActive(section, pathname))?.section.id
  const sheetData = sections.find(({ section }) => section.id === sheet)

  return (
    <div className="sp-root min-h-dvh overflow-x-hidden">
      <a href="#sp-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:shadow-lg">
        {t('nav.skip')}
      </a>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[15.5rem] flex-col border-r border-border bg-surface px-3 pb-4 pt-5 lg:flex">
        <div className="mb-5 px-2"><Logo subtitle={t('brand.portal')} /></div>
        <StudentCard />
        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto" aria-label={t('brand.portal')}>
          {sections.map(({ section, items }) => (
            <SidebarSection key={section.id} section={section} items={items} pathname={pathname}
              open={opened.has(section.id) || activeId === section.id}
              onToggle={() => setOpened((prev) => {
                const next = new Set(prev)
                // The section holding the current page stays open: a toggle on it is a no-op.
                if (activeId !== section.id) { if (next.has(section.id)) next.delete(section.id); else next.add(section.id) }
                return next
              })} />
          ))}
        </nav>
        <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
          <LangSwitch />
          <button type="button" onClick={logout} className="sp-press inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-semibold text-ink-secondary hover:bg-surface-hover hover:text-ink">
            <LogOut className="size-4" aria-hidden />{t('nav.logout')}
          </button>
        </div>
      </aside>

      {/* Phone / tablet top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <LangSwitch />
          <StudentCard compact />
        </div>
      </header>

      <main id="sp-main" tabIndex={-1} className="px-4 pb-28 pt-5 outline-none sm:px-6 sm:pt-7 lg:ml-[15.5rem] lg:px-10 lg:pb-14 lg:pt-9">
        <div className="mx-auto w-full max-w-6xl">
          <Outlet key={student.id} />
        </div>
      </main>

      {/* Phone / tablet bottom navigation — the same four items */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" aria-label={t('brand.portal')}>
        <div className="mx-auto grid max-w-lg grid-cols-4 px-1">
          {sections.map(({ section }) => {
            const active = activeId === section.id
            const cls = cn('sp-press flex min-h-14 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-semibold', active ? 'text-brand-700' : 'text-ink-muted')
            const icon = (
              <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200', active && 'bg-brand-50')}>
                <section.icon className="size-5" aria-hidden />
              </span>
            )
            return section.to ? (
              <NavLink key={section.id} to={section.to} end aria-label={t(section.key)} className={cls}>
                {icon}<span className="max-w-full truncate px-0.5" aria-hidden>{t(section.short)}</span>
              </NavLink>
            ) : (
              <button key={section.id} type="button" onClick={() => setSheet(section.id)} aria-haspopup="dialog" aria-expanded={sheet === section.id}
                aria-label={t(section.key)} className={cls}>
                {icon}<span className="max-w-full truncate px-0.5" aria-hidden>{t(section.short)}</span>
              </button>
            )
          })}
        </div>
      </nav>
      {sheetData ? <SectionSheet section={sheetData.section} items={sheetData.items} onClose={() => setSheet(null)} /> : null}
    </div>
  )
}

function Gate({ children }: { children?: ReactNode }) {
  const { data: me, isPending, isError, refetch } = usePortalMe()
  const { t } = usePortalI18n()
  const { logout } = useAuth()
  if (isPending) return <div className="sp-root mx-auto max-w-5xl p-6"><Loading /></div>
  if (isError || !me) return <div className="sp-root mx-auto max-w-lg p-6"><LoadError onRetry={() => void refetch()} /></div>
  if (me.must_change_password) {
    return (
      <div className="sp-root flex min-h-dvh items-center justify-center bg-[var(--ok-background)] px-4 py-10">
        <div className="sp-card sp-rise w-full max-w-md p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <Logo />
            <LangSwitch />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">{t('pwd.title')}</h1>
          <p className="mb-6 mt-1.5 text-sm leading-relaxed text-ink-secondary">{t('pwd.subtitle')}</p>
          <ChangePasswordForm onDone={() => void refetch()} />
          <button type="button" onClick={logout} className="mt-4 text-sm font-medium text-ink-secondary hover:text-ink">{t('nav.logout')}</button>
        </div>
      </div>
    )
  }
  if (me.students.length === 0) return <div className="sp-root mx-auto max-w-lg p-6"><LoadError onRetry={() => void refetch()} /></div>
  return <PortalProvider me={me}>{children ?? <Shell />}</PortalProvider>
}

export function StudentPortalLayout() {
  // Re-points the brand tokens (index.css `.sp-theme`) for this cabinet only —
  // on <html>, so dialogs rendered in portals take them too; removed on leave.
  useEffect(() => {
    document.documentElement.classList.add('sp-theme')
    return () => document.documentElement.classList.remove('sp-theme')
  }, [])
  return (
    <PortalI18nProvider>
      <Gate />
    </PortalI18nProvider>
  )
}
