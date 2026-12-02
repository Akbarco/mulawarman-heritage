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
    default:
      'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-semibold shadow-2xs border border-indigo-600 dark:border-indigo-500',
    primary:
      'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-semibold shadow-2xs border border-indigo-600 dark:border-indigo-500',
    subtle:
      'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 dark:text-indigo-300 font-semibold border border-indigo-200/80 dark:border-indigo-500/30',
    outline:
      'border border-slate-200 dark:border-[#3D3D3D] bg-white dark:bg-[#222222] text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-[#303030] hover:border-slate-300 dark:hover:border-[#525252] hover:text-slate-900 dark:hover:text-white font-medium shadow-2xs',
    secondary:
      'bg-slate-100 dark:bg-[#2B2B2B] text-slate-800 dark:text-neutral-200 hover:bg-slate-200/80 dark:hover:bg-[#3D3D3D] border border-slate-200/80 dark:border-[#3D3D3D] font-medium',
    ghost:
      'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-[#303030] hover:text-slate-900 dark:hover:text-neutral-100 font-medium',
    destructive:
      'bg-rose-600 hover:bg-rose-700 text-white border border-rose-600 shadow-2xs font-medium',
    'destructive-outline':
      'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:hover:bg-rose-950 dark:text-rose-300 dark:border-rose-800/80 font-medium',
    link: 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline-offset-4 hover:underline',
  }

  const sizes = {
    default: 'h-9 px-4 py-2 text-xs rounded-xl',
    sm: 'h-8 px-3 text-xs rounded-lg',
    lg: 'h-10 px-5 text-sm rounded-xl',
    icon: 'h-9 w-9 rounded-xl flex items-center justify-center p-0',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#222222] disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]',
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
