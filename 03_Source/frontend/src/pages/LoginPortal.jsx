import React, { useState } from 'react'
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
  ChevronDown,
  ChevronUp,
  Sparkles,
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
  onEnterGuest,
  onSelectSandboxAccount,
  walletAddress,
  walletMode,
  detectedRole,
  isConnectingWallet,
  networkMode,
  onSwitchNetwork,
  editionsCount,
  backendHealth,
}) {
  const { theme, toggleTheme } = useTheme()
  const [showSandbox, setShowSandbox] = useState(false)
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost

  const capabilities = [
    {
      icon: Cpu,
      iconClass:
        'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-500/30',
      title: 'Klasifikasi Visual Cagar Budaya',
      desc: 'Model MobileNetV2 mengenali kategori artefak dan otomatis menahan citra non-koleksi.',
    },
    {
      icon: MessageSquare,
      iconClass: 'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30',
      title: 'Pemandu Dialog Berbasis Dokumen',
      desc: 'Tanya jawab sejarah yang merujuk langsung pada naskah kuratorial resmi museum.',
    },
    {
      icon: ShieldCheck,
      iconClass:
        'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
      title: 'Sertifikat Digital & Pembuktian Hash',
      desc: 'Pencatatan kepemilikan ERC-721 dan verifikasi keaslian berkas melalui sidik jari SHA-256.',
    },
  ]

  const getRoleMeta = (roleKey) => {
    switch (roleKey) {
      case 'admin':
        return {
          title: 'Admin Museum & Evaluator',
          badge: 'Admin',
          badgeVariant: 'violet',
          hint: 'Pengelolaan otorisasi kurator, evaluasi model kecerdasan buatan, dan audit gas.',
          icon: SlidersHorizontal,
        }
      case 'curator':
        return {
          title: 'Kurator Resmi Museum',
          badge: 'Kurator',
          badgeVariant: 'indigo',
          hint: 'Studio kurasi 3 langkah, validasi AI, penyimpanan IPFS, dan penerbitan NFT.',
          icon: UserCheck,
        }
      case 'visitor':
      default:
        return {
          title: 'Pengunjung & Kolektor',
          badge: 'Pengunjung',
          badgeVariant: 'blue',
          hint: 'Eksplorasi galeri, dialog pemandu cerdas, klaim artefak, dan transfer sertifikat.',
          icon: Eye,
        }
    }
  }

  const activeRoleMeta = getRoleMeta(detectedRole || 'visitor')
  const ActiveRoleIcon = activeRoleMeta.icon
  const isMetaMaskConnected = walletMode === 'metamask' && !!walletAddress

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#181818] text-slate-900 dark:text-neutral-100 flex flex-col justify-between antialiased animate-page-enter transition-colors duration-200">
      {/* Top Header */}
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
                {backendHealth?.cnn_loaded ? 'Layanan AI Siap' : 'Layanan AI Menunggu'}
              </span>
            </div>

            {/* Network Selector */}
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
                Lokal (31337)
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

            {/* Theme Toggle */}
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
          {/* Left Column: Platform Overview */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <Badge variant="indigo" dot>
                D4 Teknik Informatika Multimedia • Tema P2
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                Katalog Cagar Budaya &amp; Sertifikasi Digital
              </h1>
              <p className="text-sm text-slate-600 dark:text-neutral-400 leading-relaxed max-w-xl">
                Sistem kurasi terpadu Museum Negeri Mulawarman untuk verifikasi artefak bersejarah, penyimpanan berkas desentralisasi di IPFS, dan sertifikat kepemilikan di blockchain.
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
                Pengujian Kontrak Lengkap (15/15 Lulus)
              </span>
            </div>
          </div>

          {/* Right Column: Web3 Wallet-First Access Card */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#222222] rounded-2xl border border-slate-200 dark:border-[#323232] shadow-sm dark:shadow-none p-6 sm:p-7 space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  Pintu Masuk Ruang Kerja
                </h2>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Hubungkan dompet Web3 Anda untuk mengakses fitur sesuai izin, atau jelajahi koleksi sebagai pengunjung tamu.
                </p>
              </div>

              {/* SECTION 1: METAMASK CONNECTION & AUTO ROLE DETECTION */}
              {isMetaMaskConnected ? (
                <div className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                        Dompet MetaMask Terhubung
                      </span>
                    </div>
                    <Badge variant={activeRoleMeta.badgeVariant}>
                      {activeRoleMeta.badge}
                    </Badge>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-[#1c1c1c] border border-indigo-100 dark:border-[#323232] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-500 dark:text-neutral-400">Alamat Wallet Aktif:</div>
                      <div className="font-mono text-xs font-bold text-slate-900 dark:text-neutral-100 truncate">
                        {walletAddress}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onConnectMetaMask}
                      className="text-[11px] text-indigo-600 dark:text-indigo-400 shrink-0"
                    >
                      Ganti Akun
                    </Button>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-900 dark:text-neutral-100">
                      {activeRoleMeta.title}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-neutral-400 leading-snug">
                      {activeRoleMeta.hint}
                    </p>
                  </div>

                  <Button
                    size="lg"
                    className="w-full flex items-center justify-center gap-2 font-semibold"
                    onClick={() => onSelectRole(detectedRole || 'visitor')}
                  >
                    Buka Ruang Kerja {activeRoleMeta.badge}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Button
                    size="lg"
                    className="w-full py-3.5 flex items-center justify-center gap-2.5 text-sm font-semibold shadow-sm"
                    onClick={onConnectMetaMask}
                    disabled={isConnectingWallet}
                  >
                    <Wallet className="w-4 h-4" />
                    {isConnectingWallet ? 'Menghubungkan ke MetaMask...' : 'Hubungkan Dompet MetaMask'}
                  </Button>
                  <p className="text-[11px] text-center text-slate-500 dark:text-neutral-400">
                    Sistem akan membaca hak akses secara otomatis dari smart contract.
                  </p>
                </div>
              )}

              {/* SECTION 2: GUEST ACCESS */}
              <div className="pt-2">
                <Button
                  variant="outline"
                  className="w-full py-2.5 flex items-center justify-center gap-2 text-xs font-medium border-slate-200 dark:border-[#3D3D3D]"
                  onClick={onEnterGuest}
                >
                  <Eye className="w-4 h-4 text-slate-500 dark:text-neutral-400" />
                  Masuk sebagai Pengunjung Tamu (Tanpa Dompet)
                </Button>
              </div>

              {/* SECTION 3: EVALUATOR / SANDBOX TESTING PANEL */}
              <div className="pt-2 border-t border-slate-100 dark:border-[#323232]">
                <button
                  type="button"
                  onClick={() => setShowSandbox(!showSandbox)}
                  className="w-full flex items-center justify-between py-1 text-xs font-semibold text-slate-600 dark:text-neutral-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    Mode Uji Coba Evaluator (Hardhat Sandbox)
                  </span>
                  {showSandbox ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>

                {showSandbox && (
                  <div className="mt-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#1d1d1d] border border-slate-200 dark:border-[#323232] space-y-2 text-xs animate-page-enter">
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                      Pilihan akun pengujian bawaan node lokal untuk memeriksa hak akses dan skenario tanpa memasang extension MetaMask:
                    </p>

                    <div className="space-y-1.5 pt-1">
                      {Object.entries(ROLE_ACCOUNTS).map(([key, r]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onSelectSandboxAccount(key)}
                          className="w-full p-2 rounded-lg bg-white dark:bg-[#252525] hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 border border-slate-200/80 dark:border-[#3D3D3D] flex items-center justify-between text-left transition-colors cursor-pointer"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-semibold text-slate-900 dark:text-neutral-100 text-[11px]">
                              {r.label}
                            </div>
                            <div className="font-mono text-[10px] text-slate-500 dark:text-neutral-400 truncate">
                              {shortenHex(r.address, 10, 8)}
                            </div>
                          </div>
                          <Badge variant={r.badgeVariant} className="text-[10px] uppercase">
                            {key}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Contract & Chain Meta Footer */}
              <div className="pt-2 border-t border-slate-100 dark:border-[#323232] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
                <span>
                  Kontrak:{' '}
                  <span className="font-mono font-semibold text-slate-700 dark:text-neutral-200">
                    {shortenHex(currentNet.contractAddress, 8, 6)}
                  </span>
                </span>
                <span className="font-mono text-slate-600 dark:text-neutral-300 font-medium">
                  {currentNet.name} • ID {currentNet.chainId}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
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
