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
    default: 'bg-[#18181B] text-white hover:bg-zinc-800 shadow-sm',
    accent: 'bg-[#EA580C] text-white hover:bg-[#D94E07] shadow-sm',
    secondary: 'bg-[#F4F5F7] text-zinc-900 hover:bg-zinc-200/80 border border-[#EAECEF]',
    outline: 'bg-white text-zinc-800 border border-[#E2E4E9] hover:bg-[#F8F9FA] hover:border-zinc-300',
    ghost: 'bg-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
    emerald: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
    destructive: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm',
  }

  const sizes = {
    default: 'h-10 px-5 py-2.5 text-xs font-semibold rounded-full',
    sm: 'h-8 px-3.5 py-1.5 text-[11px] font-semibold rounded-full',
    lg: 'h-12 px-6 py-3 text-sm font-semibold rounded-full',
    icon: 'h-10 w-10 rounded-full flex items-center justify-center',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none',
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
