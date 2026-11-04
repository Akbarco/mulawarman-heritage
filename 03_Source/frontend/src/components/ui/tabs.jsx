import React from 'react'
import { cn } from '../../lib/utils'

export function PillTabs({ tabs, activeTab, onChange, className }) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 p-1.5 rounded-full bg-white border border-[#EAECEF] shadow-[0_2px_10px_rgba(15,23,42,0.03)]',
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
              'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer',
              isActive
                ? 'bg-[#18181B] text-white shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80'
            )}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  'px-1.5 py-0.5 text-[10px] rounded-full leading-none',
                  isActive ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'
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
