import React from 'react'
import { cn } from '../../lib/utils'

export function Badge({ className, variant = 'default', dot = false, children, ...props }) {
  const variants = {
    default: 'bg-zinc-100 text-zinc-800 border border-zinc-200/80',
    dark: 'bg-[#18181B] text-white border border-zinc-900',
    verified: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    orange: 'bg-orange-50 text-[#EA580C] border border-orange-200/80',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200/80',
    white: 'bg-white/20 text-white border border-white/25 backdrop-blur-xs',
  }

  const dotColors = {
    default: 'bg-zinc-500',
    dark: 'bg-emerald-400',
    verified: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    orange: 'bg-[#EA580C]',
    blue: 'bg-blue-500',
    white: 'bg-white',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-tight leading-none',
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant] || dotColors.default)} />}
      {children}
    </span>
  )
}
