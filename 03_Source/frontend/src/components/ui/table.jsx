import React from 'react'
import { cn } from '../../lib/utils'

export function Table({ className, children, ...props }) {
  return (
    <div className="relative w-full overflow-auto rounded-lg border border-zinc-800 bg-[#18181b]">
      <table className={cn('w-full caption-bottom text-left text-xs border-collapse', className)} {...props}>
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ className, children, ...props }) {
  return (
    <thead className={cn('border-b border-zinc-800 bg-zinc-900/60 text-[11px] font-medium text-zinc-400', className)} {...props}>
      {children}
    </thead>
  )
}

export function TableBody({ className, children, ...props }) {
  return (
    <tbody className={cn('divide-y divide-zinc-800/80', className)} {...props}>
      {children}
    </tbody>
  )
}

export function TableRow({ className, children, ...props }) {
  return (
    <tr className={cn('border-b border-zinc-800/80 transition-colors hover:bg-zinc-800/50', className)} {...props}>
      {children}
    </tr>
  )
}

export function TableHead({ className, children, ...props }) {
  return (
    <th className={cn('h-9 px-4 font-medium text-zinc-400 align-middle', className)} {...props}>
      {children}
    </th>
  )
}

export function TableCell({ className, children, ...props }) {
  return (
    <td className={cn('p-3 px-4 align-middle text-zinc-300 text-xs', className)} {...props}>
      {children}
    </td>
  )
}
