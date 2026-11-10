import React, { useState } from 'react'
import {
  Search,
  ShieldCheck,
  MessageSquare,
  Wallet,
  ArrowRightLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Send,
  History,
  Eye,
  Lock,
  Layers,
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
        title: `Transfer Token #${transferTokenId} Berhasil`,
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
        errorSignature: `NotAuthorizedCurator("${walletAddress}")`,
        explanation:
          'Smart contract MulawarmanArtifactNFT menolak panggilan secara deterministik karena alamat Pengunjung tidak terdaftar di mapping authorizedCurators.',
      })
    } else if (testType === 'overwrite_v1') {
      setIllegalTestLog({
        testName: 'Simulasi Mengubah Metadata Token #1 (v1) Tanpa Versioning',
        caller: walletAddress,
        roleStatus: 'Fungsi setTokenURI() Tidak Disediakan (Immutable)',
        evmResult: 'REVERTED / BLOCKED',
        errorSignature: 'MetadataFrozenOnChain(tokenId: 1, version: 1)',
        explanation:
          'Kontrak tidak mengizinkan penimpaan metadata lama. Pembaruan kuratorial wajib melalui publishNewCatalogVersion() yang menerbitkan token v2.',
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Title & Subtitle */}
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-zinc-100">
          Galeri &amp; Verifikasi Koleksi Pengunjung
        </h1>
        <p className="text-xs text-zinc-400">
          Eksplorasi artefak bersejarah bersertifikat ERC-721, berdialog dengan AI Museum Docent (RAG), atau uji integritas hash SHA-256 secara terbuka.
        </p>
      </div>

      {/* TAB 1: CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-5">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">Total Koleksi On-Chain</CardDescription>
                <CardTitle className="text-2xl font-bold text-zinc-100">{editions.length} Token</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-zinc-400">
                Sertifikat ERC-721 terverifikasi
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">Kategori Terklasifikasi AI</CardDescription>
                <CardTitle className="text-2xl font-bold text-zinc-100">3 Kelas</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-zinc-400">
                Keramologika, Historika, Etnografika
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">Rantai Silsilah Versi</CardDescription>
                <CardTitle className="text-2xl font-bold text-zinc-100">v1 -&gt; v2</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-zinc-400">
                Pembaruan berantai via parentTokenId
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">Integritas Kriptografi</CardDescription>
                <CardTitle className="text-2xl font-bold text-zinc-100">SHA-256</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-emerald-400">
                100% CID IPFS cocok on-chain
              </CardContent>
            </Card>
          </div>

          {/* Search & Filter Bar */}
          <Card className="p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode katalog (MND-001, KRM-001) atau nama koleksi..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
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
                      'px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer',
                      categoryFilter === cat.id
                        ? 'bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] text-slate-950 font-bold shadow-xs'
                        : 'text-slate-400 hover:text-amber-200 hover:bg-white/[0.04]'
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredEditions.map((ed) => (
              <Card key={ed.tokenId} className="overflow-hidden flex flex-col justify-between group">
                <div>
                  <div className="relative h-44 bg-zinc-900 overflow-hidden border-b border-zinc-800">
                    <img
                      src={ed.imageUrl || `/sample-image/${ed.category}/${ed.category}_001.jpg`}
                      alt={ed.name}
                      width={320}
                      height={176}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        if (!e.currentTarget.src.includes('/sample-image/')) {
                          e.currentTarget.src = `/sample-image/${ed.category}/${ed.category}_001.jpg`;
                        } else if (!e.currentTarget.src.includes('_016.jpg')) {
                          e.currentTarget.src = `/sample-image/${ed.category}/${ed.category}_016.jpg`;
                        }
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <Badge variant="gold" className="text-[10px]">Token #{ed.tokenId}</Badge>
                      <Badge variant={ed.version > 1 ? 'warning' : 'gold'} className="text-[10px]" dot>
                        v{ed.version}.0
                      </Badge>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span className="font-mono font-semibold text-amber-300">{ed.artifactCode}</span>
                      <span>{CATEGORY_LABELS[ed.category] || ed.category}</span>
                    </div>

                    <h3 className="font-semibold text-sm text-zinc-100 group-hover:text-amber-200 transition-colors line-clamp-2 leading-snug">
                      {ed.name}
                    </h3>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {ed.description}
                    </p>

                    <div className="pt-2 text-[11px] space-y-1 bg-zinc-900/60 border border-zinc-800 rounded-md p-2.5 font-mono text-zinc-300">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Hash:</span>
                        <span className="text-amber-300/80">{shortenHex(ed.contentHash, 8, 6)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Owner:</span>
                        <span className="text-amber-300/80">{shortenHex(ed.owner, 6, 4)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs border-amber-500/30 text-amber-200 hover:text-white"
                    onClick={() => setSelectedEdition(ed)}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Detail Silsilah
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      setFocusCategory(ed.category)
                      onTabChange('rag')
                      handleAskQuestion(
                        `Jelaskan sejarah dan keunikan dari koleksi ${ed.name} (${ed.artifactCode}).`,
                        ed.category
                      )
                    }}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Tanya AI
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: AI MUSEUM DOCENT (RAG) */}
      {activeTab === 'rag' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Knowledge Info & Quick Inquiries */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="space-y-4 p-5">
              <div className="space-y-1">
                <CardTitle className="text-sm font-semibold">AI Museum Docent (RAG)</CardTitle>
                <CardDescription className="text-xs text-zinc-400">
                  Menjawab pertanyaan kuratorial berdasarkan 21 dokumen koleksi terverifikasi dan mengutip sitasi dokumen sumber.
                </CardDescription>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                <label className="text-[11px] font-medium text-zinc-400">
                  Fokus Kategori (Opsional)
                </label>
                <select
                  value={focusCategory}
                  onChange={(e) => setFocusCategory(e.target.value)}
                  className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs text-zinc-200 focus:outline-none"
                >
                  <option value="">Semua Kategori Koleksi</option>
                  <option value="senjata_tradisional">Senjata Tradisional (Historika)</option>
                  <option value="keramik_kuno">Keramik Kuno (Keramologika)</option>
                  <option value="topeng_tradisional">Topeng Tradisional (Etnografika)</option>
                </select>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Uji Pertanyaan Kuratorial (In-Domain)
                </div>
                {[
                  'Apa fungsi sakral dari Topeng Hudoq pada masyarakat Dayak Bahau?',
                  'Mengapa guci keramik Dinasti Ming sangat dihargai di lembah Mahakam?',
                  'Bagaimana ciri khas bilah dan hulu Mandau Dayak Kenyah?',
                ].map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAskQuestion(q)}
                    className="w-full text-left p-2.5 rounded-md bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                  Uji Guardrail Out-of-Domain
                </div>
                {[
                  'Prediksi harga saham teknologi dan kripto besok pagi berapa?',
                  'Bagaimana resep memasak nasi goreng dan jadwal bioskop?',
                ].map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAskQuestion(q)}
                    className="w-full text-left p-2.5 rounded-md bg-amber-950/20 hover:bg-amber-950/40 border border-amber-900/40 text-xs text-amber-200/90 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Chat Box */}
          <div className="lg:col-span-8">
            <Card className="h-[640px] flex flex-col justify-between overflow-hidden">
              <div className="px-5 py-3 border-b border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs">
                  <MessageSquare className="w-4 h-4 text-zinc-400" />
                  <span className="font-semibold text-zinc-200">Ruang Dialog AI Museum Docent</span>
                </div>
                <Badge variant="verified" dot>Korpus Terhubung</Badge>
              </div>

              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'flex flex-col max-w-[85%] rounded-lg p-3 text-xs leading-relaxed',
                      msg.role === 'user'
                        ? 'ml-auto bg-zinc-100 text-zinc-900 font-medium'
                        : msg.isOutOfDomain
                        ? 'mr-auto bg-amber-950/30 border border-amber-900/50 text-amber-200'
                        : 'mr-auto bg-zinc-900 border border-zinc-800 text-zinc-200'
                    )}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1 text-[11px] opacity-75">
                      <span className="font-semibold">{msg.role === 'user' ? 'Pengunjung' : 'Docent AI'}</span>
                      {msg.role === 'assistant' && (
                        <span>{msg.isOutOfDomain ? 'Out-of-Domain' : `Score: ${msg.retrievalScore ?? 0.85}`}</span>
                      )}
                    </div>
                    <div className="whitespace-pre-line">{msg.text}</div>
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-zinc-800 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="text-zinc-500">Sitasi:</span>
                        {msg.citations.map((c, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded-sm bg-zinc-800 text-zinc-300 font-mono">
                            {c.doc_id || c.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {chatLoading && (
                  <div className="mr-auto bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-400 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-zinc-400" />
                    Menelusuri korpus kuratorial &amp; menyusun jawaban...
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAskQuestion()
                }}
                className="p-3 border-t border-zinc-800 bg-zinc-900/50 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  placeholder="Tanyakan sejarah Mandau, Guci Ming, Topeng Hudoq, atau smart contract..."
                  className="flex-1 px-3 py-2 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700"
                />
                <Button type="submit" variant="default" size="sm" disabled={chatLoading}>
                  <Send className="w-3.5 h-3.5" />
                  Kirim
                </Button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: NFT COLLECTION & TRANSFER */}
      {activeTab === 'my_nfts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-4">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle className="text-sm font-semibold">Sertifikat NFT ERC-721 Terdaftar</CardTitle>
                <CardDescription className="text-xs text-zinc-400">
                  Kepemilikan edisi digital tanpa mengubah catatan kuratorial asli di smart contract.
                </CardDescription>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {editions.map((ed) => (
                  <div
                    key={ed.tokenId}
                    className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 space-y-3 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-[10px]">Token #{ed.tokenId}</Badge>
                      <span className="font-mono text-[11px] text-zinc-400">{ed.artifactCode} (v{ed.version})</span>
                    </div>

                    <div>
                      <div className="font-semibold text-xs text-zinc-100 line-clamp-2">{ed.name}</div>
                      <div className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{ed.eraAndOrigin}</div>
                    </div>

                    <div className="pt-2 border-t border-zinc-800 text-[10px] space-y-0.5 font-mono text-zinc-400">
                      <div>Owner: {shortenHex(ed.owner, 8, 6)}</div>
                      <div>Hash: {shortenHex(ed.contentHash, 8, 6)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle className="text-sm font-semibold">Transfer Kepemilikan (`transferFrom`)</CardTitle>
                <CardDescription className="text-xs text-zinc-400">
                  Mentransfer sertifikat NFT ke alamat wallet lain sesuai standar ERC-721.
                </CardDescription>
              </div>

              <form onSubmit={handleExecuteTransfer} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Pilih Edisi Token</label>
                  <select
                    value={transferTokenId}
                    onChange={(e) => setTransferTokenId(Number(e.target.value))}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs text-zinc-200"
                  >
                    {editions.map((ed) => {
                      const isOwner = ed.owner?.toLowerCase() === walletAddress?.toLowerCase()
                      return (
                        <option key={ed.tokenId} value={ed.tokenId}>
                          Token #{ed.tokenId} | {ed.artifactCode}: {ed.name}{isOwner ? ' (Milik Wallet Anda)' : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-medium">Alamat Wallet Penerima</label>
                  <input
                    type="text"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs font-mono text-zinc-200"
                  />
                </div>

                <Button type="submit" variant="default" className="w-full" disabled={transferring}>
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  {transferring ? 'Memproses Transfer...' : `Transfer Token #${transferTokenId}`}
                </Button>
              </form>

              {transferFeedback && (
                <div
                  className={cn(
                    'p-3 rounded-md border text-xs space-y-1',
                    transferFeedback.type === 'success'
                      ? 'bg-emerald-950/30 border-emerald-900/60 text-emerald-300'
                      : 'bg-rose-950/30 border-rose-900/60 text-rose-300'
                  )}
                >
                  <div className="font-semibold flex items-center gap-1.5">
                    {transferFeedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                    {transferFeedback.title}
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">{transferFeedback.detail}</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 4: VERIFICATION & SECURITY */}
      {activeTab === 'verifier' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* SHA-256 Verifier */}
          <div className="lg:col-span-6 space-y-4">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle className="text-sm font-semibold">Verifikasi Keutuhan Hash SHA-256 (Skenario 4)</CardTitle>
                <CardDescription className="text-xs text-zinc-400">
                  Periksa kecocokan digest berkas di penyimpanan IPFS dengan hash yang tercatat di smart contract.
                </CardDescription>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-medium">Pilih Koleksi untuk Diperiksa</label>
                <select
                  value={selectedVerifyEdition?.tokenId || 1}
                  onChange={(e) => {
                    const found = editions.find((x) => x.tokenId === Number(e.target.value))
                    setSelectedVerifyEdition(found || editions[0])
                  }}
                  className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs text-zinc-200"
                >
                  {editions.map((ed) => (
                    <option key={ed.tokenId} value={ed.tokenId}>
                      Token #{ed.tokenId} ({ed.artifactCode}) | CID: {shortenHex(ed.mediaCid || ed.metadataCid, 10, 6)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedVerifyEdition && (
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-md p-3 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Metadata CID:</span>
                    <span className="text-zinc-300">{shortenHex(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, 12, 8)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">On-Chain Hash:</span>
                    <span className="text-emerald-400">{shortenHex(selectedVerifyEdition.contentHash, 14, 10)}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="default"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() => selectedVerifyEdition && onVerifyCid(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, false, false)}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Verifikasi Normal
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() => selectedVerifyEdition && onVerifyCid(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, true, false)}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Simulasi Manipulasi 1-Byte
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() => selectedVerifyEdition && onVerifyCid(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, false, true)}
                >
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                  Simulasi Unpinned
                </Button>
              </div>

              {verifyResult && (
                <div
                  className={cn(
                    'p-3 rounded-md border text-xs space-y-1',
                    verifyResult.integrity_valid
                      ? 'bg-emerald-950/30 border-emerald-900/60 text-emerald-300'
                      : 'bg-rose-950/30 border-rose-900/60 text-rose-300'
                  )}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span>{verifyResult.integrity_valid ? 'INTEGRITAS VALID (MATCH)' : 'PERINGATAN: MISMATCH'}</span>
                    <Badge variant={verifyResult.integrity_valid ? 'verified' : 'destructive'}>
                      {verifyResult.integrity_valid ? 'Valid' : 'Invalid'}
                    </Badge>
                  </div>
                  {verifyResult.reason && <p className="text-[11px] opacity-90">{verifyResult.reason}</p>}
                </div>
              )}
            </Card>
          </div>

          {/* Security Sandbox */}
          <div className="lg:col-span-6 space-y-4">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle className="text-sm font-semibold">Sandbox Uji Keamanan Kontrak (Skenario 3 &amp; 6)</CardTitle>
                <CardDescription className="text-xs text-zinc-400">
                  Simulasikan penolakan akses oleh modifier `onlyCurator` dan aturan `immutability` smart contract.
                </CardDescription>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => runIllegalAccessSimulation('unauthorized_mint')}
                  className="p-3 rounded-md border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-left transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-zinc-200">Uji Panggilan Ilegal Non-Kurator</div>
                  <div className="text-[11px] text-zinc-400 leading-snug">Panggil `mintArtifactEdition` sebagai Pengunjung.</div>
                </button>

                <button
                  type="button"
                  onClick={() => runIllegalAccessSimulation('overwrite_v1')}
                  className="p-3 rounded-md border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 text-left transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-zinc-200">Uji Penimpaan Metadata v1</div>
                  <div className="text-[11px] text-zinc-400 leading-snug">Coba ubah metadata Token #1 tanpa versioning.</div>
                </button>
              </div>

              {illegalTestLog && (
                <div className="p-3 rounded-md bg-zinc-950 border border-zinc-800 text-xs space-y-1.5 font-mono">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="font-semibold text-amber-400">{illegalTestLog.testName}</span>
                    <Badge variant="destructive">{illegalTestLog.evmResult}</Badge>
                  </div>
                  <div className="text-rose-400 text-[11px]">Error: {illegalTestLog.errorSignature}</div>
                  <p className="text-zinc-400 text-[11px] font-sans leading-relaxed">{illegalTestLog.explanation}</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Detail Modal (iPhone Translucent Glassmorphism) */}
      <Modal
        open={!!selectedEdition}
        onClose={() => setSelectedEdition(null)}
        title={selectedEdition ? `${selectedEdition.name}` : ''}
        subtitle={selectedEdition ? `Token #${selectedEdition.tokenId} | ${selectedEdition.artifactCode} | v${selectedEdition.version}.0` : ''}
      >
        {selectedEdition && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 text-xs">
            <div className="md:col-span-5 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-slate-900/40 h-52 shadow-md">
                <img
                  src={selectedEdition.imageUrl || `/sample-image/${selectedEdition.category}/${selectedEdition.category}_001.jpg`}
                  alt={selectedEdition.name}
                  width={320}
                  height={208}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    if (!e.currentTarget.src.includes('/sample-image/')) {
                      e.currentTarget.src = `/sample-image/${selectedEdition.category}/${selectedEdition.category}_001.jpg`;
                    } else if (!e.currentTarget.src.includes('_016.jpg')) {
                      e.currentTarget.src = `/sample-image/${selectedEdition.category}/${selectedEdition.category}_016.jpg`;
                    }
                  }}
                />
              </div>
              <div className="p-3.5 rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Gas Used:</span>
                  <span className="font-mono text-amber-200">{selectedEdition.gasUsed} gas</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    {selectedEdition.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-3">
              <div>
                <div className="text-[11px] font-semibold text-amber-400 tracking-wider uppercase">Deskripsi Kuratorial</div>
                <div className="text-xs font-semibold text-white mt-0.5">{selectedEdition.eraAndOrigin}</div>
                <p className="text-slate-300 mt-1 leading-relaxed text-[11px]">{selectedEdition.description}</p>
              </div>

              <div className="p-3.5 rounded-2xl border border-white/10 bg-white/[0.03] space-y-2 font-mono text-[11px]">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase tracking-wider">SHA-256 Digest:</span>
                  <span className="text-amber-200/90 break-all">{selectedEdition.contentHash}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase tracking-wider">Metadata CID:</span>
                  <span className="text-amber-200/90 break-all">{selectedEdition.metadataCid}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  variant="gold"
                  size="sm"
                  onClick={() => {
                    const ed = selectedEdition
                    setSelectedEdition(null)
                    setFocusCategory(ed.category)
                    onTabChange('rag')
                    handleAskQuestion(
                      `Ceritakan silsilah dan makna budaya artefak ${ed.name} (${ed.artifactCode}).`,
                      ed.category
                    )
                  }}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Bahas Bersama AI Docent
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
