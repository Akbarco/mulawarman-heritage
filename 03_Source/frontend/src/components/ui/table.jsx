import React from 'react'
import { cn } from '../../lib/utils'

export function Table({ className, children, ...props }) {
  return (
    <div className="relative w-full overflow-auto rounded-2xl border border-white/10 bg-[#131c31]/45 backdrop-blur-xl shadow-md">
      <table className={cn('w-full caption-bottom text-left text-xs border-collapse', className)} {...props}>
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ className, children, ...props }) {
  return (
    <thead className={cn('border-b border-white/10 bg-white/[0.04] text-[11px] font-semibold text-sky-200 uppercase tracking-wider', className)} {...props}>
      {children}
    </thead>
  )
}

export function TableBody({ className, children, ...props }) {
  return (
    <tbody className={cn('divide-y divide-white/5', className)} {...props}>
      {children}
    </tbody>
  )
}

export function TableRow({ className, children, ...props }) {
  return (
    <tr className={cn('border-b border-white/5 transition-colors hover:bg-sky-500/10', className)} {...props}>
      {children}
    </tr>
  )
}

export function TableHead({ className, children, ...props }) {
  return (
    <th className={cn('h-10 px-4 font-semibold text-sky-200/90 align-middle', className)} {...props}>
      {children}
    </th>
  )
}

export function TableCell({ className, children, ...props }) {
  return (
    <td className={cn('p-3 px-4 align-middle text-slate-200 text-xs', className)} {...props}>
      {children}
    </td>
  )
}
