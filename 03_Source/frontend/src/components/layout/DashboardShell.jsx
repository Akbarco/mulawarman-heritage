import React from 'react'
import {
  Landmark,
  LayoutGrid,
  ShieldCheck,
  MessageSquare,
  Wallet,
  Globe,
  SlidersHorizontal,
  LogOut,
  UserCheck,
  Eye,
  Cpu,
  ChevronRight,
} from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { shortenHex, cn } from '../../lib/utils'
import { NETWORK_CONFIGS, ROLE_ACCOUNTS } from '../../data/museumData'

export function DashboardShell({
  activeRole,
  onSwitchRole,
  onLogout,
  activeTab,
  onTabChange,
  tabs,
  networkMode,
  onSwitchNetwork,
  walletAddress,
  walletMode,
  onConnectMetaMask,
  backendHealth,
  children,
}) {
  const currentRoleInfo = ROLE_ACCOUNTS[activeRole] || ROLE_ACCOUNTS.visitor
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col md:flex-row antialiased">
      {/* Sidebar Kiri Klasik shadcn */}
      <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-zinc-800 bg-[#0c0c0e] flex flex-col justify-between">
        <div>
          {/* Logo & Branding */}
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center font-bold">
                <Landmark className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-sm text-zinc-100 leading-none">
                  Mulawarman
                </div>
                <div className="text-[10px] text-zinc-500 mt-0.5">
                  Museum Digital DApp
                </div>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-zinc-700">
              Tema P2
            </Badge>
          </div>

          {/* Role Status Tag */}
          <div className="px-4 py-3 border-b border-zinc-800/80 bg-zinc-950/40 flex items-center justify-between">
            <span className="text-[11px] text-zinc-400 font-medium">Peran Aktif:</span>
            <Badge variant={activeRole === 'curator' ? 'verified' : activeRole === 'admin' ? 'warning' : 'secondary'} dot>
              {currentRoleInfo.label}
            </Badge>
          </div>

          {/* Vertical Menu Navigation */}
          <nav className="p-3 space-y-1">
            <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Menu Navigasi
            </div>
            {tabs.map((tab) => {
              const Icon = tab.icon || LayoutGrid
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer',
                    isActive
                      ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0 text-zinc-400" />
                    <span>{tab.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Connected Wallet & Logout */}
        <div className="p-3 border-t border-zinc-800 space-y-2 bg-zinc-950/40">
          <div className="p-2.5 rounded-lg border border-zinc-800 bg-[#141416] text-xs space-y-1">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className={cn('w-1.5 h-1.5 rounded-full', backendHealth?.cnn_loaded ? 'bg-emerald-400' : 'bg-amber-400')} />
                {backendHealth?.cnn_loaded ? 'AI Node Online' : 'Connecting AI...'}
              </span>
              <span className="font-mono text-[10px] text-zinc-500">
                Chain {currentNet.chainId}
              </span>
            </div>
            <div className="font-mono text-[11px] font-medium text-zinc-300 truncate">
              {shortenHex(walletAddress, 8, 6)}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 justify-start text-xs border-zinc-800 text-zinc-400 hover:text-zinc-200"
              onClick={onConnectMetaMask}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{walletMode === 'metamask' ? 'MetaMask' : 'Simulasi'}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="px-2 text-zinc-400 hover:text-rose-400"
              onClick={onLogout}
              title="Keluar ke Portal Login Role"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-14 border-b border-zinc-800 px-6 flex items-center justify-between bg-[#09090b]/80 backdrop-blur-xs shrink-0">
          {/* Breadcrumb / Title */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-500 font-medium">Dashboard</span>
            <span className="text-zinc-600">/</span>
            <span className="font-semibold text-zinc-200">
              {currentRoleInfo.label}
            </span>
          </div>

          {/* Header Controls: Network Switcher & Quick Role Switcher */}
          <div className="flex items-center gap-3">
            {/* Network Selector */}
            <div className="hidden sm:flex items-center bg-zinc-900 border border-zinc-800 rounded-md p-0.5 text-xs">
              <button
                type="button"
                onClick={() => onSwitchNetwork('localhost')}
                className={cn(
                  'px-2.5 py-1 rounded-sm text-[11px] font-medium transition-colors cursor-pointer',
                  networkMode === 'localhost'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                Local 31337
              </button>
              <button
                type="button"
                onClick={() => onSwitchNetwork('sepolia')}
                className={cn(
                  'px-2.5 py-1 rounded-sm text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1',
                  networkMode === 'sepolia'
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                <Globe className="w-3 h-3" />
                Sepolia
              </button>
            </div>

            {/* Quick Role Switcher */}
            <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-md p-0.5 text-xs">
              {[
                { id: 'visitor', label: 'Pengunjung', icon: Eye },
                { id: 'curator', label: 'Kurator', icon: UserCheck },
                { id: 'admin', label: 'Admin', icon: SlidersHorizontal },
              ].map((r) => {
                const Icon = r.icon
                const isSelected = activeRole === r.id
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSwitchRole(r.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11px] font-medium transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-200'
                    )}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden lg:inline">{r.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </header>

        {/* Content Canvas */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
