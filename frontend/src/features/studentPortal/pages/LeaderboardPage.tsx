import { useState } from 'react'
import { Crown, Medal, Trophy, Zap } from 'lucide-react'

import { cn } from '@/utils/cn'
import type { LeaderboardPeriodKind, PortalRankRow } from '@/types/studentPortal'

import { usePortalI18n } from '../i18n'
import { ChangeBadge, RankAvatar, localRanks, useLeaderboard, useRowName } from '../leaderboard'
import { Empty, LoadError, Loading, PCard, PageTitle } from '../ui'

const PERIODS: LeaderboardPeriodKind[] = ['week', 'month', 'year']
type Scope = 'all' | 'group'

/** Gold / silver / bronze — one restrained treatment, brand-consistent. */
const PODIUM = {
  1: { ring: 'ring-xp', bg: 'bg-xp-soft', medal: 'bg-xp text-[#4a2f00]', height: 'pt-6', icon: Crown },
  2: { ring: 'ring-[#c3c7d4]', bg: 'bg-[#f4f5f9]', medal: 'bg-[#c3c7d4] text-[#2f3347]', height: 'pt-9', icon: Medal },
  3: { ring: 'ring-[#d9a679]', bg: 'bg-[#fbf1e8]', medal: 'bg-[#d9a679] text-[#4a2a0c]', height: 'pt-9', icon: Medal },
} as const

function PodiumSlot({ row, place, mine, name }: { row: PortalRankRow; place: 1 | 2 | 3; mine: boolean; name: string }) {
  const { t } = usePortalI18n()
  const style = PODIUM[place]
  const Icon = style.icon
  return (
    <li className={cn('flex min-w-0 flex-col items-center rounded-[var(--ok-radius-lg)] px-2 pb-4 text-center ring-1', style.bg, style.ring, style.height, place === 1 && 'sm:order-2', place === 2 && 'sm:order-1', place === 3 && 'sm:order-3')}
      aria-label={`${t('lb.place', { n: row.rank })}: ${name}, ${row.xp} XP`}>
      <span className={cn('mb-2 flex size-7 items-center justify-center rounded-full', style.medal)}><Icon className="size-4" aria-hidden /></span>
      <RankAvatar row={row} size={place === 1 ? 52 : 44} highlight={mine} />
      <span className="mt-2 w-full truncate text-sm font-bold text-ink">{name}</span>
      <span className="mt-0.5 text-sm font-extrabold tabular-nums text-ink">{row.xp} <span className="text-xs font-semibold text-ink-secondary">XP</span></span>
      <span className="mt-1 text-xs font-semibold text-ink-secondary">{t('lb.place', { n: row.rank })}</span>
    </li>
  )
}

