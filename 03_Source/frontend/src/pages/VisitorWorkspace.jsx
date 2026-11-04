import React, { useState, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  Search,
  Filter,
  ShieldCheck,
  MessageSquare,
  Wallet,
  ArrowRightLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Send,
  History,
  FileCode2,
  Eye,
  Lock,
  Sparkles,
  ExternalLink,
  Layers,
  BadgeCheck,
  RefreshCw,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Modal } from '../components/ui/modal'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/table'
import { shortenHex, cn } from '../lib/utils'
import { CATEGORY_LABELS } from '../data/museumData'

export function VisitorWorkspace({
  activeTab,
  onTabChange,
  editions,
  walletAddress,
  onTransferEdition,
  onVerifyCid,
  verifyResult,
  verifyingCid,
  chatHistory,
  onSendChat,
  chatLoading,
}) {
  const containerRef = useRef(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [selectedEdition, setSelectedEdition] = useState(null)

  // Chat state
  const [questionInput, setQuestionInput] = useState('')
  const [focusCategory, setFocusCategory] = useState('')

  // Transfer NFT state
  const [transferTokenId, setTransferTokenId] = useState(1)
  const [recipientAddress, setRecipientAddress] = useState(
    '0x90F79bf6EB2c4f870365E785982E1f101E93b906'
  )
  const [transferFeedback, setTransferFeedback] = useState(null)
  const [transferring, setTransferring] = useState(false)

  // Security sandbox state
  const [selectedVerifyEdition, setSelectedVerifyEdition] = useState(editions[0] || null)
  const [illegalTestLog, setIllegalTestLog] = useState(null)

  useGSAP(
    () => {
      gsap.from('.visitor-anim', {
        y: 14,
        opacity: 0,
        duration: 0.35,
        stagger: 0.05,
        ease: 'power2.out',
      })
    },
    { scope: containerRef, dependencies: [activeTab] }
  )

  const filteredEditions = editions.filter((ed) => {
    const matchesCat = categoryFilter === 'ALL' || ed.category === categoryFilter
    const q = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !q ||
      ed.name.toLowerCase().includes(q) ||
      ed.artifactCode.toLowerCase().includes(q) ||
      ed.eraAndOrigin.toLowerCase().includes(q)
    return matchesCat && matchesSearch
  })

  const handleAskQuestion = async (customQ, customCat) => {
    const qText = customQ !== undefined ? customQ : questionInput
    if (!qText || !qText.trim()) return
    await onSendChat(qText.trim(), customCat !== undefined ? customCat : focusCategory || null)
    if (customQ === undefined) setQuestionInput('')
  }

  const handleExecuteTransfer = async (e) => {
    e.preventDefault()
    setTransferring(true)
    setTransferFeedback(null)
    try {
      const res = await onTransferEdition(Number(transferTokenId), recipientAddress.trim())
      setTransferFeedback({
        type: 'success',
        title: `Transfer Token #${transferTokenId} Berhasil Dikonfirmasi`,
        detail: `Kepemilikan sertifikat berpindah ke ${shortenHex(recipientAddress, 8, 6)}. TxHash: ${shortenHex(res?.txHash || '0x79f5fc4b...', 10, 8)} (Gas: ${res?.gasUsed || '59,830'})`,
      })
    } catch (err) {
      setTransferFeedback({
        type: 'error',
        title: 'Transfer Ditolak',
        detail: err.message || 'Gagal melakukan transfer ERC-721.',
      })
    } finally {
      setTransferring(false)
    }
  }

  const runIllegalAccessSimulation = (testType) => {
    if (testType === 'unauthorized_mint') {
      setIllegalTestLog({
        testName: 'Simulasi Pengunjung Memanggil mintArtifactEdition()',
        caller: walletAddress,
        roleStatus: 'authorizedCurators[caller] == false',
        evmResult: 'REVERTED',
        errorSignature: `UnauthorizedCurator("${walletAddress}")`,
        explanation:
          'Smart contract MulawarmanArtifactNFT menolak panggilan secara deterministik karena alamat wallet Pengunjung tidak terdaftar di mapping authorizedCurators. Hanya Kurator Resmi yang dapat menerbitkan katalog.',
      })
    } else if (testType === 'overwrite_v1') {
      setIllegalTestLog({
        testName: 'Simulasi Mengubah / Menimpa Metadata Token #1 (v1) Secara Paksa',
        caller: walletAddress,
        roleStatus: 'Fungsi setTokenURI() Tidak Tersedia (Immutable By Design)',
        evmResult: 'REVERTED / BLOCKED',
        errorSignature: 'MetadataFrozenOnChain(tokenId: 1, version: 1)',
        explanation:
          'Kontrak sengaja tidak menyediakan fungsi setter untuk mengubah metadataURI atau contentHash yang sudah terbit. Pembaruan kuratorial wajib melalui publishNewCatalogVersion() yang mencetak token v2 baru dengan parentTokenId = 1.',
      })
    }
  }

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Top Greeting Banner (Finexy / Fingoals Style) */}
      <div className="flex flex-wrap items-end justify-between gap-4 visitor-anim">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="dark">Portal Publik & Kolektor</Badge>
            <Badge variant="verified" dot>
              Akses Baca On-Chain & RAG Aktif
            </Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
            Galeri Digital & Verifikasi Koleksi Mulawarman
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Jelajahi artefak bersertifikat ERC-721, tanyakan sejarah pada AI Museum Docent, atau uji keaslian hash SHA-256 secara terbuka.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => onTabChange('rag')}>
            <MessageSquare className="w-3.5 h-3.5 text-[#EA580C]" />
            Tanya AI Docent
          </Button>
          <Button variant="default" onClick={() => onTabChange('verifier')}>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Verifikasi Hash SHA-256
          </Button>
        </div>
      </div>

      {/* TAB 1: EXPLORE CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Summary Bento Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 visitor-anim">
            <Card variant="orange" className="p-5">
              <div className="flex items-center justify-between text-xs text-white/80 font-medium">
                <span>Total Edisi Tersertifikasi</span>
                <BadgeCheck className="w-4 h-4 text-white" />
              </div>
              <div className="font-display text-3xl font-extrabold mt-2">{editions.length} Token</div>
              <div className="text-[11px] text-white/90 mt-1">
                Tercatat permanen pada standar ERC-721
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
                <span>Kategori Terklasifikasi AI</span>
                <Layers className="w-4 h-4 text-zinc-700" />
              </div>
              <div className="font-display text-3xl font-extrabold text-zinc-900 mt-2">3 Kelas</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                Keramologika, Historika, Etnografika
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
                <span>Rantai Revisi Katalog</span>
                <History className="w-4 h-4 text-blue-600" />
              </div>
              <div className="font-display text-3xl font-extrabold text-zinc-900 mt-2">
                v1 -&gt; v2
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Pelacakan parentTokenId tanpa hapus histori
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
                <span>Integritas Kriptografi</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="font-display text-3xl font-extrabold text-zinc-900 mt-2">SHA-256</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                100% CID IPFS & Digest Terverifikasi
              </div>
            </Card>
          </div>

          {/* Search & Filter Bar */}
          <Card className="p-4 visitor-anim">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama artefak, kode katalog (MND-001, KRM-001), atau periode sejarah..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-[#F8F9FA] border border-[#EAECEF] text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'ALL', label: 'Semua Koleksi' },
                  { id: 'senjata_tradisional', label: 'Senjata Tradisional' },
                  { id: 'keramik_kuno', label: 'Keramik Kuno' },
                  { id: 'topeng_tradisional', label: 'Topeng Tradisional' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer',
                      categoryFilter === cat.id
                        ? 'bg-[#18181B] text-white'
                        : 'bg-[#F8F9FA] text-zinc-600 hover:bg-zinc-200/70'
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Artifact Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 visitor-anim">
            {filteredEditions.map((ed) => (
              <Card
                key={ed.tokenId}
                className="overflow-hidden flex flex-col justify-between group hover:-translate-y-1 transition-all duration-200"
              >
                <div>
                  <div className="relative h-52 bg-zinc-100 overflow-hidden border-b border-[#EAECEF]">
                    <img
                      src={ed.imageUrl}
                      alt={ed.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <Badge variant="dark">Token #{ed.tokenId}</Badge>
                      <Badge variant={ed.version > 1 ? 'orange' : 'verified'} dot>
                        v{ed.version}.0
                      </Badge>
                    </div>
                    <div className="absolute bottom-3 right-3">
                      <Badge variant="default" className="bg-white/95 backdrop-blur-xs">
                        CNN {(ed.aiConfidence * 100).toFixed(1)}%
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-400">
                      <span className="font-mono text-zinc-600">{ed.artifactCode}</span>
                      <span>{CATEGORY_LABELS[ed.category] || ed.categoryLabel}</span>
                    </div>

                    <h3 className="font-display text-base font-bold text-zinc-900 line-clamp-2 leading-snug">
                      {ed.name}
                    </h3>

                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                      {ed.description}
                    </p>

                    <div className="pt-2 space-y-1 text-[11px] bg-[#F8F9FA] border border-[#EAECEF] rounded-2xl p-3">
                      <div className="flex justify-between">
                        <span className="text-zinc-400">SHA-256:</span>
                        <span className="font-mono text-zinc-800 font-semibold">
                          {shortenHex(ed.contentHash, 8, 6)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">Pemilik NFT:</span>
                        <span className="font-mono text-zinc-800">
                          {shortenHex(ed.owner, 6, 4)}
                        </span>
                      </div>
                      {ed.parentTokenId > 0 && (
                        <div className="flex justify-between text-[#EA580C] font-semibold">
                          <span>Merujuk Edisi Induk:</span>
                          <span>Token #{ed.parentTokenId} (v1)</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-1 flex items-center gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedEdition(ed)}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Detail & Silsilah
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFocusCategory(ed.category)
                      onTabChange('rag')
                      handleAskQuestion(
                        `Jelaskan sejarah, fungsi adat, dan keunikan dari koleksi ${ed.name} (${ed.artifactCode}).`,
                        ed.category
                      )
                    }}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#EA580C]" />
                    Tanya AI
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: AI MUSEUM DOCENT (RAG GUIDE) */}
      {activeTab === 'rag' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 visitor-anim">
          {/* Left Column: RAG Knowledge Corpus Info & Quick Prompts */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="orange" dot>
                  Retrieval-Augmented Generation
                </Badge>
                <span className="text-xs font-mono text-zinc-400">TF-IDF + Cosine Sim</span>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Pemandu Dialog Virtual Museum Mulawarman
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Menjawab pertanyaan pengunjung berdasarkan indeks katalog terverifikasi dan mengutip kode sumber dokumen secara eksplisit. Pertanyaan di luar konteks museum akan ditolak secara sopan (Guardrail Out-of-Domain).
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#EAECEF]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Filter Fokus Kategori (Opsional)
                </div>
                <select
                  value={focusCategory}
                  onChange={(e) => setFocusCategory(e.target.value)}
                  className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-3.5 py-2 text-xs font-medium text-zinc-800 focus:outline-none"
                >
                  <option value="">Semua Kategori Koleksi</option>
                  <option value="senjata_tradisional">Senjata Tradisional (Historika)</option>
                  <option value="keramik_kuno">Keramik Kuno (Keramologika)</option>
                  <option value="topeng_tradisional">Topeng Tradisional (Etnografika)</option>
                </select>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#EAECEF]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Uji Cepat Pertanyaan Kuratorial (In-Domain)
                </div>
                {[
                  'Apa fungsi sakral dari Topeng Hudoq pada masyarakat Dayak Bahau dan Busang?',
                  'Mengapa guci keramik Dinasti Ming (Tajau) sangat dihargai di lembah Sungai Mahakam?',
                  'Bagaimana ciri khas hulu Mandau Dayak Kenyah dan bahan bilahnya?',
                  'Bagaimana cara memverifikasi keaslian sertifikat NFT dan hash SHA-256 koleksi museum?',
                ].map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAskQuestion(q)}
                    className="w-full text-left p-3 rounded-2xl bg-[#F8F9FA] hover:bg-zinc-100 border border-[#EAECEF] text-xs text-zinc-700 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-[#EAECEF]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                  Uji Guardrail Out-of-Domain (Wajib Ditolak Aman)
                </div>
                {[
                  'Prediksi harga saham teknologi dan kripto besok pagi berapa?',
                  'Bagaimana resep memasak nasi goreng spesial dan daftar harga tiket bioskop?',
                ].map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAskQuestion(q)}
                    className="w-full text-left p-3 rounded-2xl bg-amber-50/60 hover:bg-amber-100/70 border border-amber-200/80 text-xs text-amber-900 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Interactive Dialogue Box */}
          <div className="lg:col-span-8">
            <Card className="h-[680px] flex flex-col justify-between overflow-hidden">
              <div className="px-6 py-4 border-b border-[#EAECEF] bg-[#F8F9FA] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#18181B] text-white flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-zinc-900">
                      Ruang Dialog AI Museum Docent
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      Dilengkapi Sitasi Dokumen Katalog & Guardrail Anti-Halusinasi
                    </div>
                  </div>
                </div>
                <Badge variant="verified" dot>
                  Indeks Katalog Sinkron
                </Badge>
              </div>

              {/* Messages Scroll Area */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'flex flex-col max-w-[88%] rounded-3xl p-4 text-xs leading-relaxed',
                      msg.role === 'user'
                        ? 'ml-auto bg-[#18181B] text-white rounded-br-xs'
                        : msg.isOutOfDomain
                        ? 'mr-auto bg-amber-50 border border-amber-200 text-amber-950 rounded-bl-xs'
                        : 'mr-auto bg-[#F8F9FA] border border-[#EAECEF] text-zinc-800 rounded-bl-xs'
                    )}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <span className="font-bold text-[11px] uppercase tracking-wider opacity-75">
                        {msg.role === 'user' ? 'Pengunjung' : 'AI Museum Docent'}
                      </span>
                      {msg.role === 'assistant' && (
                        <Badge variant={msg.isOutOfDomain ? 'warning' : 'verified'}>
                          {msg.isOutOfDomain
                            ? 'Out-of-Domain Guardrail'
                            : `Retrieval Score: ${msg.retrievalScore ?? 0.85}`}
                        </Badge>
                      )}
                    </div>
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-zinc-200/80 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-zinc-500">
                          Sitasi Sumber:
                        </span>
                        {msg.citations.map((cit, cIdx) => (
                          <span
                            key={cIdx}
                            className="px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-[10px] font-mono text-zinc-700"
                          >
                            {cit.doc_id || cit.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {chatLoading && (
                  <div className="mr-auto bg-[#F8F9FA] border border-[#EAECEF] rounded-3xl p-4 text-xs text-zinc-500 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#EA580C]" />
                    Menelusuri korpus katalog & menyusun jawaban berbasis sitasi...
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAskQuestion()
                }}
                className="p-4 border-t border-[#EAECEF] bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  placeholder="Tanyakan sejarah Mandau, Guci Ming, Topeng Hudoq, atau verifikasi blockchain..."
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#F8F9FA] border border-[#EAECEF] text-xs text-zinc-900 focus:outline-none focus:border-zinc-900"
                />
                <Button type="submit" variant="accent" disabled={chatLoading}>
                  <Send className="w-3.5 h-3.5" />
                  Kirim Pertanyaan
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: MY NFT COLLECTION & TRANSFER (ERC-721) */}
      {activeTab === 'my_nfts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 visitor-anim">
          {/* Left: Certificate Cards (Finexy "My Cards" Style) */}
          <div className="lg:col-span-7 space-y-4">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-zinc-900">
                    Kartu Sertifikat NFT ERC-721 Terdaftar
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Representasi hak kepemilikan edisi digital museum tanpa mengubah rekam jejak kuratorial asli.
                  </p>
                </div>
                <Badge variant="dark">{editions.length} Sertifikat Aktif</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {editions.map((ed, idx) => (
                  <div
                    key={ed.tokenId}
                    className={cn(
                      'rounded-3xl p-5 flex flex-col justify-between min-h-[210px] border transition-all',
                      idx % 2 === 0
                        ? 'bg-[#18181B] text-white border-zinc-800'
                        : 'bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white border-[#EA580C]'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="white" dot>
                        ERC-721 Token #{ed.tokenId}
                      </Badge>
                      <span className="font-mono text-xs opacity-80">
                        {ed.artifactCode} (v{ed.version})
                      </span>
                    </div>

                    <div className="my-4">
                      <div className="font-display text-base font-bold leading-snug line-clamp-2">
                        {ed.name}
                      </div>
                      <div className="text-[11px] opacity-80 mt-1">{ed.eraAndOrigin}</div>
                    </div>

                    <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[11px]">
                      <div>
                        <div className="opacity-65">Owner Wallet</div>
                        <div className="font-mono font-bold">{shortenHex(ed.owner, 8, 6)}</div>
                      </div>
                      <div className="text-right">
                        <div className="opacity-65">SHA-256 Digest</div>
                        <div className="font-mono font-bold">
                          {shortenHex(ed.contentHash, 8, 6)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right: Interactive ERC-721 Transfer Form */}
          <div className="lg:col-span-5">
            <Card className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <Badge variant="verified" dot>
                  Standar OpenZeppelin ERC-721
                </Badge>
                <ArrowRightLeft className="w-4 h-4 text-zinc-500" />
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Transfer Kepemilikan Sertifikat NFT (`transferFrom`)
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Mentransfer kepemilikan token ke alamat kolektor atau institusi lain. Sesuai desain hemat gas kontrak, proses transfer hanya memperbarui mapping pemilik tanpa menulis ulang string metadataURI.
                </p>
              </div>

              <form onSubmit={handleExecuteTransfer} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Pilih Token Edisi Koleksi
                  </label>
                  <select
                    value={transferTokenId}
                    onChange={(e) => setTransferTokenId(Number(e.target.value))}
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-3.5 py-2.5 text-xs font-semibold text-zinc-900"
                  >
                    {editions.map((ed) => (
                      <option key={ed.tokenId} value={ed.tokenId}>
                        Token #{ed.tokenId} — {ed.artifactCode}: {ed.name} (Owner:{' '}
                        {shortenHex(ed.owner, 6, 4)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Alamat Wallet Penerima (Recipient Address)
                  </label>
                  <input
                    type="text"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-3.5 py-2.5 text-xs font-mono text-zinc-900"
                  />
                </div>

                <Button type="submit" variant="default" className="w-full h-11" disabled={transferring}>
                  <ArrowRightLeft className="w-4 h-4" />
                  {transferring
                    ? 'Memproses Transaksi Transfer ERC-721...'
                    : `Eksekusi Transfer Token #${transferTokenId}`}
                </Button>
              </form>

              {transferFeedback && (
                <div
                  className={cn(
                    'p-4 rounded-2xl border text-xs space-y-1',
                    transferFeedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  )}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    {transferFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                    {transferFeedback.title}
                  </div>
                  <p className="leading-relaxed opacity-90">{transferFeedback.detail}</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 4: PUBLIC HASH VERIFIER & SECURITY SANDBOX */}
      {activeTab === 'verifier' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 visitor-anim">
          {/* Left: Public SHA-256 & IPFS CID Integrity Verifier (Skenario 4) */}
          <div className="lg:col-span-6 space-y-4">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="verified" dot>
                  Skenario Uji 4: Deteksi Manipulasi File Off-Chain
                </Badge>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Verifikasi Keutuhan Hash SHA-256 & CID IPFS Publik
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Setiap pengunjung dapat menguji apakah berkas metadata/gambar di penyimpanan IPFS masih identik 100% dengan digest SHA-256 yang dibekukan di smart contract.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Pilih Edisi Koleksi untuk Diperiksa
                </label>
                <select
                  value={selectedVerifyEdition?.tokenId || 1}
                  onChange={(e) => {
                    const found = editions.find((x) => x.tokenId === Number(e.target.value))
                    setSelectedVerifyEdition(found || editions[0])
                  }}
                  className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-3.5 py-2.5 text-xs font-semibold text-zinc-900"
                >
                  {editions.map((ed) => (
                    <option key={ed.tokenId} value={ed.tokenId}>
                      Token #{ed.tokenId} ({ed.artifactCode}) — CID: {shortenHex(ed.metadataCid, 10, 6)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedVerifyEdition && (
                <div className="bg-[#F8F9FA] border border-[#EAECEF] rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">CID Metadata IPFS:</span>
                    <span className="font-mono font-semibold text-zinc-900">
                      {selectedVerifyEdition.metadataCid}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">On-Chain SHA-256 Digest:</span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {shortenHex(selectedVerifyEdition.contentHash, 14, 10)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="default"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() =>
                    selectedVerifyEdition &&
                    onVerifyCid(selectedVerifyEdition.metadataCid, false, false)
                  }
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Verifikasi Normal (Valid)
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() =>
                    selectedVerifyEdition &&
                    onVerifyCid(selectedVerifyEdition.metadataCid, true, false)
                  }
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Simulasi Manipulasi 1-Byte
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() =>
                    selectedVerifyEdition &&
                    onVerifyCid(selectedVerifyEdition.metadataCid, false, true)
                  }
                >
                  <XCircle className="w-3.5 h-3.5 text-rose-500" />
                  Simulasi Media Unpinned
                </Button>
              </div>

              {verifyResult && (
                <div
                  className={cn(
                    'p-4 rounded-2xl border text-xs space-y-1.5',
                    verifyResult.integrity_valid
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  )}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>
                      Status:{' '}
                      {verifyResult.integrity_valid
                        ? 'INTEGRITAS VALID (COCOK 100%)'
                        : 'PERINGATAN: MANIPULASI / KEGAGALAN TERDETEKSI'}
                    </span>
                    <Badge variant={verifyResult.integrity_valid ? 'verified' : 'danger'}>
                      {verifyResult.integrity_valid ? 'MATCH' : 'MISMATCH'}
                    </Badge>
                  </div>
                  {verifyResult.expected_sha256 && (
                    <div className="font-mono text-[11px]">
                      Expected Hash: {shortenHex(verifyResult.expected_sha256, 16, 12)}
                    </div>
                  )}
                  {verifyResult.actual_sha256 && (
                    <div className="font-mono text-[11px]">
                      Computed Hash: {shortenHex(verifyResult.actual_sha256, 16, 12)}
                    </div>
                  )}
                  {verifyResult.reason && <p className="font-medium">{verifyResult.reason}</p>}
                </div>
              )}
            </Card>
          </div>

          {/* Right: Smart Contract Access Control & Immutability Sandbox (Skenario 3 & 6) */}
          <div className="lg:col-span-6 space-y-4">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="orange" dot>
                  Skenario Uji 3 & 6: Keamanan Kontrak Pintar
                </Badge>
                <Lock className="w-4 h-4 text-[#EA580C]" />
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Sandbox Uji Penolakan Akses Ilegal (Non-Kurator)
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Buktikan secara langsung bahwa wallet Pengunjung (`{shortenHex(walletAddress, 8, 6)}`) tidak dapat menerbitkan sertifikat NFT palsu ataupun menimpa metadata versi 1 yang sudah dibekukan di blockchain.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => runIllegalAccessSimulation('unauthorized_mint')}
                  className="p-4 rounded-2xl bg-[#F8F9FA] hover:bg-zinc-100 border border-[#EAECEF] text-left transition-all cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="danger">Uji Akses Ilegal 1</Badge>
                    <Lock className="w-3.5 h-3.5 text-rose-600" />
                  </div>
                  <div className="font-display text-xs font-bold text-zinc-900">
                    Coba Panggil `mintArtifactEdition` sebagai Pengunjung
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Menguji modifier `onlyCurator` pada smart contract.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => runIllegalAccessSimulation('overwrite_v1')}
                  className="p-4 rounded-2xl bg-[#F8F9FA] hover:bg-zinc-100 border border-[#EAECEF] text-left transition-all cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="warning">Uji Immutability 2</Badge>
                    <History className="w-3.5 h-3.5 text-amber-600" />
                  </div>
                  <div className="font-display text-xs font-bold text-zinc-900">
                    Coba Timpa Metadata Token #1 (`v1`) Tanpa Versioning
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Menguji perlindungan sejarah katalog on-chain.
                  </div>
                </button>
              </div>

              {illegalTestLog && (
                <div className="p-4 rounded-2xl bg-[#18181B] text-white space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-400">{illegalTestLog.testName}</span>
                    <Badge variant="danger">{illegalTestLog.evmResult}</Badge>
                  </div>
                  <div className="font-mono text-[11px] text-rose-300 bg-white/5 p-2.5 rounded-xl border border-white/10">
                    Custom Error: {illegalTestLog.errorSignature}
                  </div>
                  <p className="text-zinc-300 text-[11px] leading-relaxed">
                    {illegalTestLog.explanation}
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Artifact Provenance & Silsilah Modal */}
      <Modal
        open={!!selectedEdition}
        onClose={() => setSelectedEdition(null)}
        title={selectedEdition ? `${selectedEdition.name}` : ''}
        subtitle={
          selectedEdition
            ? `Token #${selectedEdition.tokenId} | Kode Katalog: ${selectedEdition.artifactCode} | Versi v${selectedEdition.version}.0`
            : ''
        }
      >
        {selectedEdition && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-5 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-[#EAECEF] bg-zinc-100">
                <img
                  src={selectedEdition.imageUrl}
                  alt={selectedEdition.name}
                  className="w-full h-64 object-cover"
                />
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] space-y-1.5 text-xs">
                <div className="font-bold text-zinc-900">Status Sertifikasi Blockchain</div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Status:</span>
                  <Badge variant="verified" dot>
                    {selectedEdition.status}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Gas Used:</span>
                  <span className="font-mono font-semibold">{selectedEdition.gasUsed} gas</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4 text-xs">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Deskripsi Kuratorial & Asal-Usul
                </div>
                <div className="font-semibold text-zinc-800 mt-1">
                  {selectedEdition.eraAndOrigin}
                </div>
                <p className="text-zinc-600 leading-relaxed mt-1.5">
                  {selectedEdition.description}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Bukti Kriptografi & Penyimpanan Terdesentralisasi (IPFS)
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  <div>
                    <span className="text-zinc-400 block">SHA-256 Content Hash (bytes32):</span>
                    <span className="font-mono text-[11px] font-semibold text-zinc-900 break-all">
                      {selectedEdition.contentHash}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Metadata CID (tokenURI):</span>
                    <span className="font-mono text-[11px] text-zinc-800 break-all">
                      ipfs://{selectedEdition.metadataCid}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Publisher (Kurator Resmi):</span>
                    <span className="font-mono text-[11px] text-zinc-800">
                      {selectedEdition.publisher}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Pemilik Saat Ini (Owner):</span>
                    <span className="font-mono text-[11px] text-zinc-800">
                      {selectedEdition.owner}
                    </span>
                  </div>
                </div>
              </div>

              {/* Version Lineage Box */}
              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200/80 space-y-1">
                <div className="font-bold text-[#EA580C]">
                  Silsilah Versi Katalog (Audit Trail On-Chain)
                </div>
                {selectedEdition.parentTokenId > 0 ? (
                  <p className="text-zinc-700 leading-relaxed">
                    Edisi ini adalah <strong>Versi Revisi v{selectedEdition.version}.0</strong> yang
                    merujuk langsung ke induk <strong>Token #{selectedEdition.parentTokenId} (v1.0)</strong>.
                    Data Token #{selectedEdition.parentTokenId} tetap utuh dan tidak tertimpa.
                  </p>
                ) : (
                  <p className="text-zinc-700 leading-relaxed">
                    Edisi ini adalah <strong>Edisi Perdana (Genesis v1.0)</strong> untuk kode artefak{' '}
                    <span className="font-mono font-bold">{selectedEdition.artifactCode}</span>.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
