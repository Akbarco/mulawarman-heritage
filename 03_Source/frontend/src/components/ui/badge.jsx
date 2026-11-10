import React from 'react'
import { cn } from '../../lib/utils'

export function Badge({ className, variant = 'default', dot = false, children, ...props }) {
  const variants = {
    default: 'border-slate-200 bg-slate-100 text-slate-700',
    indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    violet: 'border-violet-200 bg-violet-50 text-violet-700',
    secondary: 'border-slate-200 bg-slate-50 text-slate-600',
    outline: 'border-slate-200 bg-white text-slate-700',
    blue: 'border-sky-200 bg-sky-50 text-sky-700',
    cyan: 'border-cyan-200 bg-cyan-50 text-cyan-700',
    verified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    destructive: 'border-rose-200 bg-rose-50 text-rose-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
    orange: 'border-orange-200 bg-orange-50 text-orange-700',
  }

  const dotColors = {
    default: 'bg-slate-500',
    indigo: 'bg-indigo-500',
    violet: 'bg-violet-500',
    secondary: 'bg-slate-400',
    outline: 'bg-slate-400',
    blue: 'bg-sky-500',
    cyan: 'bg-cyan-500',
    verified: 'bg-emerald-500',
    destructive: 'bg-rose-500',
    warning: 'bg-amber-500',
    orange: 'bg-orange-500',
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
