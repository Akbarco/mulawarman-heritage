import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '../../lib/utils'

const AURA_MAP = {
  indigo: 'kpi-aura-indigo',
  sky: 'kpi-aura-sky',
  violet: 'kpi-aura-violet',
  emerald: 'kpi-aura-emerald',
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  subtext,
  aura = 'indigo',
  actionLabel,
  onAction,
  badge,
  className,
}) {
  return (
    <div
      className={cn(
        'relative rounded-2xl border border-slate-200/90 dark:border-[#323232] bg-white dark:bg-[#222222] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none overflow-hidden flex flex-col justify-between gap-4 transition-all hover:border-slate-300 dark:hover:border-[#464646]',
        className
      )}
    >
      {/* Taskk-inspired subtle pastel top gradient mesh */}
      <div className={cn('absolute inset-0 pointer-events-none', AURA_MAP[aura] || AURA_MAP.indigo)} />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="w-9 h-9 rounded-xl bg-white/95 dark:bg-[#2B2B2B]/95 border border-slate-200/90 dark:border-[#3D3D3D] shadow-2xs flex items-center justify-center text-slate-700 dark:text-neutral-200 shrink-0">
          {Icon && <Icon className="w-4 h-4" />}
        </div>

        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 dark:bg-[#2B2B2B]/95 hover:bg-white dark:hover:bg-[#303030] border border-slate-200 dark:border-[#3D3D3D] text-[11px] font-medium text-slate-700 dark:text-neutral-200 hover:text-indigo-700 dark:hover:text-indigo-300 shadow-2xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        ) : (
          badge || null
        )}
      </div>

      <div className="relative z-10 space-y-0.5">
        <div className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-neutral-100 tabular-nums leading-none">
          {value}
        </div>
        <div className="text-xs font-medium text-slate-600 dark:text-neutral-300 pt-1">{label}</div>
        {subtext && <div className="text-[11px] text-slate-500 dark:text-neutral-400">{subtext}</div>}
      </div>
    </div>
  )
}
