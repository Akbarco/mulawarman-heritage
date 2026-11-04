import React from 'react'
import { Check, Clock, Cpu, Wallet, ShieldCheck } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * Komponen Wajib PDF Bagian 8C (Hal. 21):
 * Menampilkan 4 Status Proses secara eksplisit:
 * 1. Menunggu Input
 * 2. Diproses AI
 * 3. Menunggu Tanda Tangan Wallet
 * 4. Terkonfirmasi On-Chain
 */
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
      desc: 'Ekstraksi fitur & prediksi CNN/SVM + kurasi',
      icon: Cpu,
    },
    {
      id: 3,
      label: 'Menunggu Tanda Tangan Wallet',
      desc: 'Pinning IPFS & otorisasi transaksi ERC-721',
      icon: Wallet,
    },
    {
      id: 4,
      label: 'Terkonfirmasi On-Chain',
      desc: 'Hash SHA-256 & CID tercatat permanen di blok',
      icon: ShieldCheck,
    },
  ]

  return (
    <div className={cn('bg-white rounded-3xl border border-[#EAECEF] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.02)]', className)}>
      <div className="flex items-center justify-between mb-2.5 px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Status Pipeline Integrasi AI-ke-Blockchain (Standar Bagian 8C)
        </span>
        <span className="text-[11px] font-semibold text-zinc-600">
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
                'flex items-start gap-3 p-3 rounded-2xl border transition-all duration-200',
                isCurrent
                  ? 'bg-[#18181B] text-white border-[#18181B] shadow-sm'
                  : isDone
                  ? 'bg-emerald-50/70 text-emerald-950 border-emerald-200'
                  : 'bg-[#F8F9FA] text-zinc-500 border-[#EAECEF]'
              )}
            >
              <div
                className={cn(
                  'w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                  isCurrent
                    ? 'bg-[#EA580C] text-white'
                    : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-zinc-200/80 text-zinc-500'
                )}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight truncate">{s.label}</div>
                <div
                  className={cn(
                    'text-[11px] mt-0.5 leading-snug',
                    isCurrent ? 'text-zinc-300' : isDone ? 'text-emerald-700' : 'text-zinc-400'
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
