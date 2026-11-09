import React from 'react'
import { Check, Clock, Cpu, Wallet, ShieldCheck } from 'lucide-react'
import { cn } from '../../lib/utils'

export function ProcessStatusStepper({ currentStage = 1, className }) {
  const stages = [
    {
      id: 1,
      label: 'Menunggu Input',
      desc: 'Unggah citra atau sampel artefak',
      icon: Clock,
    },
    {
      id: 2,
      label: 'Diproses AI',
      desc: 'Ekstraksi fitur CNN & SVM',
      icon: Cpu,
    },
    {
      id: 3,
      label: 'Tanda Tangan Wallet',
      desc: 'Pinning IPFS & minting token',
      icon: Wallet,
    },
    {
      id: 4,
      label: 'Terkonfirmasi On-Chain',
      desc: 'Hash SHA-256 tercatat abadi',
      icon: ShieldCheck,
    },
  ]

  return (
    <div className={cn('rounded-2xl border border-white/10 bg-[#131c31]/75 backdrop-blur-xl p-4 text-slate-100 shadow-md', className)}>
      <div className="flex items-center justify-between mb-3 px-1 text-xs">
        <span className="font-medium text-slate-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          <span>Status Pipeline Integrasi (Standar PDF Bagian 8C)</span>
        </span>
        <span className="font-semibold text-sky-300 font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-sky-400/30">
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
                'flex items-start gap-3 p-3 rounded-xl border transition-all backdrop-blur-md',
                isCurrent
                  ? 'bg-blue-600/20 text-white border-sky-400 shadow-xs'
                  : isDone
                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
                  : 'bg-slate-800/20 text-slate-400 border-white/5'
              )}
            >
              <div
                className={cn(
                  'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold',
                  isCurrent
                    ? 'bg-sky-400 text-slate-950'
                    : isDone
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                )}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs leading-none text-white flex items-center gap-1.5">
                  <span>{s.label}</span>
                </div>
                <div className="text-[11px] text-slate-300/80 mt-1 leading-snug line-clamp-1">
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
