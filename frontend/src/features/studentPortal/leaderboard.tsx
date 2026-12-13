import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Minus, Sparkles } from 'lucide-react'

import { studentPortalApi } from '@/api/studentPortal'
import { cn } from '@/utils/cn'
import type { LeaderboardPeriodKind, PortalLeaderboard, PortalRankRow } from '@/types/studentPortal'

import { LIVE_QUERY, PORTAL_KEY, usePortal } from './context'
import { usePortalI18n } from './i18n'

/** «Рейтинг учеников»: the data comes from the backend's single XP ranking
 * (apps.leaderboard, via /portal/students/:id/leaderboard/) — nothing is
 * computed or invented here beyond picking which rows to show. */
export function useLeaderboard(period: LeaderboardPeriodKind) {
  const { student } = usePortal()
  return useQuery({
    queryKey: [...PORTAL_KEY, 'leaderboard', student.id, period],
    queryFn: () => studentPortalApi.leaderboard(student.id, period),
    ...LIVE_QUERY,
  })
}

/** Competition ranking inside a sub-list (equal XP shares a place), the same rule the server uses. */
export function localRanks(rows: PortalRankRow[]): number[] {
  return rows.map((row) => rows.findIndex((r) => r.xp === row.xp) + 1)
}

export function useRowName() {
  const { t } = usePortalI18n()
  const { student } = usePortal()
  return (row: PortalRankRow, me: PortalLeaderboard['me']) =>
    me && row.key === me.key ? student.full_name : row.hidden ? t('lb.hidden') : row.name
}

/** Public rows carry initials only (never a photo or contact data). */
export function RankAvatar({ row, size = 36, highlight = false }: { row: PortalRankRow; size?: number; highlight?: boolean }) {
  return (
    <span aria-hidden style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className={cn('flex shrink-0 items-center justify-center rounded-full font-extrabold',
        highlight ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-700')}>
      {row.hidden ? '?' : row.initials || '?'}
    </span>
  )
}

/** Movement against the previous comparable period; nothing is shown when there is no history. */
export function ChangeBadge({ change }: { change: PortalRankRow['change'] }) {
  const { t } = usePortalI18n()
  if (!change) return null
  if (change.status === 'new') {
    return <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-xp-ink" title={t('lb.change.new')}><Sparkles className="size-3.5" aria-hidden /><span className="sr-only">{t('lb.change.new')}</span></span>
  }
  const n = Math.abs(change.value)
  if (change.status === 'same') {
    return <span className="inline-flex text-ink-muted" title={t('lb.change.same')}><Minus className="size-3.5" aria-hidden /><span className="sr-only">{t('lb.change.same')}</span></span>
  }
  const up = change.status === 'up'
  return (
    <span className={cn('inline-flex items-center text-xs font-bold tabular-nums', up ? 'text-success' : 'text-danger')}>
      {up ? <ArrowUp className="size-3.5" aria-hidden /> : <ArrowDown className="size-3.5" aria-hidden />}
      <span aria-hidden>{n}</span>
      <span className="sr-only">{t(up ? 'lb.change.up' : 'lb.change.down', { n })}</span>
    </span>
  )
}
