import React from 'react'
import {
  Landmark,
  LayoutGrid,
  Sparkles,
  Layers,
  ShieldCheck,
  MessageSquare,
  Wallet,
  BarChart3,
  SlidersHorizontal,
  LogOut,
  Globe,
  CheckCircle2,
  UserCheck,
  Eye,
  Cpu,
  History,
  Lock,
} from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { PillTabs } from '../ui/tabs'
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
    <div className="min-h-screen bg-[#F4F5F7] text-zinc-900 flex flex-col">
      {/* Top Navigation Bar (Finexy / Fingoals Style) */}
      <header className="sticky top-0 z-30 bg-[#F4F5F7]/90 backdrop-blur-md border-b border-[#EAECEF] px-4 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Brand Logo & Role Pill */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onLogout}
              title="Kembali ke Portal Login Role"
              className="flex items-center gap-2.5 bg-white border border-[#EAECEF] rounded-full pl-2 pr-4 py-1.5 shadow-2xs hover:border-zinc-300 transition-all cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#EA580C] text-white flex items-center justify-center shadow-xs">
                <Landmark className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="font-display text-xs font-extrabold tracking-tight text-zinc-900 leading-none">
                  Mulawarman<span className="text-[#EA580C]">Heritage</span>
                </div>
                <div className="text-[10px] text-zinc-500 font-medium mt-0.5">
                  Digital Museum DApp
                </div>
              </div>
            </button>

            <Badge variant={currentRoleInfo.badgeVariant} dot className="hidden sm:inline-flex py-1.5 px-3">
              Mode: {currentRoleInfo.label}
            </Badge>
          </div>

          {/* Center: Workspace Pill Tabs (Finexy Top Pill Bar) */}
          <div className="order-3 xl:order-2 w-full xl:w-auto flex justify-center overflow-x-auto py-1 xl:py-0">
            <PillTabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />
          </div>

          {/* Right: Network Switcher, Quick Role Switcher & Wallet Pill */}
          <div className="order-2 xl:order-3 flex items-center gap-2">
            {/* Network Switcher (Local 31337 vs Sepolia 11155111 - Syarat PDF Hal. 25) */}
            <div className="hidden md:flex items-center bg-white border border-[#EAECEF] rounded-full p-1 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => onSwitchNetwork('localhost')}
                className={cn(
                  'px-2.5 py-1 rounded-full transition-colors cursor-pointer flex items-center gap-1.5',
                  networkMode === 'localhost'
                    ? 'bg-[#18181B] text-white'
                    : 'text-zinc-500 hover:text-zinc-900'
                )}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Local 31337
              </button>
              <button
                type="button"
                onClick={() => onSwitchNetwork('sepolia')}
                className={cn(
                  'px-2.5 py-1 rounded-full transition-colors cursor-pointer flex items-center gap-1.5',
                  networkMode === 'sepolia'
                    ? 'bg-[#EA580C] text-white'
                    : 'text-zinc-500 hover:text-zinc-900'
                )}
              >
                <Globe className="w-3 h-3" />
                Sepolia 11155111
              </button>
            </div>

            {/* Quick Role Switcher for Fast Lecturer Demo */}
            <div className="flex items-center bg-white border border-[#EAECEF] rounded-full p-1">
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
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer',
                      isSelected
                        ? 'bg-[#18181B] text-white shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-900'
                    )}
                    title={`Beralih cepat ke Workspace ${r.label}`}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden sm:inline">{r.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Connected Wallet Pill */}
            <button
              type="button"
              onClick={onConnectMetaMask}
              className="flex items-center gap-2.5 bg-white border border-[#EAECEF] hover:border-zinc-300 rounded-full pl-3 pr-3.5 py-1.5 shadow-2xs transition-all cursor-pointer"
              title="Klik untuk menghubungkan MetaMask atau menyinkronkan akun"
            >
              <div className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center">
                <Wallet className="w-3.5 h-3.5" />
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-[11px] font-bold text-zinc-900 leading-none font-mono">
                  {shortenHex(walletAddress, 6, 4)}
                </div>
                <div className="text-[10px] text-zinc-500 leading-none mt-0.5">
                  {walletMode === 'metamask' ? 'MetaMask Signer' : `Simulasi (${currentNet.chainId})`}
                </div>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Body: Left Icon Rail + Main Bento Canvas */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 flex gap-6 px-4 lg:px-8 py-6">
        {/* Left Vertical Icon Sidebar (Finexy Style) */}
        <aside className="hidden lg:flex flex-col justify-between items-center w-16 shrink-0">
          <div className="flex flex-col items-center gap-2 bg-white border border-[#EAECEF] rounded-full p-2 shadow-[0_2px_10px_rgba(15,23,42,0.02)]">
            {tabs.map((t) => {
              const Icon = t.icon || LayoutGrid
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTabChange(t.id)}
                  title={t.label}
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer',
                    active
                      ? 'bg-[#18181B] text-white shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
                  )}
                >
                  <Icon className="w-4 h-4" />
                </button>
              )
            })}
          </div>

          {/* Bottom System Status & Logout Rail */}
          <div className="flex flex-col items-center gap-2 bg-white border border-[#EAECEF] rounded-full p-2 shadow-[0_2px_10px_rgba(15,23,42,0.02)]">
            <div
              title={
                backendHealth?.cnn_loaded
                  ? 'AI Backend & MobileNetV2 Ready'
                  : 'Menghubungkan ke Backend AI...'
              }
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center',
                backendHealth?.cnn_loaded
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-amber-50 text-amber-600'
              )}
            >
              <Cpu className="w-4 h-4" />
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar ke Halaman Login / Pilih Role"
              className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Main Workspace Content Area */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  )
}
