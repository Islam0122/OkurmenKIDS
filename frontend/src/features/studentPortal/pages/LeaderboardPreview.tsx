import { Crown } from 'lucide-react'
import { Link } from 'react-router-dom'

import { cn } from '@/utils/cn'

import { usePortalI18n } from '../i18n'
import { RankAvatar, useLeaderboard, useRowName } from '../leaderboard'
import { CARD_LINK, Empty, PCard, Skeleton } from '../ui'

/** Dashboard widget: my place + the top three (this month), same data as the full page. */
export function LeaderboardPreview() {
  const { t } = usePortalI18n()
  const { data, isPending, isError } = useLeaderboard('month')
  const nameOf = useRowName()
  const action = <Link to="/student/leaderboard" className={CARD_LINK}>{t('lb.viewAll')}</Link>
  return (
    <PCard title={`${t('lb.preview')} · ${t('lb.previewPeriod')}`} icon={<Crown className="size-4" aria-hidden />} action={action}>
      {isPending ? <Skeleton className="h-28" /> : isError || !data ? <Empty>{t('common.error')}</Empty> : (
        <>
          <p className="mb-3 text-sm font-semibold text-ink">
            {data.me ? <>{t('lb.myRank')}: <span className="rounded-md bg-xp px-1.5 py-0.5 font-extrabold tabular-nums text-[#4a2f00]">{data.me.rank}</span> · {data.me.xp} XP</> : t('lb.noMe')}
          </p>
          {data.top.length ? (
            <ol className="space-y-1.5">
              {data.top.slice(0, 3).map((row) => {
                const mine = data.me?.key === row.key
                return (
                  <li key={row.key} className={cn('flex items-center gap-2.5 rounded-[var(--ok-radius-md)] px-2 py-1.5', mine && 'bg-brand-50')}>
                    <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums', row.rank === 1 ? 'bg-xp text-[#4a2f00]' : 'bg-surface-muted text-ink-secondary')}>{row.rank}</span>
                    <RankAvatar row={row} size={28} highlight={mine} />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{nameOf(row, data.me)}</span>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-ink">{row.xp} XP</span>
                  </li>
                )
              })}
            </ol>
          ) : <Empty>{t('lb.empty')}</Empty>}
        </>
      )}
    </PCard>
  )
}
