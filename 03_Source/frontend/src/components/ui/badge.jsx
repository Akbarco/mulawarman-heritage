import React from 'react'
import { cn } from '../../lib/utils'

export function Badge({ className, variant = 'default', dot = false, children, ...props }) {
  const variants = {
    default: 'border-white/15 bg-white/10 text-white backdrop-blur-md',
    gold: 'border-amber-400/35 bg-amber-500/15 text-amber-200 backdrop-blur-md',
    secondary: 'border-white/10 bg-slate-800/80 text-slate-200 backdrop-blur-md',
    outline: 'border-amber-500/25 bg-transparent text-amber-200',
    blue: 'border-sky-500/30 bg-sky-500/15 text-sky-300 backdrop-blur-md',
    cyan: 'border-cyan-500/30 bg-cyan-500/15 text-cyan-300 backdrop-blur-md',
    verified: 'border-amber-500/35 bg-amber-500/15 text-amber-300 backdrop-blur-md',
    destructive: 'border-rose-500/30 bg-rose-500/15 text-rose-300 backdrop-blur-md',
    warning: 'border-amber-500/30 bg-amber-500/15 text-amber-300 backdrop-blur-md',
    orange: 'border-orange-500/30 bg-orange-500/15 text-orange-300 backdrop-blur-md',
  }

  const dotColors = {
    default: 'bg-white',
    gold: 'bg-amber-400',
    secondary: 'bg-slate-300',
    outline: 'bg-amber-400',
    blue: 'bg-sky-400',
    cyan: 'bg-cyan-400',
    verified: 'bg-amber-400',
    destructive: 'bg-rose-400',
    warning: 'bg-amber-400',
    orange: 'bg-orange-400',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors',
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
