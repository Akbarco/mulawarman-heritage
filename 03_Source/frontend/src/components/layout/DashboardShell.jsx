import React, { useEffect, useRef, useState } from 'react'
import {
  LayoutGrid,
  Wallet,
  Globe,
  SlidersHorizontal,
  LogOut,
  UserCheck,
  Eye,
  ChevronRight,
  Search,
  Menu,
  X,
  Home,
  Database,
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
  isGuest = false,
  onConnectMetaMask,
  backendHealth,
  globalSearch = '',
  onGlobalSearchChange,
  children,
}) {
  const { theme, toggleTheme } = useTheme()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const searchInputRef = useRef(null)

  const currentRoleInfo = ROLE_ACCOUNTS[activeRole] || ROLE_ACCOUNTS.visitor
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost
  const activeTabInfo = tabs.find((t) => t.id === activeTab) || tabs[0]
  const pinnedCount = backendHealth?.pinned_items_count ?? 47
  const totalMeterSlots = 20
  const filledSlots = Math.min(totalMeterSlots, Math.max(6, Math.round((pinnedCount / 60) * totalMeterSlots)))

  // Keyboard shortcut `/` to focus sidebar quick search
  useEffect(() => {
    const handleKey = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const roleBadgeMap = {
    visitor: 'blue',
    curator: 'indigo',
    admin: 'violet',
  }

  const SidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Header */}
        <div className="px-4 h-14 border-b border-slate-200 dark:border-[#323232] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 dark:border-[#3D3D3D] bg-slate-100 dark:bg-[#2B2B2B] shrink-0">
              <img src={logoImg} alt="Mulawarman Logo" width={32} height={32} className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm text-slate-900 dark:text-neutral-100 leading-none truncate">
                Mulawarman
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-neutral-400 mt-0.5 truncate">
                Heritage Studio
              </div>
            </div>
          </div>
          <Badge variant={roleBadgeMap[activeRole] || 'indigo'} className="text-[10px] font-mono">
            P2
          </Badge>
        </div>

        {/* Quick Search Input */}
        <div className="p-3 pb-2">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={globalSearch}
              onChange={(e) => onGlobalSearchChange?.(e.target.value)}
              placeholder="Cari kode / koleksi..."
              aria-label="Pencarian cepat koleksi"
              className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] text-xs text-slate-900 dark:text-neutral-100 placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-neutral-600/40 transition-all"
            />
            <kbd className="absolute right-2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 dark:text-neutral-400 bg-white dark:bg-[#222222] border border-slate-200 dark:border-[#3D3D3D] rounded-md leading-none">
              /
            </kbd>
          </div>
        </div>

        {/* Role Banner Pill */}
        <div className="px-4 py-2 flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-neutral-400 font-medium">Peran Aktif</span>
          {isGuest ? (
            <Badge variant="secondary" dot>
              Pengunjung Tamu
            </Badge>
          ) : (
            <Badge variant={roleBadgeMap[activeRole] || 'indigo'} dot>
              {activeRole === 'visitor' ? 'Pengunjung' : activeRole === 'curator' ? 'Kurator' : 'Admin'}
            </Badge>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="px-3 pt-2 space-y-1" aria-label="Navigasi Workspace">
          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-neutral-400">
            Menu Utama
          </div>
          {tabs.map((tab) => {
            const Icon = tab.icon || LayoutGrid
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onTabChange(tab.id)
                  setMobileMenuOpen(false)
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-100 dark:border-indigo-500/30'
                    : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-neutral-100 hover:bg-slate-100/70 dark:hover:bg-[#2F2F2F] font-medium'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={cn(
                      'w-4 h-4 shrink-0',
                      isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-neutral-400'
                    )}
                  />
                  <span className="truncate">{tab.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Sidebar Widget */}
      <div className="p-3 space-y-2.5 border-t border-slate-200 dark:border-[#323232] bg-slate-50/50 dark:bg-[#1D1D1D]">
        <div className="p-3 rounded-xl border border-slate-200 dark:border-[#323232] bg-white dark:bg-[#1C1C1C] space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-800 dark:text-neutral-200 inline-flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              IPFS &amp; Node Lokal
            </span>
            <span className="font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
              {pinnedCount} pin
            </span>
          </div>

          <div className="flex items-center gap-[3px]" aria-hidden="true">
            {Array.from({ length: totalMeterSlots }).map((_, idx) => (
              <span
                key={idx}
                className={cn(
                  'h-2.5 flex-1 rounded-xs transition-colors',
                  idx < filledSlots
                    ? idx > filledSlots - 4
                      ? 'bg-sky-400'
                      : 'bg-indigo-500'
                    : 'bg-slate-200 dark:bg-[#2B2B2B]'
                )}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-neutral-400 pt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  backendHealth?.cnn_loaded ? 'bg-emerald-500' : 'bg-amber-400'
                )}
              />
              {backendHealth?.cnn_loaded ? 'AI & RPC Aktif' : 'Menghubungkan...'}
            </span>
            <span className="font-mono font-medium text-slate-700 dark:text-neutral-300">
              Chain {currentNet.chainId}
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl border border-slate-200 dark:border-[#323232] bg-white dark:bg-[#1C1C1C] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] text-slate-500 dark:text-neutral-400 font-medium">
              {isGuest
                ? 'Status Akses'
                : walletMode === 'metamask'
                ? 'MetaMask Aktif'
                : 'Hardhat Sandbox'}
            </div>
            <div className="font-mono text-[11px] font-semibold text-slate-800 dark:text-neutral-200 truncate">
              {isGuest ? 'Tanpa Dompet' : shortenHex(walletAddress, 7, 5)}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2 text-[11px]"
              onClick={onConnectMetaMask}
              title={isGuest ? 'Hubungkan MetaMask' : 'Sinkronkan Dompet'}
              aria-label={isGuest ? 'Hubungkan MetaMask' : 'Sinkronkan Dompet'}
            >
              <Wallet className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-slate-500 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50"
              onClick={onLogout}
              title="Ganti Akun / Keluar ke Portal Login"
              aria-label="Ganti Akun / Keluar ke Portal Login"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#181818] text-slate-900 dark:text-neutral-100 flex antialiased transition-colors duration-200">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white dark:bg-[#222222] border-r border-slate-200 dark:border-[#323232] z-30">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden bg-slate-900/40 dark:bg-black/65 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full bg-white dark:bg-[#222222] border-r border-slate-200 dark:border-[#323232] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-[#303030] cursor-pointer"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Breadcrumb & Controls Header */}
        <header className="h-14 sticky top-0 z-20 bg-white/95 dark:bg-[#222222]/95 backdrop-blur-xs border-b border-slate-200 dark:border-[#323232] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-[#3D3D3D] text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-[#303030] cursor-pointer"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-4 h-4" />
            </button>

            <nav className="flex items-center gap-1.5 text-xs min-w-0" aria-label="Breadcrumb">
              <button
                type="button"
                onClick={onLogout}
                className="text-slate-400 dark:text-neutral-400 hover:text-slate-700 dark:hover:text-neutral-300 transition-colors cursor-pointer"
                title="Kembali ke Login Portal"
                aria-label="Kembali ke Login Portal"
              >
                <Home className="w-3.5 h-3.5" />
              </button>
              <span className="text-slate-300 dark:text-neutral-400">/</span>
              <span className="text-slate-500 dark:text-neutral-400 font-medium hidden sm:inline truncate">
                {currentRoleInfo.label}
              </span>
              <span className="text-slate-300 dark:text-neutral-400 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 dark:text-neutral-100 truncate">
                {activeTabInfo?.label || 'Dashboard'}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Network Switcher */}
            <div className="hidden lg:inline-flex items-center bg-slate-100 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => onSwitchNetwork('localhost')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer',
                  networkMode === 'localhost'
                    ? 'bg-white dark:bg-[#222222] text-slate-900 dark:text-neutral-100 shadow-2xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                )}
              >
                Local 31337
              </button>
              <button
                type="button"
                onClick={() => onSwitchNetwork('sepolia')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1',
                  networkMode === 'sepolia'
                    ? 'bg-white dark:bg-[#222222] text-slate-900 dark:text-neutral-100 shadow-2xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                )}
              >
                <Globe className="w-3 h-3" />
                Sepolia
              </button>
            </div>

            {/* Quick Role Switcher */}
            <div className="inline-flex items-center bg-slate-100 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] rounded-xl p-0.5">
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
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer',
                      isSelected
                        ? 'bg-white dark:bg-[#222222] text-indigo-700 dark:text-indigo-300 shadow-2xs border border-slate-200/80 dark:border-[#3D3D3D]'
                        : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                    )}
                    title={`Beralih ke workspace ${r.label}`}
                    aria-label={r.label}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden sm:inline">{r.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Clean Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Aktifkan Mode Gelap' : 'Aktifkan Mode Terang'}
              title={theme === 'light' ? 'Beralih ke Mode Gelap' : 'Beralih ke Mode Terang'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#2B2B2B] hover:bg-slate-200/80 dark:hover:bg-[#3D3D3D] border border-slate-200 dark:border-[#3D3D3D] text-slate-600 dark:text-neutral-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5 text-slate-600" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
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
