import React from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 ios-blur-backdrop animate-in fade-in-0 duration-200">
      <div
        className={cn(
          'relative w-full ios-modal rounded-[28px] overflow-hidden max-h-[90vh] flex flex-col text-slate-100 animate-modal-pop',
          maxWidth
        )}
      >
        {/* iOS Grabber Pill in Warm Champagne Gold */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-amber-400/40" />
        </div>

        <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/10 bg-white/[0.02]">
          <div>
            <h3 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>{title}</span>
            </h3>
            {subtitle && <p className="text-xs text-amber-200/70 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/15 text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  )
}