export function StudentLeaderboardPage() {
  const { t, date } = usePortalI18n()
  const [period, setPeriod] = useState<LeaderboardPeriodKind>('month')
  const [scope, setScope] = useState<Scope>('all')
  const { data, isPending, isError, refetch, isFetching } = useLeaderboard(period)
  const nameOf = useRowName()

  const rows: PortalRankRow[] = data ? (scope === 'group' ? data.group.top : data.top) : []
  const ranks = scope === 'group' ? localRanks(rows) : rows.map((r) => r.rank)
  const shown = rows.map((row, i) => ({ row, rank: ranks[i] }))
  const me = data?.me ?? null
  const myShown = me ? shown.find((s) => s.row.key === me.key) : undefined
  const myRank = me ? (scope === 'group' ? data?.group.me?.rank : me.rank) : null
  const podium = shown.slice(0, 3).filter((s) => s.rank <= 3)
  const list = shown.filter((s) => !podium.includes(s))

  return (
    <div className="space-y-5">
      <PageTitle title={t('lb.title')} subtitle={t('lb.subtitle')} />

      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label={t('lb.period.label')} className="inline-flex rounded-[var(--ok-radius-md)] bg-surface p-1 ring-1 ring-border">
          {PERIODS.map((p) => (
            <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)}
              className={cn('sp-press min-h-10 rounded-[var(--ok-radius-sm)] px-4 text-sm font-semibold', period === p ? 'bg-brand-500 text-white' : 'text-ink-secondary hover:bg-surface-hover')}>
              {t(`lb.period.${p}`)}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t('lb.scope.label')} className="inline-flex rounded-[var(--ok-radius-md)] bg-surface p-1 ring-1 ring-border">
          {(['all', 'group'] as Scope[]).map((s) => (
            <button key={s} type="button" aria-pressed={scope === s} onClick={() => setScope(s)}
              className={cn('sp-press min-h-10 rounded-[var(--ok-radius-sm)] px-4 text-sm font-semibold', scope === s ? 'bg-brand-500 text-white' : 'text-ink-secondary hover:bg-surface-hover')}>
              {t(`lb.scope.${s}`)}
            </button>
          ))}
        </div>
        {data ? (
          <p className="text-xs text-ink-muted">
            {t('lb.weekOf', { from: date(data.period.start, true), to: date(data.period.end, true) })} · {t('lb.participants', { n: data.participants })}
          </p>
        ) : null}
      </div>

      {isPending ? <Loading /> : isError || !data ? <LoadError onRetry={() => void refetch()} /> : (
        <div className={cn('space-y-5 transition-opacity duration-200', isFetching && 'opacity-70')}>
          {/* My position */}
          <PCard className="!border-xp/60 !bg-xp-soft">
            {me && myRank ? (
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                <div className="flex items-center gap-4">
                  <span className="flex size-14 items-center justify-center rounded-[var(--ok-radius-md)] bg-xp text-2xl font-extrabold tabular-nums text-[#4a2f00]" aria-label={t('lb.place', { n: myRank })}>{myRank}</span>
                  <div>
                    <p className="text-xs font-semibold text-ink-secondary">{scope === 'group' ? t('lb.groupPlace') : t('lb.myRank')}</p>
                    <p className="text-lg font-extrabold text-ink">
                      {scope === 'group' && data.group.me ? `${t('lb.place', { n: myRank })} ${t('lb.of', { n: data.group.me.of })}` : `${t('lb.place', { n: myRank })} ${t('lb.of', { n: data.participants })}`}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-secondary">{t('lb.myXp')}</p>
                  <p className="flex items-center gap-1 text-lg font-extrabold tabular-nums text-ink"><Zap className="size-4 text-xp-ink" aria-hidden />{me.xp}</p>
                </div>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-sm font-semibold text-ink">
                    {scope === 'all'
                      ? me.xp_to_next_place > 0 && me.next_place_rank ? t('lb.toNext', { rank: me.next_place_rank, n: me.xp_to_next_place }) : me.rank === 1 ? t('lb.leading') : t('lb.tied')
                      : myRank === 1 ? t('lb.leading') : ''}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary"><ChangeBadge change={me.change} /></p>
                </div>
              </div>
            ) : (
              <p className="text-sm font-semibold text-ink">{scope === 'group' && !data.group.name ? t('lb.noGroup') : t('lb.noMe')}</p>
            )}
          </PCard>

          {rows.length === 0 ? (
            <PCard><Empty>{t('lb.empty')}</Empty></PCard>
          ) : (
            <>
              {podium.length ? (
                <section aria-label={t('lb.top')}>
                  <ol className="grid grid-cols-3 items-end gap-2 sm:gap-4">
                    {podium.map(({ row, rank }) => (
                      <PodiumSlot key={row.key} row={{ ...row, rank }} place={Math.min(rank, 3) as 1 | 2 | 3} name={nameOf(row, me)} mine={me?.key === row.key} />
                    ))}
                  </ol>
                </section>
              ) : null}

              {list.length || (me && !myShown) ? (
                <PCard title={t('lb.top')} icon={<Trophy className="size-4" aria-hidden />} padded={false}>
                  <ol className="divide-y divide-border px-2 pb-2 pt-2">
                    {list.map(({ row, rank }) => {
                      const mine = me?.key === row.key
                      return (
                        <li key={row.key} aria-current={mine ? 'true' : undefined}
                          className={cn('flex items-center gap-3 rounded-[var(--ok-radius-md)] px-3 py-3', mine && 'bg-brand-50')}>
                          <span className="w-7 shrink-0 text-center text-sm font-extrabold tabular-nums text-ink-secondary">{rank}</span>
                          <RankAvatar row={row} highlight={mine} />
                          <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">
                            {nameOf(row, me)}{mine ? <span className="ml-2 rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-white">{t('lb.you')}</span> : null}
                          </span>
                          {scope === 'all' ? <ChangeBadge change={row.change} /> : null}
                          <span className="shrink-0 text-sm font-extrabold tabular-nums text-ink">{row.xp}<span className="ml-1 text-xs font-semibold text-ink-muted">XP</span></span>
                        </li>
                      )
                    })}
                    {/* Always find yourself, even far below the visible top. */}
                    {me && !myShown ? (
                      <li aria-current="true" className="mt-1 flex items-center gap-3 rounded-[var(--ok-radius-md)] bg-brand-50 px-3 py-3">
                        <span className="w-7 shrink-0 text-center text-sm font-extrabold tabular-nums text-brand-700">{scope === 'group' ? data.group.me?.rank : me.rank}</span>
                        <RankAvatar row={me} highlight />
                        <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{nameOf(me, me)}<span className="ml-2 rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-white">{t('lb.you')}</span></span>
                        <span className="shrink-0 text-sm font-extrabold tabular-nums text-ink">{me.xp}<span className="ml-1 text-xs font-semibold text-ink-muted">XP</span></span>
                      </li>
                    ) : null}
                  </ol>
                </PCard>
              ) : null}
            </>
          )}
          <p className="text-xs leading-relaxed text-ink-muted">{t('lb.privacy')}</p>
        </div>
      )}
    </div>
  )
}
