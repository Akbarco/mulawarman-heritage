import React from 'react'
import { Check, Clock, Cpu, Wallet, ShieldCheck } from 'lucide-react'
import { cn } from '../../lib/utils'

export function ProcessStatusStepper({ currentStage = 1, className }) {
  const stages = [
    {
      id: 1,
      label: 'Menunggu Input',
      desc: 'Unggah citra atau pilih sampel artefak',
      icon: Clock,
    },
    {
      id: 2,
      label: 'Diproses AI',
      desc: 'Ekstraksi fitur & prediksi CNN/SVM',
      icon: Cpu,
    },
    {
      id: 3,
      label: 'Tanda Tangan Wallet',
      desc: 'Pinning IPFS & otorisasi ERC-721',
      icon: Wallet,
    },
    {
      id: 4,
      label: 'Terkonfirmasi On-Chain',
      desc: 'Hash SHA-256 & CID tercatat permanen',
      icon: ShieldCheck,
    },
  ]

  return (
    <div className={cn('rounded-xl border border-zinc-800 bg-[#18181b] p-4 text-zinc-100', className)}>
      <div className="flex items-center justify-between mb-3 px-1 text-xs">
        <span className="font-medium text-zinc-400">
          Status Pipeline Integrasi (Standar PDF Bagian 8C)
        </span>
        <span className="font-semibold text-zinc-300">
          Tahap {currentStage} dari 4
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
                'flex items-start gap-3 p-3 rounded-lg border transition-colors',
                isCurrent
                  ? 'bg-zinc-800/80 text-zinc-100 border-zinc-700'
                  : isDone
                  ? 'bg-emerald-950/20 text-emerald-300 border-emerald-900/40'
                  : 'bg-zinc-900/40 text-zinc-500 border-zinc-800/80'
              )}
            >
              <div
                className={cn(
                  'w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-xs',
                  isCurrent
                    ? 'bg-zinc-100 text-zinc-900'
                    : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-zinc-800 text-zinc-500'
                )}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-tight truncate">{s.label}</div>
                <div
                  className={cn(
                    'text-[11px] mt-0.5 leading-snug truncate',
                    isCurrent ? 'text-zinc-300' : isDone ? 'text-emerald-400/80' : 'text-zinc-500'
                  )}
                >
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
