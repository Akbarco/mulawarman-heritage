import React from 'react'
import { cn } from '../../lib/utils'

export function Tabs({ tabs, activeTab, onChange, className }) {
  return (
    <div
      className={cn(
        'inline-flex h-10 items-center justify-start rounded-xl bg-slate-800/40 p-1 text-slate-400 border border-amber-500/20 backdrop-blur-xl',
        className
      )}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
              isActive
                ? 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] text-slate-950 font-bold shadow-xs'
                : 'text-slate-300 hover:text-amber-200 hover:bg-white/[0.04]'
            )}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  'ml-1 px-1.5 py-0.5 rounded-full text-[10px] leading-none font-mono',
                  isActive ? 'bg-slate-950/30 text-slate-950 font-bold' : 'bg-slate-700/60 text-slate-400'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
