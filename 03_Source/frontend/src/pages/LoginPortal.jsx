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
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { ROLE_ACCOUNTS, NETWORK_CONFIGS } from '../data/museumData'
import { shortenHex, cn } from '../lib/utils'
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
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost

  const roles = [
    {
      ...ROLE_ACCOUNTS.visitor,
      icon: Eye,
      accent: 'bg-sky-50 text-sky-600 border-sky-200',
      badgeVariant: 'blue',
      hint: 'Jelajahi galeri koleksi, tanya AI Docent RAG, transfer NFT & cek SHA-256',
    },
    {
      ...ROLE_ACCOUNTS.curator,
      icon: UserCheck,
      accent: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      badgeVariant: 'indigo',
      hint: 'Studio kurasi 3-tahap: inferensi CNN MobileNetV2, pin IPFS & mint ERC-721',
    },
    {
      ...ROLE_ACCOUNTS.admin,
      icon: SlidersHorizontal,
      accent: 'bg-violet-50 text-violet-600 border-violet-200',
      badgeVariant: 'violet',
      hint: 'Otorisasi wallet kurator, Confusion Matrix 3x3 & audit biaya gas kontrak',
    },
  ]

  const capabilities = [
    {
      icon: Cpu,
      iconClass: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      title: 'Klasifikasi AI & OOD Confidence Gate',
      desc: 'MobileNetV2 Fine-Tuned vs pembanding SVM/KNN serta penahanan otomatis objek non-artefak (<65%).',
    },
    {
      icon: MessageSquare,
      iconClass: 'bg-sky-50 text-sky-600 border-sky-200',
      title: 'AI Museum Docent (RAG 5-Turn)',
      desc: 'Dialog kuratorial tervalidasi 21 korpus pengetahuan dengan sitasi dokumen & guardrail topik.',
    },
    {
      icon: ShieldCheck,
      iconClass: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      title: 'Sertifikasi ERC-721 & IPFS SHA-256',
      desc: 'Pembekuan metadata immutable, sidik jari hash kriptografi, dan silsilah revisi v1 -> v2.',
    },
  ]

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between antialiased animate-page-enter">
      {/* Top Minimal Header */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-2xs">
              <img src={logoImg} alt="MulawarmanHeritage" width={36} height={36} className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900 leading-none">
                MulawarmanHeritage
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                Museum Digital Terpadu • AI &amp; Blockchain
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* AI Backend Status */}
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs">
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  backendHealth?.cnn_loaded ? 'bg-emerald-500' : 'bg-amber-400'
                )}
              />
              <span className="font-medium text-slate-700 text-[11px]">
                {backendHealth?.cnn_loaded ? 'AI Backend Online' : 'AI Backend Standby'}
              </span>
            </div>

            {/* Clean Network Switcher */}
            <div className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => onSwitchNetwork('localhost')}
                className={cn(
                  'px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer',
                  networkMode === 'localhost'
                    ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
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
                    ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                )}
              >
                <Globe className="w-3 h-3" />
                Sepolia
              </button>
            </div>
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
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                Manajemen Koleksi Museum Berbasis AI &amp; Smart Contract
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                Platform kurasi terpadu Museum Negeri Mulawarman untuk klasifikasi visual otomatis, dialog kuratorial berbasis fakta (RAG), penyimpanan IPFS, serta sertifikasi keaslian NFT ERC-721.
              </p>
            </div>

            <div className="space-y-2.5">
              {capabilities.map((cap, idx) => {
                const Icon = cap.icon
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex items-start gap-3.5"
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
                      <div className="text-xs font-semibold text-slate-900">{cap.title}</div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{cap.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {editionsCount} Koleksi Terdaftar On-Chain
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                15/15 Unit Test Kontrak Lulus
              </span>
            </div>
          </div>

          {/* Right Column: Clean White Auth & Role Gate Card */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  Masuk ke Workspace
                </h2>
                <p className="text-xs text-slate-500">
                  Hubungkan akun MetaMask atau pilih peran simulasi di bawah ini untuk memulai sesi.
                </p>
              </div>

              {/* Connected Wallet Card */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0 shadow-2xs">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-500">
                      Wallet Web3 Aktif ({walletMode === 'metamask' ? 'MetaMask' : 'Mode Simulasi'})
                    </div>
                    <div className="font-mono text-xs font-semibold text-slate-900 truncate">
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
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
                        className="w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50/40 hover:border-indigo-300 transition-all text-left flex items-center justify-between gap-3 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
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
                              <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                                {r.label}
                              </span>
                              <Badge variant={r.badgeVariant} className="uppercase text-[10px] font-mono">
                                {r.roleKey}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{r.hint}</p>
                          </div>
                        </div>

                        <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-indigo-600 text-slate-500 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Contract & Chain Meta Footer */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>
                  Smart Contract:{' '}
                  <span className="font-mono font-semibold text-slate-700">
                    {shortenHex(currentNet.contractAddress, 8, 6)}
                  </span>
                </span>
                <span className="font-mono text-slate-600 font-medium">
                  {currentNet.name} • Chain {currentNet.chainId}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="w-full border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between text-xs text-slate-500">
          <span>Museum Negeri Mulawarman Tenggarong &copy; 2026</span>
          <span className="font-mono text-[11px] text-slate-600">Politeknik Negeri Samarinda</span>
        </div>
      </footer>
    </div>
  )
}
