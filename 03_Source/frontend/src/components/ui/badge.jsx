import React from 'react'
import { cn } from '../../lib/utils'

export function Badge({ className, variant = 'default', dot = false, children, ...props }) {
  const variants = {
    default: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-[#3D3D3D] dark:bg-[#2B2B2B] dark:text-neutral-300',
    indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
    violet: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300',
    secondary: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#3B3B3B] dark:bg-[#2B2B2B] dark:text-neutral-300',
    outline: 'border-slate-200 bg-white text-slate-700 dark:border-[#3D3D3D] dark:bg-[#222222] dark:text-neutral-300',
    blue: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
    cyan: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
    verified: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    destructive: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
    warning: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
    orange: 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300',
  }

  const dotColors = {
    default: 'bg-slate-500 dark:bg-neutral-400',
    indigo: 'bg-indigo-500 dark:bg-indigo-400',
    violet: 'bg-violet-500 dark:bg-violet-400',
    secondary: 'bg-slate-400',
    outline: 'bg-slate-400',
    blue: 'bg-sky-500 dark:bg-sky-400',
    cyan: 'bg-cyan-500 dark:bg-cyan-400',
    verified: 'bg-emerald-500 dark:bg-emerald-400',
    destructive: 'bg-rose-500 dark:bg-rose-400',
    warning: 'bg-amber-500 dark:bg-amber-400',
    orange: 'bg-orange-500 dark:bg-orange-400',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors',
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant] || dotColors.default)} />}
      <span>{children}</span>
    </div>
  )
}
