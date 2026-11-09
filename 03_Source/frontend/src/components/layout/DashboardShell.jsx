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
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { shortenHex, cn } from '../../lib/utils'
import { NETWORK_CONFIGS, ROLE_ACCOUNTS } from '../../data/museumData'
import { useTheme } from '../../context/ThemeContext'
import logoImg from '../../assets/logo.jpg'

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
  onViewShowcase,
  children,
}) {
  const { theme, toggleTheme } = useTheme()
  const currentRoleInfo = ROLE_ACCOUNTS[activeRole] || ROLE_ACCOUNTS.visitor
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost

  return (
    <div className="min-h-screen text-slate-100 flex flex-col md:flex-row antialiased relative select-none animate-page-enter">
      {/* SIDEBAR (Transparan Frosted Glass) */}
      <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-[#0f172a]/60 backdrop-blur-2xl flex flex-col justify-between">
        <div>
          {/* Logo & Branding */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl overflow-hidden p-[1px] bg-white/[0.08] border border-white/15 backdrop-blur-md shadow-sm shrink-0">
                <img src={logoImg} alt="Mulawarman Logo" className="w-full h-full object-cover rounded-[10px]" />
              </div>
              <div>
                <div className="font-serif font-semibold text-sm text-white leading-none tracking-wide">
                  Mulawarman
                </div>
                <div className="text-[10px] text-amber-400 font-semibold tracking-wider mt-0.5">
                  Digital Museum
                </div>
              </div>
            </div>
            <Badge variant="gold" className="text-[10px] px-2 py-0">
              P2 DApp
            </Badge>
          </div>

          {/* Active Role Status Tag */}
          <div className="px-4 py-3 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium">Peran Aktif:</span>
            <Badge variant="gold" dot>
              {currentRoleInfo.label}
            </Badge>
          </div>

          {/* Vertical Menu Navigation */}
          <nav className="p-3 space-y-1">
            <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400/80">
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
                    'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer',
                    isActive
                      ? 'bg-amber-500/15 text-amber-200 border-l-2 border-amber-400 font-semibold shadow-sm'
                      : 'text-slate-300 hover:text-amber-200 hover:bg-white/[0.04]'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-amber-400' : 'text-slate-400')} />
                    <span>{tab.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-400" />}
                </button>
              )
            })}

            {/* Link to Moco Showcase Hero */}
            {onViewShowcase && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onViewShowcase}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium bg-amber-500/[0.05] hover:bg-amber-500/15 backdrop-blur-md text-amber-200 border border-amber-500/25 hover:border-amber-400/60 transition-all cursor-pointer group shadow-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 shrink-0 text-amber-400 group-hover:rotate-12 transition-transform" />
                    <span>Showcase Hero UI</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            )}
          </nav>
        </div>

        {/* Sidebar Footer: Connected Wallet & Logout */}
        <div className="p-3 border-t border-white/10 space-y-2 bg-white/[0.01]">
          <div className="p-2.5 rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-md text-xs space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    backendHealth?.cnn_loaded ? 'bg-amber-400' : 'bg-slate-500'
                  )}
                />
                <span className="text-[10px] text-slate-300">
                  {backendHealth?.cnn_loaded ? 'AI Node Online' : 'Connecting AI...'}
                </span>
              </span>
              <span className="font-mono text-[10px] text-amber-400">
                Chain {currentNet.chainId}
              </span>
            </div>
            <div className="font-mono text-[11px] font-semibold text-white truncate">
              {shortenHex(walletAddress, 8, 6)}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 justify-start text-xs border-amber-500/25 text-amber-200 hover:text-white"
              onClick={onConnectMetaMask}
            >
              <Wallet className="w-3.5 h-3.5 text-amber-400" />
              <span>{walletMode === 'metamask' ? 'MetaMask' : 'Simulasi'}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="px-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
              onClick={onLogout}
              title="Keluar ke Portal Login Role"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT PANEL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar (Transparan Glass) */}
        <header className="h-14 border-b border-white/10 px-6 flex items-center justify-between bg-[#0f172a]/50 backdrop-blur-xl shrink-0">
          {/* Breadcrumb / Title */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Dashboard</span>
            <span className="text-slate-600">/</span>
            <span className="font-semibold text-white tracking-wide">
              {currentRoleInfo.label}
            </span>
          </div>

          {/* Header Controls: Network Switcher & Quick Role Switcher */}
          <div className="flex items-center gap-3">
            {/* Network Selector */}
            <div className="hidden sm:flex items-center bg-white/[0.04] border border-amber-500/20 rounded-full p-0.5 text-xs backdrop-blur-md">
              <button
                type="button"
                onClick={() => onSwitchNetwork('localhost')}
                className={cn(
                  'px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer',
                  networkMode === 'localhost'
                    ? 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] text-slate-950 font-bold shadow-xs'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                Local 31337
              </button>
              <button
                type="button"
                onClick={() => onSwitchNetwork('sepolia')}
                className={cn(
                  'px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1',
                  networkMode === 'sepolia'
                    ? 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] text-slate-950 font-bold shadow-xs'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                <Globe className="w-3 h-3" />
                Sepolia
              </button>
            </div>

            {/* Quick Role Switcher */}
            <div className="flex items-center bg-white/[0.04] border border-amber-500/20 rounded-full p-0.5 text-xs backdrop-blur-md">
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
                      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] text-slate-950 font-bold shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    )}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden lg:inline">{r.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-amber-500/25 hover:border-amber-400/60 backdrop-blur-md text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer shadow-xs"
              title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden xl:inline text-[11px]">Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden xl:inline text-[11px]">Gelap</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Content Canvas dengan Animasi Transisi Halus (Smooth Tab Switch) */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full">
            <div key={`${activeRole}-${activeTab}`} className="animate-tab-switch">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
