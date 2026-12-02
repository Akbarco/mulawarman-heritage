import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div
        className={cn(
          'relative w-full bg-white dark:bg-[#222222] border border-slate-200 dark:border-[#323232] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-slate-900 dark:text-neutral-100 animate-modal-pop',
          maxWidth
        )}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-[#323232] bg-slate-50/70 dark:bg-[#262626]">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-900 dark:text-neutral-100 tracking-tight truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5 font-mono">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg w-8 h-8 flex items-center justify-center bg-white dark:bg-[#2B2B2B] hover:bg-slate-100 dark:hover:bg-[#3D3D3D] border border-slate-200 dark:border-[#3D3D3D] text-slate-500 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label="Tutup dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  )
}
