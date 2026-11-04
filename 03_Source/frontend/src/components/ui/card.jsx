import React from 'react'
import { cn } from '../../lib/utils'

export function Card({ className, variant = 'default', children, ...props }) {
  const variants = {
    default: 'bg-white border border-[#EAECEF] text-zinc-900 shadow-[0_2px_12px_rgba(15,23,42,0.03)]',
    subtle: 'bg-[#F8F9FA] border border-[#EAECEF]/80 text-zinc-900',
    orange: 'bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white border border-[#EA580C]/20 shadow-[0_12px_28px_-6px_rgba(234,88,12,0.32)]',
    dark: 'bg-[#18181B] text-white border border-zinc-800 shadow-[0_12px_28px_-6px_rgba(24,24,27,0.28)]',
  }

  return (
    <div
      className={cn('rounded-3xl transition-all duration-200', variants[variant] || variants.default, className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={cn('flex flex-col space-y-1.5 p-6 pb-3', className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ className, children, ...props }) {
  return (
    <h3 className={cn('font-display text-lg font-bold tracking-tight leading-snug', className)} {...props}>
      {children}
    </h3>
  )
}

export function CardDescription({ className, children, ...props }) {
  return (
    <p className={cn('text-xs text-zinc-500 leading-relaxed', className)} {...props}>
      {children}
    </p>
  )
}

export function CardContent({ className, children, ...props }) {
  return (
    <div className={cn('p-6 pt-3', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div className={cn('flex items-center p-6 pt-0', className)} {...props}>
      {children}
    </div>
  )
}
