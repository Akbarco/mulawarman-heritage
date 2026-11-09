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
  Cpu,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { ROLE_ACCOUNTS, NETWORK_CONFIGS } from '../data/museumData'
import { shortenHex, cn } from '../lib/utils'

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
      hint: 'Eksplorasi katalog, dialog AI RAG, transfer sertifikat, & verifikasi hash',
    },
    {
      ...ROLE_ACCOUNTS.curator,
      icon: UserCheck,
      hint: 'Studio kurasi 3-step, inferensi CNN MobileNetV2, IPFS, & minting NFT',
    },
    {
      ...ROLE_ACCOUNTS.admin,
      icon: SlidersHorizontal,
      hint: 'Otorisasi kurator, Confusion Matrix 3x3, evaluasi model, & audit gas',
    },
  ]

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-4 antialiased">
      <div className="w-full max-w-lg space-y-4">
        {/* Network & Node Status Pill Bar */}
        <div className="flex items-center justify-between text-xs px-1">
          <div className="flex items-center gap-2">
            <span className={cn('w-2 h-2 rounded-full', backendHealth?.cnn_loaded ? 'bg-emerald-400' : 'bg-amber-400')} />
            <span className="text-zinc-400 font-medium">
              {backendHealth?.cnn_loaded ? 'AI Backend Online' : 'AI Backend Standby'}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-md p-0.5">
            <button
              type="button"
              onClick={() => onSwitchNetwork('localhost')}
              className={cn(
                'px-2 py-0.5 rounded-sm text-[11px] font-medium transition-colors cursor-pointer',
                networkMode === 'localhost' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              Local (31337)
            </button>
            <button
              type="button"
              onClick={() => onSwitchNetwork('sepolia')}
              className={cn(
                'px-2 py-0.5 rounded-sm text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1',
                networkMode === 'sepolia' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              <Globe className="w-3 h-3" />
              Sepolia
            </button>
          </div>
        </div>

        {/* Centered Auth Card */}
        <Card className="border-zinc-800 bg-[#141417]">
          <CardHeader className="space-y-2 text-center pb-4">
            <div className="w-10 h-10 rounded-lg bg-zinc-100 text-zinc-900 mx-auto flex items-center justify-center font-bold mb-1 shadow-sm">
              <Landmark className="w-5 h-5" />
            </div>
            <CardTitle className="text-xl font-bold tracking-tight text-zinc-100">
              MulawarmanHeritage
            </CardTitle>
            <CardDescription className="text-zinc-400 text-xs">
              Sistem Terpadu Katalogisasi AI (MobileNetV2), Pemandu Dialog RAG, dan Sertifikasi NFT ERC-721 (Tema P2)
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-2">
            {/* Wallet Connect Strip */}
            <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-zinc-800 flex items-center justify-center text-zinc-300">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] text-zinc-400">Status Akun Wallet</div>
                  <div className="font-mono text-xs font-semibold text-zinc-200">
                    {shortenHex(walletAddress, 8, 6)}
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="border-zinc-700 text-xs text-zinc-200"
                onClick={onConnectMetaMask}
              >
                {walletMode === 'metamask' ? 'MetaMask Aktif' : 'Konek MetaMask'}
              </Button>
            </div>

            {/* 3 Role Selection List */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider px-1">
                Pilih Peran Masuk (Role Gate)
              </div>
              {roles.map((r) => {
                const Icon = r.icon
                return (
                  <button
                    key={r.roleKey}
                    type="button"
                    onClick={() => onSelectRole(r.roleKey)}
                    className="w-full p-3 rounded-lg border border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-800/60 transition-all text-left flex items-start justify-between gap-3 group cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-md bg-zinc-800 flex items-center justify-center text-zinc-300 shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-zinc-100 flex items-center gap-2">
                          <span>{r.label}</span>
                          <Badge variant={r.roleKey === 'curator' ? 'verified' : r.roleKey === 'admin' ? 'warning' : 'secondary'} className="text-[10px] px-1.5 py-0">
                            {r.roleKey}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                          {r.hint}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-zinc-200 transition-colors shrink-0 mt-2" />
                  </button>
                )
              })}
            </div>
          </CardContent>

          <CardFooter className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Kontrak: {shortenHex(currentNet.contractAddress, 6, 4)}</span>
            <span>{editionsCount} Koleksi On-Chain</span>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
