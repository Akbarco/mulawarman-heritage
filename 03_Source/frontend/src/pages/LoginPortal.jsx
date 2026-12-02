import React, { useState } from 'react'
import {
  ShieldCheck,
  Wallet,
  Eye,
  UserCheck,
  SlidersHorizontal,
  ArrowRight,
  Globe,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lock,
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
  onSwitchMetaMaskAccount,
  onDisconnectWallet,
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#181818] text-slate-900 dark:text-neutral-100 flex flex-col justify-between antialiased relative overflow-hidden transition-colors duration-200">
      {/* Ambient Decorative Glow di Bagian Tengah */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[400px] bg-gradient-to-tr from-indigo-500/10 via-purple-500/8 to-sky-500/5 dark:from-indigo-500/5 dark:via-purple-500/5 dark:to-transparent blur-3xl pointer-events-none rounded-full" />

      {/* Top Header */}
      <header className="w-full bg-white/90 dark:bg-[#222222]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-[#323232] relative z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200 dark:border-[#3D3D3D] bg-slate-100 dark:bg-[#2B2B2B] shrink-0 shadow-2xs">
              <img
                src={logoImg}
                alt="MulawarmanHeritage"
                width={36}
                height={36}
                className="w-full h-full object-cover"
              />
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

      {/* Main Centered Content */}
      <main className="flex-1 flex items-center justify-center py-10 sm:py-14 px-4 sm:px-6 relative z-10">
        <div className="w-full max-w-lg space-y-5 animate-page-enter">
          {/* Header Judul di Tengah */}
          <div className="text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Pintu Masuk Ruang Kerja
            </h1>
          </div>

          {/* Kartu Utama yang Elegan & Terpusat */}
          <div className="bg-white/95 dark:bg-[#222222]/95 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-[#353535] shadow-xl shadow-slate-200/50 dark:shadow-black/50 p-6 sm:p-8 space-y-5">
            {/* KONDISI 1: METAMASK TERHUBUNG */}
            {isMetaMaskConnected ? (
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-indigo-50/70 to-indigo-50/30 dark:from-indigo-500/15 dark:to-indigo-500/5 border border-indigo-200/90 dark:border-indigo-500/40 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                      Dompet MetaMask Terhubung
                    </span>
                  </div>
                  <Badge variant={activeRoleMeta.badgeVariant}>
                    {activeRoleMeta.badge}
                  </Badge>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[#1a1a1a] border border-indigo-100 dark:border-[#323232] flex items-center justify-between gap-3 shadow-2xs">
                  <div className="min-w-0">
                    <div className="text-[10px] text-slate-400 dark:text-neutral-400 font-medium">
                      Alamat Terverifikasi:
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-neutral-100 truncate">
                      {walletAddress}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onSwitchMetaMaskAccount || onConnectMetaMask}
                    className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 border-indigo-200 dark:border-indigo-500/40 shrink-0 h-7 px-2.5 cursor-pointer"
                    title="Buka pemilih akun MetaMask untuk berganti ke Kurator atau Kolektor"
                  >
                    Ganti di MetaMask
                  </Button>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-neutral-100 flex items-center gap-1.5">
                    <ActiveRoleIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    {activeRoleMeta.title}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-neutral-400 leading-snug">
                    {activeRoleMeta.hint}
                  </p>
                </div>

                <Button
                  size="lg"
                  className="w-full flex items-center justify-center gap-2 font-semibold shadow-md shadow-indigo-500/20 cursor-pointer"
                  onClick={() => onSelectRole(detectedRole || 'visitor')}
                >
                  Buka Ruang Kerja {activeRoleMeta.badge}
                  <ArrowRight className="w-4 h-4" />
                </Button>

                {/* Pilihan Cepat Beralih ke Peran / Ruang Kerja Lain */}
                <div className="pt-3 border-t border-indigo-100 dark:border-indigo-500/30 space-y-2">
                  <div className="text-[11px] font-medium text-slate-600 dark:text-neutral-400">
                    Atau langsung masuk sebagai peran lain:
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectRole('curator')}
                      className={cn(
                        "p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1",
                        detectedRole === 'curator'
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white dark:bg-[#1a1a1a] hover:bg-indigo-50/70 dark:hover:bg-[#252525] border-slate-200 dark:border-[#383838] text-slate-800 dark:text-neutral-200"
                      )}
                    >
                      <UserCheck className="w-4 h-4" />
                      <span className="text-xs font-semibold">Kurator</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectRole('visitor')}
                      className={cn(
                        "p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1",
                        detectedRole === 'visitor'
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white dark:bg-[#1a1a1a] hover:bg-indigo-50/70 dark:hover:bg-[#252525] border-slate-200 dark:border-[#383838] text-slate-800 dark:text-neutral-200"
                      )}
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-xs font-semibold">Pengunjung</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectRole('admin')}
                      className={cn(
                        "p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1",
                        detectedRole === 'admin'
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white dark:bg-[#1a1a1a] hover:bg-indigo-50/70 dark:hover:bg-[#252525] border-slate-200 dark:border-[#383838] text-slate-800 dark:text-neutral-200"
                      )}
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                      <span className="text-xs font-semibold">Admin</span>
                    </button>
                  </div>
                </div>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={onDisconnectWallet}
                    className="text-[11px] text-slate-500 hover:text-rose-600 dark:text-neutral-400 dark:hover:text-rose-400 font-medium transition-colors cursor-pointer"
                  >
                    Putus MetaMask / Beralih ke Mode Sandbox
                  </button>
                </div>
              </div>
            ) : (
              /* KONDISI 2: METAMASK BELUM TERHUBUNG */
              <div className="space-y-3.5">
                <Button
                  size="lg"
                  className="w-full py-4 flex items-center justify-center gap-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all rounded-xl cursor-pointer"
                  onClick={onConnectMetaMask}
                  disabled={isConnectingWallet}
                >
                  <Wallet className="w-4 h-4" />
                  {isConnectingWallet ? 'Menghubungkan ke MetaMask...' : 'Hubungkan Dompet MetaMask'}
                </Button>

                <p className="text-[11px] text-center text-slate-500 dark:text-neutral-400 leading-relaxed px-2">
                  Sistem otomatis mendeteksi peran Admin, Kurator, atau Pengunjung berdasarkan status on-chain di smart contract.
                </p>

                {/* Pemisah Bergaris Minimalis */}
                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-[#353535]" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase tracking-wider font-semibold">
                    <span className="bg-white dark:bg-[#222222] px-3 text-slate-400 dark:text-neutral-400">
                      atau
                    </span>
                  </div>
                </div>

                {/* Akses Pengunjung Tamu */}
                <Button
                  variant="outline"
                  className="w-full py-3 flex items-center justify-center gap-2 text-xs font-semibold border-slate-200 dark:border-[#383838] hover:bg-slate-50 dark:hover:bg-[#292929] rounded-xl cursor-pointer"
                  onClick={onEnterGuest}
                >
                  <Eye className="w-4 h-4 text-slate-500 dark:text-neutral-400" />
                  Masuk sebagai Pengunjung Tamu (Tanpa Dompet)
                </Button>
              </div>
            )}

            {/* SECTION 3: EVALUATOR / SANDBOX TESTING ACCORDION */}
            <div className="pt-2 border-t border-slate-100 dark:border-[#303030]">
              <button
                type="button"
                onClick={() => setShowSandbox(!showSandbox)}
                className="w-full flex items-center justify-between py-1.5 text-xs font-semibold text-slate-700 dark:text-neutral-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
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
                <div className="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#1a1a1a] border border-slate-200/90 dark:border-[#323232] space-y-2.5 text-xs animate-page-enter">
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                    Pilihan akun bawaan node lokal untuk memeriksa hak akses dan skenario tanpa memasang ekstensi MetaMask:
                  </p>

                  <div className="space-y-2 pt-0.5">
                    {Object.entries(ROLE_ACCOUNTS).map(([key, r]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onSelectSandboxAccount(key)}
                        className="w-full p-2.5 rounded-xl bg-white dark:bg-[#242424] hover:bg-indigo-50/60 dark:hover:bg-indigo-500/10 border border-slate-200/90 dark:border-[#3A3A3A] hover:border-indigo-200 dark:hover:border-indigo-500/30 flex items-center justify-between text-left transition-all cursor-pointer group shadow-2xs"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-semibold text-slate-900 dark:text-neutral-100 text-xs group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
                            {r.label}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 dark:text-neutral-400 truncate mt-0.5">
                            {shortenHex(r.address, 10, 8)}
                          </div>
                        </div>
                        <Badge variant={r.badgeVariant} className="text-[10px] uppercase shrink-0">
                          {key}
                        </Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Meta Footer Kontrak & Rantai */}
            <div className="pt-2 border-t border-slate-100 dark:border-[#303030] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3 text-slate-400" />
                Kontrak:{' '}
                <span className="font-mono font-semibold text-slate-700 dark:text-neutral-200">
                  {shortenHex(currentNet.contractAddress, 8, 6)}
                </span>
              </span>
              <span className="font-mono text-slate-500 dark:text-neutral-400 font-medium">
                {currentNet.name} • ID {currentNet.chainId}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/80 dark:border-[#323232] bg-white/80 dark:bg-[#222222]/80 backdrop-blur-xs relative z-20">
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
