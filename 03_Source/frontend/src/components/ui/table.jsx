import React from 'react'
import { cn } from '../../lib/utils'

export function Table({ className, children, ...props }) {
  return (
    <div className="relative w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-[#323232] bg-white dark:bg-[#222222]">
      <table className={cn('w-full caption-bottom text-left text-xs border-collapse', className)} {...props}>
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ className, children, ...props }) {
  return (
    <thead
      className={cn(
        'border-b border-slate-200 dark:border-[#323232] bg-slate-50/90 dark:bg-[#282828] text-[11px] font-semibold text-slate-500 dark:text-neutral-400 uppercase tracking-wider',
        className
      )}
      {...props}
    >
      {children}
    </thead>
  )
}

export function TableBody({ className, children, ...props }) {
  return (
    <tbody className={cn('divide-y divide-slate-100 dark:divide-[#303030]', className)} {...props}>
      {children}
    </tbody>
  )
}

export function TableRow({ className, children, ...props }) {
  return (
    <tr className={cn('transition-colors hover:bg-slate-50/90 dark:hover:bg-[#2B2B2B]', className)} {...props}>
      {children}
    </tr>
  )
}

export function TableHead({ className, children, ...props }) {
  return (
    <th
      className={cn(
        'h-10 px-4 font-semibold text-slate-500 dark:text-neutral-400 align-middle whitespace-nowrap',
        className
      )}
      {...props}
    >
      {children}
    </th>
  )
}

export function TableCell({ className, children, ...props }) {
  return (
    <td className={cn('py-3 px-4 align-middle text-slate-700 dark:text-neutral-300 text-xs', className)} {...props}>
      {children}
    </td>
  )
}
