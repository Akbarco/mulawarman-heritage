import React from 'react'
import { Check, Clock, Cpu, Wallet, ShieldCheck } from 'lucide-react'
import { cn } from '../../lib/utils'

export function ProcessStatusStepper({ currentStage = 1, className }) {
  const stages = [
    { id: 1, label: 'Menunggu Input', desc: 'Unggah citra atau sampel uji', icon: Clock },
    { id: 2, label: 'Diproses AI', desc: 'Ekstraksi CNN & SVM', icon: Cpu },
    { id: 3, label: 'Tanda Tangan Wallet', desc: 'Pinning IPFS & minting NFT', icon: Wallet },
    { id: 4, label: 'Terkonfirmasi On-Chain', desc: 'Hash SHA-256 tercatat abadi', icon: ShieldCheck },
  ]

  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200 dark:border-[#323232] bg-white dark:bg-[#222222] p-4 text-slate-900 dark:text-neutral-100 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none',
        className
      )}
    >
      <div className="flex items-center justify-between mb-3 px-0.5 text-xs">
        <span className="font-semibold text-slate-700 dark:text-neutral-300">
          Status Pipeline Integrasi (Standar P2)
        </span>
        <span className="font-semibold text-indigo-700 dark:text-indigo-300 font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 tabular-nums">
          Tahap {currentStage} / 4
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {stages.map((s) => {
          const Icon = s.icon
          const isDone = currentStage > s.id
          const isCurrent = currentStage === s.id
          return (
            <div
              key={s.id}
              className={cn(
                'flex items-start gap-3 p-3 rounded-xl border transition-colors',
                isCurrent
                  ? 'bg-indigo-50/70 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-700/70 text-slate-900 dark:text-neutral-100'
                  : isDone
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-slate-900 dark:text-neutral-100'
                  : 'bg-slate-50/80 dark:bg-[#262626] border-slate-200/70 dark:border-[#323232] text-slate-500 dark:text-neutral-400'
              )}
            >
              <div
                className={cn(
                  'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                  isCurrent
                    ? 'bg-indigo-600 dark:bg-indigo-500 text-white'
                    : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] text-slate-400'
                )}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <div className="min-w-0">
                <div
                  className={cn(
                    'font-semibold text-xs leading-tight',
                    isCurrent || isDone ? 'text-slate-900 dark:text-neutral-100' : 'text-slate-600 dark:text-neutral-400'
                  )}
                >
                  {s.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5 leading-snug line-clamp-1">
                  {s.desc}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
