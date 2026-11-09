import React from 'react'
import { cn } from '../../lib/utils'

export function Button({
  className,
  variant = 'default',
  size = 'default',
  children,
  disabled,
  type = 'button',
  ...props
}) {
  const variants = {
    default: 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] hover:from-[#dfbe4c] hover:to-[#b89142] text-slate-950 font-semibold shadow-sm shadow-amber-950/20 border border-amber-300/35 active:scale-[0.98]',
    primary: 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] hover:from-[#dfbe4c] hover:to-[#b89142] text-slate-950 font-semibold shadow-sm shadow-amber-950/20 border border-amber-300/35 active:scale-[0.98]',
    gold: 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] hover:from-[#dfbe4c] hover:to-[#b89142] text-slate-950 font-semibold shadow-sm shadow-amber-950/20 border border-amber-300/35 active:scale-[0.98]',
    outline: 'border border-amber-500/30 bg-amber-500/[0.05] text-amber-200 hover:bg-amber-500/15 hover:border-amber-400/60 hover:text-white backdrop-blur-md font-medium',
    secondary: 'bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 border border-amber-500/25 font-medium',
    glass: 'bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/15 backdrop-blur-md shadow-sm',
    ghost: 'text-slate-300 hover:bg-white/[0.08] hover:text-amber-300',
    destructive: 'bg-rose-900/60 text-rose-200 hover:bg-rose-900/80 border border-rose-500/30 shadow-sm font-medium',
    blue: 'bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-sm border border-blue-500/40',
    link: 'text-amber-400 hover:text-amber-300 underline-offset-4 hover:underline',
  }

  const sizes = {
    default: 'h-9 px-4 py-2 text-xs rounded-xl',
    sm: 'h-8 px-3 text-[11px] rounded-lg',
    lg: 'h-11 px-6 text-sm rounded-xl',
    icon: 'h-9 w-9 rounded-xl flex items-center justify-center p-0',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none active:scale-[0.98]',
        variants[variant] || variants.default,
        sizes[size] || sizes.default,
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
