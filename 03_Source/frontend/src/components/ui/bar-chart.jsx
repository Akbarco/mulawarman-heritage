import React, { useState } from 'react'
import { cn } from '../../lib/utils'

/**
 * Lightweight interactive bar chart styled after Taskk dashboard bars,
 * supporting both Light Mode and Dark Mode cleanly.
 */
export function InteractiveBarChart({
  data = [],
  unit = '%',
  maxVal = 100,
  primaryLabel = 'Utama',
  secondaryLabel,
  height = 210,
  className,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null)

  const defaultHighlight = data.findIndex((d) => d.highlight)
  const activeIdx = hoveredIdx !== null ? hoveredIdx : defaultHighlight >= 0 ? defaultHighlight : 0

  const chartHeight = height - 42
  const ticks = [1, 0.75, 0.5, 0.25, 0]

  return (
    <div className={cn('relative select-text', className)}>
      <div className="relative" style={{ height: `${height}px` }}>
        {/* Horizontal dashed gridlines & Y-axis labels */}
        <div className="absolute inset-x-0 top-2 bottom-8 flex flex-col justify-between pointer-events-none">
          {ticks.map((t, idx) => {
            const labelVal = Math.round(maxVal * t)
            const formatted =
              maxVal >= 10000
                ? `${Math.round(labelVal / 1000)}k`
                : `${labelVal}${unit}`
            return (
              <div key={idx} className="flex items-center gap-2.5 w-full">
                <span className="w-10 text-right text-[10px] font-mono text-slate-400 dark:text-neutral-400 tabular-nums shrink-0">
                  {formatted}
                </span>
                <div className="flex-1 border-b border-dashed border-slate-200/90 dark:border-[#323232]" />
              </div>
            )
          })}
        </div>

        {/* Columns area */}
        <div className="relative h-full pl-12 pr-2 pt-2 pb-8 flex items-end justify-around gap-2 sm:gap-4">
          {data.map((item, idx) => {
            const isHighlighted = activeIdx === idx
            const pRatio = Math.max(0.04, Math.min(1, (item.primary || 0) / maxVal))
            const sRatio =
              item.secondary !== undefined
                ? Math.max(0.04, Math.min(1, (item.secondary || 0) / maxVal))
                : null

            return (
              <div
                key={item.label || idx}
                tabIndex={0}
                role="button"
                aria-label={`${item.label}: ${item.primaryDisplay || item.primary}${unit}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                className="relative flex-1 h-full flex flex-col justify-end items-center group cursor-pointer focus:outline-none"
              >
                {/* Floating Dark Tooltip */}
                {hoveredIdx === idx && (
                  <div className="absolute -top-2 z-20 -translate-y-full bg-slate-900 dark:bg-[#2B2B2B] text-white rounded-xl px-3 py-2 shadow-xl text-[11px] whitespace-nowrap pointer-events-none border border-slate-800 dark:border-[#3D3D3D]">
                    <div className="font-semibold text-slate-100 mb-1">{item.tooltipTitle || item.label}</div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                        {primaryLabel}:
                      </span>
                      <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                        {item.primaryDisplay || `${item.primary}${unit}`}
                      </span>
                    </div>
                    {sRatio !== null && secondaryLabel && (
                      <div className="flex items-center justify-between gap-3 mt-0.5">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                          {secondaryLabel}:
                        </span>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {item.secondaryDisplay || `${item.secondary}${unit}`}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Paired / Single Bars */}
                <div className="w-full flex items-end justify-center gap-1.5" style={{ height: `${chartHeight}px` }}>
                  <div
                    className={cn(
                      'w-full max-w-[26px] rounded-t-lg transition-all duration-200',
                      isHighlighted
                        ? 'bg-gradient-to-b from-indigo-500 to-indigo-600 shadow-xs'
                        : 'bg-slate-200/80 dark:bg-[#2B2B2B] group-hover:bg-indigo-300 dark:group-hover:bg-indigo-500/60'
                    )}
                    style={{ height: `${Math.round(pRatio * 100)}%` }}
                  />
                  {sRatio !== null && (
                    <div
                      className={cn(
                        'w-full max-w-[26px] rounded-t-lg transition-all duration-200',
                        isHighlighted
                          ? 'bg-gradient-to-b from-sky-400 to-cyan-500 shadow-xs'
                          : 'bg-slate-100 dark:bg-[#282828] border border-slate-200/70 dark:border-[#363636] group-hover:bg-sky-200 dark:group-hover:bg-sky-500/50'
                      )}
                      style={{ height: `${Math.round(sRatio * 100)}%` }}
                    />
                  )}
                </div>

                {/* X-axis label */}
                <span
                  className={cn(
                    'absolute -bottom-6 text-[11px] font-medium truncate max-w-full px-1',
                    isHighlighted
                      ? 'text-slate-900 dark:text-neutral-100 font-semibold'
                      : 'text-slate-500 dark:text-neutral-400'
                  )}
                >
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
