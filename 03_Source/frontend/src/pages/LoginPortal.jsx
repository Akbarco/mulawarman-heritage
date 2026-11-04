import React, { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  Landmark,
  ShieldCheck,
  Wallet,
  Eye,
  UserCheck,
  SlidersHorizontal,
  ArrowUpRight,
  Cpu,
  Database,
  Lock,
  CheckCircle2,
  Globe,
  Layers,
} from 'lucide-react'
import { Card, CardContent } from '../components/ui/card'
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
  const containerRef = useRef(null)
  const currentNet = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost

  useGSAP(
    () => {
      gsap.from('.login-stagger', {
        y: 18,
        opacity: 0,
        duration: 0.45,
        stagger: 0.07,
        ease: 'power3.out',
      })
    },
    { scope: containerRef }
  )

  const rolesList = [
    {
      ...ROLE_ACCOUNTS.visitor,
      icon: Eye,
      accentBg: 'bg-zinc-900 text-white',
      features: [
        'Eksplorasi Galeri Artefak & Riwayat Versi (v1 -> v2)',
        'Dialog Interaktif AI Museum Docent (ChromaDB RAG)',
        'Koleksi Sertifikat NFT Pribadi & Transfer ERC-721',
        'Verifikasi Publik Hash SHA-256 & Uji Keamanan Kontrak',
      ],
      ctaLabel: 'Masuk sebagai Pengunjung / Kolektor',
    },
    {
      ...ROLE_ACCOUNTS.curator,
      icon: UserCheck,
      accentBg: 'bg-[#EA580C] text-white',
      highlight: true,
      features: [
        'Bento Dashboard Analitik Kuratorial (Gaya Finexy)',
        '3-Step Guided Wizard: Upload AI -> Kurasi -> Pin IPFS & Mint',
        'Komparasi Prediksi CNN MobileNetV2 vs Baseline SVM',
        'Penerbitan Edisi Revisi Berantai (publishNewCatalogVersion)',
      ],
      ctaLabel: 'Masuk ke Studio Kurator Resmi',
    },
    {
      ...ROLE_ACCOUNTS.admin,
      icon: SlidersHorizontal,
      accentBg: 'bg-emerald-600 text-white',
      features: [
        'Otorisasi Alamat Wallet Kurator (setCuratorAuthorization)',
        'Manajemen Jaringan Local Hardhat (31337) & Sepolia (11155111)',
        'Visual Heatmap Confusion Matrix 3x3 (CNN vs SVM vs KNN)',
        'Audit 6 Skenario Integrasi Lintas MK & Observasi Gas',
      ],
      ctaLabel: 'Masuk ke Portal Admin & Evaluator',
    },
  ]

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#F4F5F7] text-zinc-900 flex flex-col justify-between p-4 sm:p-8"
    >
      {/* Top Header */}
      <div className="max-w-[1360px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 login-stagger">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center shadow-sm">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-base font-extrabold tracking-tight text-zinc-900">
              Mulawarman<span className="text-[#EA580C]">Heritage</span>
            </div>
            <div className="text-xs text-zinc-500">
              Sistem Terpadu Katalogisasi AI, Pemandu RAG & Sertifikasi NFT ERC-721 (Tema P2)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Network Selector */}
          <div className="flex items-center bg-white border border-[#EAECEF] rounded-full p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onSwitchNetwork('localhost')}
              className={cn(
                'px-3 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5',
                networkMode === 'localhost'
                  ? 'bg-[#18181B] text-white'
                  : 'text-zinc-500 hover:text-zinc-900'
              )}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Hardhat Local (31337)
            </button>
            <button
              type="button"
              onClick={() => onSwitchNetwork('sepolia')}
              className={cn(
                'px-3 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5',
                networkMode === 'sepolia'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-zinc-500 hover:text-zinc-900'
              )}
            >
              <Globe className="w-3.5 h-3.5" />
              Sepolia Testnet (11155111)
            </button>
          </div>

          <Button variant="default" onClick={onConnectMetaMask}>
            <Wallet className="w-3.5 h-3.5" />
            {walletMode === 'metamask'
              ? `MetaMask: ${shortenHex(walletAddress)}`
              : 'Hubungkan MetaMask'}
          </Button>
        </div>
      </div>

      {/* Center Bento Hero & Role Cards */}
      <div className="max-w-[1360px] w-full mx-auto my-8 space-y-6">
        {/* Hero Banner Card */}
        <Card className="p-6 sm:p-8 login-stagger">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2">
                <Badge variant="orange" dot>
                  Arsitektur Multi-Role Web3 & AI
                </Badge>
                <Badge variant="verified" dot>
                  {editionsCount} Edisi Koleksi On-Chain
                </Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 leading-tight">
                Pilih Gerbang Akses Peran & Autentikasi Wallet
              </h1>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl">
                Sesuai spesifikasi sistem <strong>Tema P2: Museum Digital Terpadu</strong>, hak akses
                dipisahkan secara tegas antara <strong>Pengunjung/Kolektor</strong>,{' '}
                <strong>Kurator Resmi</strong> (penerbit terotorisasi pada smart contract), dan{' '}
                <strong>Admin/Evaluator</strong>. Setiap workspace memiliki tata letak khusus yang
                bersih dan bebas tumpukan.
              </p>
            </div>

            {/* Live Telemetry Bento Box */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="bg-[#F8F9FA] border border-[#EAECEF] rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                  <span>Model Visi Utama</span>
                  <Cpu className="w-4 h-4 text-[#EA580C]" />
                </div>
                <div className="font-display text-base font-bold text-zinc-900">
                  MobileNetV2 + SVM
                </div>
                <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                  Test Acc: 100% (CNN) / 81.8% (SVM)
                </div>
              </div>

              <div className="bg-[#F8F9FA] border border-[#EAECEF] rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                  <span>Kontrak ERC-721 Aktif</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="font-mono text-xs font-bold text-zinc-900 truncate">
                  {shortenHex(currentNet.contractAddress, 8, 6)}
                </div>
                <div className="text-[11px] text-zinc-500 font-medium mt-1">
                  {currentNet.name} ({currentNet.chainId})
                </div>
              </div>

              <div className="bg-[#F8F9FA] border border-[#EAECEF] rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                  <span>Pemandu Dialog RAG</span>
                  <Database className="w-4 h-4 text-blue-600" />
                </div>
                <div className="font-display text-base font-bold text-zinc-900">
                  21 Dokumen Kuratorial
                </div>
                <div className="text-[11px] text-zinc-500 font-medium mt-1">
                  10/10 Skenario Lulus Uji
                </div>
              </div>

              <div className="bg-[#18181B] text-white rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                  <span>Status Backend AI</span>
                  <Lock className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="font-display text-base font-bold">
                  {backendHealth?.status === 'ok' ? 'Online & Siap' : 'Standby Mode'}
                </div>
                <div className="text-[11px] text-emerald-400 font-medium mt-1">
                  SHA-256 + Hybrid IPFS Aktif
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* 3 Role Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {rolesList.map((role) => {
            const Icon = role.icon
            return (
              <Card
                key={role.roleKey}
                className={cn(
                  'p-6 flex flex-col justify-between login-stagger hover:-translate-y-1 transition-all duration-200',
                  role.highlight && 'ring-2 ring-[#EA580C]/80'
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs', role.accentBg)}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant={role.badgeVariant} dot>
                      {role.subLabel}
                    </Badge>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-extrabold text-zinc-900">
                      {role.label}
                    </h2>
                    <p className="text-xs text-zinc-500 leading-relaxed mt-1.5">
                      {role.description}
                    </p>
                  </div>

                  {/* Assigned Wallet Info Box */}
                  <div className="bg-[#F8F9FA] border border-[#EAECEF] rounded-2xl p-3">
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>Akun Wallet Default Role</span>
                      <span className="font-semibold text-zinc-700">
                        {role.isAuthorizedCurator ? 'Authorized' : 'Public Read/Hold'}
                      </span>
                    </div>
                    <div className="font-mono text-xs font-bold text-zinc-900 mt-1 truncate">
                      {role.address}
                    </div>
                  </div>

                  {/* Capabilities List */}
                  <ul className="space-y-2 pt-1">
                    {role.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-zinc-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 mt-6 border-t border-[#EAECEF]">
                  <Button
                    variant={role.highlight ? 'accent' : 'default'}
                    className="w-full justify-between py-3 h-11"
                    onClick={() => onSelectRole(role.roleKey)}
                  >
                    <span>{role.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div className="max-w-[1360px] w-full mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 border-t border-[#EAECEF] pt-4 login-stagger">
        <div>
          Proyek Terpadu AI & Blockchain — Tema P2: Museum Digital Terpadu (MulawarmanHeritage)
        </div>
        <div className="font-mono">
          Contract: {currentNet.contractAddress} | Chain ID: {currentNet.chainId}
        </div>
      </div>
    </div>
  )
}
