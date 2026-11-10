import React from 'react'
import {
  ShieldCheck,
  Wallet,
  Eye,
  UserCheck,
  SlidersHorizontal,
  ArrowRight,
  Globe,
  Cpu,
  MessageSquare,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { ROLE_ACCOUNTS, NETWORK_CONFIGS } from '../data/museumData'
import { shortenHex, cn } from '../lib/utils'
import { useTheme } from '../context/ThemeContext'
import logoImg from '../assets/logo.jpg'

export function LoginPortal({
  onSelectRole,
  onConnectMetaMask,
  walletAddress,
  walletMode,
  networkMode,
  onSwitchNetwork,
  editionsCount,
  backendHealth,
}) {
  const { theme, toggleTheme } = useTheme()
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost

  const roles = [
    {
      ...ROLE_ACCOUNTS.visitor,
      icon: Eye,
      accent: 'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30',
      badgeVariant: 'blue',
      hint: 'Jelajahi galeri koleksi, tanya AI Docent RAG, transfer NFT & cek SHA-256',
    },
    {
      ...ROLE_ACCOUNTS.curator,
      icon: UserCheck,
      accent:
        'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-500/30',
      badgeVariant: 'indigo',
      hint: 'Studio kurasi 3-tahap: inferensi CNN MobileNetV2, pin IPFS & mint ERC-721',
    },
    {
      ...ROLE_ACCOUNTS.admin,
      icon: SlidersHorizontal,
      accent:
        'bg-violet-50 text-violet-600 border-violet-200 dark:bg-violet-500/15 dark:text-violet-400 dark:border-violet-500/30',
      badgeVariant: 'violet',
      hint: 'Otorisasi wallet kurator, Confusion Matrix 3x3 & audit biaya gas kontrak',
    },
  ]

  const capabilities = [
    {
      icon: Cpu,
      iconClass:
        'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-500/30',
      title: 'Klasifikasi AI & OOD Confidence Gate',
      desc: 'MobileNetV2 Fine-Tuned vs pembanding SVM/KNN serta penahanan otomatis objek non-artefak (<65%).',
    },
    {
      icon: MessageSquare,
      iconClass: 'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30',
      title: 'AI Museum Docent (RAG 5-Turn)',
      desc: 'Dialog kuratorial tervalidasi 21 korpus pengetahuan dengan sitasi dokumen & guardrail topik.',
    },
    {
      icon: ShieldCheck,
      iconClass:
        'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
      title: 'Sertifikasi ERC-721 & IPFS SHA-256',
      desc: 'Pembekuan metadata immutable, sidik jari hash kriptografi, dan silsilah revisi v1 -> v2.',
    },
  ]

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#181818] text-slate-900 dark:text-neutral-100 flex flex-col justify-between antialiased animate-page-enter transition-colors duration-200">
      {/* Top Minimal Header */}
      <header className="w-full bg-white dark:bg-[#222222] border-b border-slate-200 dark:border-[#323232]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200 dark:border-[#3D3D3D] bg-slate-100 dark:bg-[#2B2B2B] shrink-0 shadow-2xs">
              <img src={logoImg} alt="MulawarmanHeritage" width={36} height={36} className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-neutral-100 leading-none">
                MulawarmanHeritage
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-neutral-400 mt-0.5">
                Museum Digital Terpadu • AI &amp; Blockchain
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* AI Backend Status */}
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] text-xs">
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  backendHealth?.cnn_loaded ? 'bg-emerald-500' : 'bg-amber-400'
                )}
              />
              <span className="font-medium text-slate-700 dark:text-neutral-200 text-[11px]">
                {backendHealth?.cnn_loaded ? 'AI Backend Online' : 'AI Backend Standby'}
              </span>
            </div>

            {/* Clean Network Switcher */}
            <div className="inline-flex items-center bg-slate-100 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => onSwitchNetwork('localhost')}
                className={cn(
                  'px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer',
                  networkMode === 'localhost'
                    ? 'bg-white dark:bg-[#222222] text-slate-900 dark:text-neutral-100 shadow-2xs border border-slate-200/80 dark:border-[#3D3D3D]'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                )}
              >
                Local (31337)
              </button>
              <button
                type="button"
                onClick={() => onSwitchNetwork('sepolia')}
                className={cn(
                  'px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1',
                  networkMode === 'sepolia'
                    ? 'bg-white dark:bg-[#222222] text-slate-900 dark:text-neutral-100 shadow-2xs border border-slate-200/80 dark:border-[#3D3D3D]'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
                )}
              >
                <Globe className="w-3 h-3" />
                Sepolia
              </button>
            </div>

            {/* Clean Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Aktifkan Mode Gelap' : 'Aktifkan Mode Terang'}
              title={theme === 'light' ? 'Beralih ke Mode Gelap' : 'Beralih ke Mode Terang'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#2B2B2B] hover:bg-slate-200/70 dark:hover:bg-[#3D3D3D] border border-slate-200 dark:border-[#3D3D3D] text-xs font-medium text-slate-700 dark:text-neutral-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden md:inline text-[11px]">Gelap</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline text-[11px]">Terang</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-1 flex items-center py-8 sm:py-12 px-4 sm:px-6">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Platform Value & Live Status */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <Badge variant="indigo" dot>
                Tema P2 • D4 Teknik Informatika Multimedia
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                Manajemen Koleksi Museum Berbasis AI &amp; Smart Contract
              </h1>
              <p className="text-sm text-slate-600 dark:text-neutral-400 leading-relaxed max-w-xl">
                Platform kurasi terpadu Museum Negeri Mulawarman untuk klasifikasi visual otomatis, dialog kuratorial berbasis fakta (RAG), penyimpanan IPFS, serta sertifikasi keaslian NFT ERC-721.
              </p>
            </div>

            <div className="space-y-2.5">
              {capabilities.map((cap, idx) => {
                const Icon = cap.icon
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white dark:bg-[#222222] border border-slate-200/90 dark:border-[#323232] shadow-2xs flex items-start gap-3.5"
                  >
                    <div
                      className={cn(
                        'w-9 h-9 rounded-xl border flex items-center justify-center shrink-0',
                        cap.iconClass
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-neutral-100">{cap.title}</div>
                      <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5 leading-relaxed">{cap.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {editionsCount} Koleksi Terdaftar On-Chain
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                15/15 Unit Test Kontrak Lulus
              </span>
            </div>
          </div>

          {/* Right Column: Clean Auth & Role Gate Card */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#222222] rounded-2xl border border-slate-200 dark:border-[#323232] shadow-sm dark:shadow-none p-6 sm:p-7 space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  Masuk ke Workspace
                </h2>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Hubungkan akun MetaMask atau pilih peran simulasi di bawah ini untuk memulai sesi.
                </p>
              </div>

              {/* Connected Wallet Card */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#282828] border border-slate-200 dark:border-[#3B3B3B] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#222222] border border-slate-200 dark:border-[#3D3D3D] flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 shadow-2xs">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                      Wallet Web3 Aktif ({walletMode === 'metamask' ? 'MetaMask' : 'Mode Simulasi'})
                    </div>
                    <div className="font-mono text-xs font-semibold text-slate-900 dark:text-neutral-100 truncate">
                      {shortenHex(walletAddress, 10, 8)}
                    </div>
                  </div>
                </div>

                <Button
                  variant={walletMode === 'metamask' ? 'subtle' : 'default'}
                  size="sm"
                  onClick={onConnectMetaMask}
                >
                  {walletMode === 'metamask' ? 'MetaMask Aktif' : 'Konek MetaMask'}
                </Button>
              </div>

              {/* Role Gate List */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                  Pilih Peran Masuk (Role Gate)
                </div>

                <div className="space-y-2">
                  {roles.map((r) => {
                    const Icon = r.icon
                    return (
                      <button
                        key={r.roleKey}
                        type="button"
                        onClick={() => onSelectRole(r.roleKey)}
                        className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-[#323232] bg-white dark:bg-[#222222] hover:bg-indigo-50/40 dark:hover:bg-indigo-500/10 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all text-left flex items-center justify-between gap-3 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={cn(
                              'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105',
                              r.accent
                            )}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-neutral-100 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">
                                {r.label}
                              </span>
                              <Badge variant={r.badgeVariant} className="uppercase text-[10px] font-mono">
                                {r.roleKey}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5 line-clamp-1">{r.hint}</p>
                          </div>
                        </div>

                        <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#2B2B2B] group-hover:bg-indigo-600 text-slate-500 dark:text-neutral-400 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Contract & Chain Meta Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#323232] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
                <span>
                  Smart Contract:{' '}
                  <span className="font-mono font-semibold text-slate-700 dark:text-neutral-200">
                    {shortenHex(currentNet.contractAddress, 8, 6)}
                  </span>
                </span>
                <span className="font-mono text-slate-600 dark:text-neutral-300 font-medium">
                  {currentNet.name} • Chain {currentNet.chainId}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-[#323232] bg-white dark:bg-[#222222]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
          <span>Museum Negeri Mulawarman Tenggarong &copy; 2026</span>
          <span className="font-mono text-[11px] text-slate-600 dark:text-neutral-300">
            Politeknik Negeri Samarinda
          </span>
        </div>
      </footer>
    </div>
  )
}
