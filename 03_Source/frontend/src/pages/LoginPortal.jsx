import React from 'react'
import {
  Landmark,
  ShieldCheck,
  Wallet,
  Eye,
  UserCheck,
  SlidersHorizontal,
  ArrowRight,
  Globe,
  Layers,
  Sun,
  Moon,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card'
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
  onViewShowcase,
}) {
  const { theme, toggleTheme } = useTheme()
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost

  const roles = [
    {
      ...ROLE_ACCOUNTS.visitor,
      icon: Eye,
      hint: 'Eksplorasi katalog artefak, dialog AI RAG, kepemilikan NFT, & verifikasi hash',
      borderHover: 'hover:border-sky-400',
    },
    {
      ...ROLE_ACCOUNTS.curator,
      icon: UserCheck,
      hint: 'Studio kurasi 3-step, inferensi CNN MobileNetV2, IPFS, & minting NFT',
      borderHover: 'hover:border-blue-400',
    },
    {
      ...ROLE_ACCOUNTS.admin,
      icon: SlidersHorizontal,
      hint: 'Otorisasi kurator, Confusion Matrix 3x3, evaluasi model, & audit gas',
      borderHover: 'hover:border-cyan-400',
    },
  ]

  return (
    <div className="min-h-screen text-slate-100 flex flex-col justify-between p-4 sm:p-8 relative select-none animate-page-enter">
      {/* TOP HEADER: Brand & Node Status */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden p-[1px] bg-white/[0.08] border border-white/15 backdrop-blur-md shadow-sm shrink-0">
            <img src={logoImg} alt="Mulawarman Logo" className="w-full h-full object-cover rounded-[10px]" />
          </div>
          <div>
            <div className="font-serif text-lg tracking-[0.16em] font-medium text-white uppercase">
              Mulawarman
            </div>
            <div className="text-[10px] tracking-[0.3em] uppercase text-amber-400 font-semibold">
              Digital Heritage DApp
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* AI Backend Status Pill */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-amber-500/20 backdrop-blur-md text-xs">
            <span
              className={cn(
                'w-2 h-2 rounded-full',
                backendHealth?.cnn_loaded ? 'bg-amber-400' : 'bg-slate-500'
              )}
            />
            <span className="text-slate-300 font-medium text-[11px]">
              {backendHealth?.cnn_loaded ? 'AI Backend Online' : 'AI Backend Standby'}
            </span>
          </div>

          {/* Network Switcher */}
          <div className="flex items-center gap-1 bg-white/[0.05] border border-amber-500/20 rounded-full p-1 backdrop-blur-md">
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
              Local (31337)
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

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] border border-amber-500/20 hover:border-amber-400/60 backdrop-blur-md text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer shadow-xs"
            title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline text-[11px]">Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline text-[11px]">Gelap</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* CENTER AUTH BOX */}
      <div className="w-full max-w-xl mx-auto my-auto py-6 space-y-4">
        
        {/* Banner Navigasi ke Desain UI Hero Moco Museum */}
        {onViewShowcase && (
          <button
            type="button"
            onClick={onViewShowcase}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-500/[0.05] hover:bg-amber-500/15 backdrop-blur-xl border border-amber-500/25 hover:border-amber-400/80 text-amber-200 text-xs font-semibold flex items-center justify-between transition-all cursor-pointer group shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="tracking-wide">Buka Desain UI Visual Hero (Gaya Moco Museum)</span>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
          </button>
        )}

        {/* Centered Glass Card (Transparan + Frosted Blur) */}
        <div className="rounded-3xl border border-white/15 bg-[#131c31]/45 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
          
          <div className="text-center space-y-2 mb-6">
            <div className="w-20 h-20 rounded-2xl p-[1px] bg-white/[0.06] border border-white/15 backdrop-blur-md shadow-md mx-auto flex items-center justify-center overflow-hidden">
              <img src={logoImg} alt="Mulawarman Heritage Logo" className="w-full h-full object-cover rounded-[14px]" />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white pt-1">
              Mulawarman <span className="font-light italic text-amber-400">Heritage</span>
            </h1>
            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed font-light">
              Portal Terpadu Katalog AI MobileNetV2, Pemandu Dialog RAG, &amp; Sertifikasi Hak Cipta Digital ERC-721
            </p>
          </div>

          <div className="space-y-4">
            {/* Wallet Connect Strip */}
            <div className="p-3.5 rounded-2xl border border-amber-500/20 bg-amber-500/[0.03] backdrop-blur-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                  <Wallet className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Akun Web3 Terhubung</div>
                  <div className="font-mono text-xs font-semibold text-white truncate">
                    {shortenHex(walletAddress, 8, 6)}
                  </div>
                </div>
              </div>

              <Button
                variant="gold"
                size="sm"
                className="shrink-0"
                onClick={onConnectMetaMask}
              >
                {walletMode === 'metamask' ? 'MetaMask Aktif' : 'Konek MetaMask'}
              </Button>
            </div>

            {/* Role Gate Selection */}
            <div className="space-y-2.5 pt-1">
              <div className="text-[11px] font-semibold text-amber-300 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Pilih Peran Masuk (Role Gate)</span>
              </div>

              <div className="space-y-2">
                {roles.map((r) => {
                  const Icon = r.icon
                  return (
                    <button
                      key={r.roleKey}
                      type="button"
                      onClick={() => onSelectRole(r.roleKey)}
                      className={cn(
                        'w-full p-4 rounded-2xl border border-white/10 bg-[#162138]/40 hover:bg-[#1c2a47]/65 backdrop-blur-xl transition-all text-left flex items-center justify-between gap-4 group cursor-pointer shadow-sm hover:border-amber-400/40'
                      )}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0 group-hover:bg-gradient-to-r group-hover:from-amber-500 group-hover:to-amber-600 group-hover:text-slate-950 transition-all">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white group-hover:text-amber-200 transition-colors flex items-center gap-2">
                            <span>{r.label}</span>
                            <Badge
                              variant="gold"
                              className="text-[10px] uppercase font-mono px-2 py-0"
                            >
                              {r.roleKey}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-snug truncate">
                            {r.hint}
                          </p>
                        </div>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center group-hover:bg-amber-500 group-hover:border-amber-400 transition-all shrink-0">
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-950 transition-colors" />
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Footer Info Strip */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-mono">Kontrak: <span className="text-amber-300 font-semibold">{shortenHex(currentNet.contractAddress, 6, 4)}</span></span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>{editionsCount} Koleksi On-Chain</span>
            </span>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="w-full max-w-5xl mx-auto flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-white/5">
        <div>Museum Mulawarman Tenggarong &copy; 2026. All rights reserved.</div>
        <div className="font-mono text-[11px] text-amber-400 font-semibold">Blockchain &amp; AI Integration</div>
      </footer>
    </div>
  )
}
