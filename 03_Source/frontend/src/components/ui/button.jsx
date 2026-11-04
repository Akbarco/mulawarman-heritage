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
    default: 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 shadow-sm font-medium',
    destructive: 'bg-rose-900/80 text-rose-100 hover:bg-rose-900 border border-rose-800/50 shadow-sm font-medium',
    outline: 'border border-zinc-800 bg-transparent text-zinc-200 hover:bg-zinc-800 hover:text-white font-medium',
    secondary: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700 font-medium',
    ghost: 'text-zinc-300 hover:bg-zinc-800/80 hover:text-white',
    link: 'text-zinc-200 underline-offset-4 hover:underline',
  }

  const sizes = {
    default: 'h-9 px-4 py-2 text-xs rounded-md',
    sm: 'h-8 px-3 text-[11px] rounded-md',
    lg: 'h-10 px-6 text-sm rounded-md',
    icon: 'h-9 w-9 rounded-md flex items-center justify-center p-0',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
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
