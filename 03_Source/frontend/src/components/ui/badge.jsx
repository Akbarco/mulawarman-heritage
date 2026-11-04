import React from 'react'
import { cn } from '../../lib/utils'

export function Badge({ className, variant = 'default', dot = false, children, ...props }) {
  const variants = {
    default: 'border-transparent bg-zinc-100 text-zinc-900 shadow hover:bg-zinc-200',
    secondary: 'border-transparent bg-zinc-800 text-zinc-300 hover:bg-zinc-700',
    outline: 'border border-zinc-800 text-zinc-300',
    destructive: 'border-rose-900/60 bg-rose-950/40 text-rose-300 border',
    verified: 'border-emerald-800/60 bg-emerald-950/40 text-emerald-400 border',
    warning: 'border-amber-800/60 bg-amber-950/40 text-amber-400 border',
  }

  const dotColors = {
    default: 'bg-zinc-900',
    secondary: 'bg-zinc-400',
    outline: 'bg-zinc-400',
    destructive: 'bg-rose-400',
    verified: 'bg-emerald-400',
    warning: 'bg-amber-400',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2',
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
