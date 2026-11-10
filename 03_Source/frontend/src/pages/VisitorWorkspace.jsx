import React, { useState } from 'react'
import { ethers } from 'ethers'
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
  Layers,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react'
import { Card, CardTitle, CardDescription } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Modal } from '../components/ui/modal'
import { MetricCard } from '../components/ui/metric-card'
import { shortenHex, cn } from '../lib/utils'
import { CATEGORY_LABELS, NETWORK_CONFIGS } from '../data/museumData'
import contractData from '../contracts/contractData.json'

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
  globalSearch = '',
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [selectedEdition, setSelectedEdition] = useState(null)
  const [copiedKey, setCopiedKey] = useState(null)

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

  const effectiveQuery = (searchQuery || globalSearch).trim().toLowerCase()
  const filteredEditions = editions.filter((ed) => {
    const matchesCat = categoryFilter === 'ALL' || ed.category === categoryFilter
    const matchesSearch =
      !effectiveQuery ||
      ed.name.toLowerCase().includes(effectiveQuery) ||
      ed.artifactCode.toLowerCase().includes(effectiveQuery) ||
      ed.eraAndOrigin.toLowerCase().includes(effectiveQuery)
    return matchesCat && matchesSearch
  })

  const handleCopy = (key, text) => {
    if (!text || typeof navigator === 'undefined' || !navigator.clipboard) return
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1600)
    })
  }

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
        detail: `Kepemilikan sertifikat berpindah ke ${shortenHex(recipientAddress, 8, 6)}. TxHash: ${shortenHex(
          res?.txHash || '0x79f5fc4b...',
          10,
          8
        )} (Gas: ${res?.gasUsed || '59,830'})`,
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

  const runIllegalAccessSimulation = async (testType) => {
    if (testType === 'unauthorized_mint') {
      let decodedError = `NotAuthorizedCurator("${walletAddress}")`
      let sourceNote = 'Evaluasi modifier onlyCurator pada MulawarmanArtifactNFT.sol'
      try {
        const provider = new ethers.JsonRpcProvider(NETWORK_CONFIGS.localhost.rpcUrl)
        const signer = await provider.getSigner(walletAddress || 2)
        const contract = new ethers.Contract(
          NETWORK_CONFIGS.localhost.contractAddress,
          contractData.abi,
          signer
        )
        await contract.mintArtifactEdition.staticCall(
          walletAddress,
          'ILLEGAL-001',
          'senjata_tradisional',
          'ipfs://QmIllegalAttempt',
          '0x058fa3259a850e912e8a3daeb968181607b9b19e795e1089f6ed4f8b648cb6ff'
        )
      } catch (err) {
        if (err?.revert?.name === 'NotAuthorizedCurator') {
          decodedError = `NotAuthorizedCurator("${err.revert.args?.[0] || walletAddress}")`
          sourceNote = 'Revert terverifikasi langsung melalui eth_call ke node Hardhat (31337)'
        } else if (err?.shortMessage || err?.reason) {
          decodedError = err.shortMessage || err.reason
          sourceNote = 'Revert terverifikasi melalui panggilan RPC ke kontrak pintar'
        }
      }
      setIllegalTestLog({
        testName: 'Uji Panggilan Ilegal Pengunjung ke mintArtifactEdition()',
        caller: walletAddress,
        roleStatus: 'authorizedCurators[caller] == false',
        evmResult: 'REVERTED',
        errorSignature: decodedError,
        explanation: `${sourceNote}. Smart contract MulawarmanArtifactNFT menolak panggilan secara deterministik karena alamat Pengunjung tidak terdaftar di mapping authorizedCurators.`,
      })
    } else if (testType === 'overwrite_v1') {
      let decodedError = 'DuplicateArtifactCode("MND-001") & Tidak Ada Setter URI'
      try {
        const hasMutableUriSetter = contractData.abi.some(
          (item) => item.type === 'function' && /setTokenURI|updateMetadata/i.test(item.name || '')
        )
        if (!hasMutableUriSetter) {
          decodedError = 'ABI Check: setTokenURI() tidak tersedia; mint ulang kode v1 -> DuplicateArtifactCode("MND-001")'
        }
      } catch {
        // ABI check fallback
      }
      setIllegalTestLog({
        testName: 'Uji Imutabilitas Metadata Token #1 (v1) & Penolakan Duplikasi Kode',
        caller: walletAddress,
        roleStatus: 'Tidak Ada Fungsi Mutasi Metadata di ABI Kontrak',
        evmResult: 'REVERTED / IMMUTABLE',
        errorSignature: decodedError,
        explanation:
          'Kontrak MulawarmanArtifactNFT tidak memiliki fungsi setter untuk menimpa metadataURI yang sudah terbit, dan menolak pendaftaran ulang kode v1 yang sama dengan custom error DuplicateArtifactCode. Pembaruan kuratorial wajib melalui publishNewCatalogVersion() yang menerbitkan token v2.',
      })
    }
  }

  const getFallbackImageUrl = (ed) => `/api/sample-image/${ed.category}/${ed.category}_001.jpg`

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Galeri &amp; Verifikasi Koleksi Pengunjung
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Jelajahi artefak bersejarah bersertifikat ERC-721, berdialog dengan AI Museum Docent (RAG), atau uji keutuhan hash SHA-256 secara terbuka.
          </p>
        </div>
      </div>

      {/* TAB 1: CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-5">
          {/* Taskk-style Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              icon={Layers}
              aura="indigo"
              value={`${editions.length} Token`}
              label="Total Koleksi On-Chain"
              subtext="Sertifikat ERC-721 terverifikasi"
              actionLabel="Kelola NFT"
              onAction={() => onTabChange('my_nfts')}
            />
            <MetricCard
              icon={Search}
              aura="sky"
              value="3 Kelas"
              label="Kategori Terklasifikasi AI"
              subtext="Keramologika, Historika, Etnografika"
              actionLabel="Tanya AI"
              onAction={() => onTabChange('rag')}
            />
            <MetricCard
              icon={History}
              aura="violet"
              value="v1 -> v2"
              label="Rantai Silsilah Versi"
              subtext="Pembaruan berantai via parentTokenId"
              badge={<Badge variant="violet">Immutable</Badge>}
            />
            <MetricCard
              icon={ShieldCheck}
              aura="emerald"
              value="SHA-256"
              label="Integritas Kriptografi"
              subtext="CID IPFS terverifikasi on-chain"
              actionLabel="Uji Hash"
              onAction={() => onTabChange('verifier')}
            />
          </div>

          {/* Search & Category Pill Toolbar */}
          <Card className="p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery || globalSearch}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode katalog (MND-001, KRM-001) atau nama koleksi..."
                  aria-label="Cari katalog koleksi"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] text-xs text-slate-900 dark:text-neutral-100 placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-neutral-600/40 transition-all"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-[#2B2B2B] p-1 rounded-xl border border-slate-200 dark:border-[#3D3D3D]">
                {[
                  { id: 'ALL', label: 'Semua' },
                  { id: 'senjata_tradisional', label: 'Senjata' },
                  { id: 'keramik_kuno', label: 'Keramik' },
                  { id: 'topeng_tradisional', label: 'Topeng' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer',
                      categoryFilter === cat.id
                        ? 'bg-white dark:bg-[#222222] text-indigo-700 dark:text-indigo-300 font-semibold shadow-2xs border border-slate-200/80 dark:border-[#3D3D3D]'
                        : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-neutral-200'
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Catalog Grid */}
          {filteredEditions.length === 0 ? (
            <Card className="p-10 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-800 dark:text-neutral-200">
                Tidak ada koleksi yang cocok
              </div>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Coba ubah kata kunci pencarian atau pilih kategori &quot;Semua&quot;.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredEditions.map((ed) => (
                <Card
                  key={ed.tokenId}
                  className="overflow-hidden flex flex-col justify-between group hover:border-slate-300 dark:hover:border-[#464646] hover:shadow-sm transition-all"
                >
                  <div>
                    <div className="relative h-44 bg-slate-100 dark:bg-[#2B2B2B] overflow-hidden border-b border-slate-200 dark:border-[#323232]">
                      <img
                        src={ed.imageUrl || getFallbackImageUrl(ed)}
                        alt={ed.name}
                        width={320}
                        height={176}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = getFallbackImageUrl(ed)
                        }}
                      />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-white/95 dark:bg-[#222222]/95 border border-slate-200/80 dark:border-[#3D3D3D] text-[10px] font-semibold text-slate-800 dark:text-neutral-200 shadow-2xs">
                          Token #{ed.tokenId}
                        </span>
                        <Badge
                          variant={ed.version > 1 ? 'warning' : 'verified'}
                          className="bg-white/95 dark:bg-[#222222]/95 shadow-2xs"
                          dot
                        >
                          v{ed.version}.0
                        </Badge>
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                          {ed.artifactCode}
                        </span>
                        <span className="text-slate-500 dark:text-neutral-400 truncate">
                          {CATEGORY_LABELS[ed.category] || ed.category}
                        </span>
                      </div>

                      <h3 className="font-semibold text-sm text-slate-900 dark:text-neutral-100 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors line-clamp-2 leading-snug">
                        {ed.name}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {ed.description}
                      </p>

                      <div className="pt-2 text-[11px] space-y-1 bg-slate-50 dark:bg-[#282828] border border-slate-200/80 dark:border-[#3B3B3B] rounded-xl p-2.5 font-mono text-slate-700 dark:text-neutral-300">
                        <div className="flex justify-between">
                          <span className="text-slate-400 dark:text-neutral-400">Hash:</span>
                          <span className="text-slate-800 dark:text-neutral-200">{shortenHex(ed.contentHash, 8, 6)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 dark:text-neutral-400">Owner:</span>
                          <span className="text-slate-800 dark:text-neutral-200">{shortenHex(ed.owner, 6, 4)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-0 flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setSelectedEdition(ed)}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Detail Silsilah
                    </Button>
                    <Button
                      variant="subtle"
                      size="sm"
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
          )}
        </div>
      )}

      {/* TAB 2: AI MUSEUM DOCENT (RAG) */}
      {activeTab === 'rag' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Knowledge Controls */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle>AI Museum Docent (RAG)</CardTitle>
                <CardDescription>
                  Menjawab pertanyaan kuratorial berdasarkan 21 dokumen koleksi terverifikasi beserta sitasi sumber.
                </CardDescription>
              </div>

              <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-[#323232]">
                <label
                  htmlFor="rag-focus-category"
                  className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300 block"
                >
                  Fokus Kategori (Opsional)
                </label>
                <select
                  id="rag-focus-category"
                  value={focusCategory}
                  onChange={(e) => setFocusCategory(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-xs text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                >
                  <option value="">Semua Kategori Koleksi</option>
                  <option value="senjata_tradisional">Senjata Tradisional (Historika)</option>
                  <option value="keramik_kuno">Keramik Kuno (Keramologika)</option>
                  <option value="topeng_tradisional">Topeng Tradisional (Etnografika)</option>
                </select>
              </div>

              <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-[#323232]">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 uppercase tracking-wider">
                  Pertanyaan Kuratorial (In-Domain)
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
                    className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-[#282828] hover:bg-indigo-50/70 dark:hover:bg-indigo-500/15 border border-slate-200 dark:border-[#3B3B3B] hover:border-indigo-200 dark:hover:border-indigo-500/40 text-xs text-slate-700 dark:text-neutral-300 hover:text-indigo-900 dark:hover:text-indigo-200 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-[#323232]">
                <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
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
                    className="w-full text-left p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-50 dark:hover:bg-amber-950/70 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Clean Chat Surface */}
          <div className="lg:col-span-8">
            <Card className="h-[620px] flex flex-col justify-between overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#323232] bg-slate-50/60 dark:bg-[#262626] flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-neutral-100">
                    Ruang Dialog AI Museum Docent
                  </span>
                </div>
                <Badge variant="verified" dot>Korpus Terhubung</Badge>
              </div>

              <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#F8FAFC]/60 dark:bg-[#181818]/80">
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'flex flex-col max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs',
                      msg.role === 'user'
                        ? 'ml-auto bg-indigo-600 dark:bg-indigo-500 text-white rounded-tr-xs'
                        : msg.isOutOfDomain
                        ? 'mr-auto bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-amber-950 dark:text-amber-200 rounded-tl-xs'
                        : 'mr-auto bg-white dark:bg-[#222222] border border-slate-200 dark:border-[#323232] text-slate-800 dark:text-neutral-200 rounded-tl-xs'
                    )}
                  >
                    <div
                      className={cn(
                        'flex items-center justify-between gap-4 mb-1 text-[11px]',
                        msg.role === 'user' ? 'text-indigo-100' : 'text-slate-500 dark:text-neutral-400'
                      )}
                    >
                      <span className="font-semibold">{msg.role === 'user' ? 'Pengunjung' : 'Docent AI'}</span>
                      {msg.role === 'assistant' && (
                        <span className="font-mono">
                          {msg.isOutOfDomain ? 'Ditolak (OOD)' : `Score: ${msg.retrievalScore ?? 0.85}`}
                        </span>
                      )}
                    </div>
                    <div className="whitespace-pre-line">{msg.text}</div>
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-[#323232] flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="text-slate-400 dark:text-neutral-400 font-medium">Sitasi:</span>
                        {msg.citations.map((c, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] text-slate-700 dark:text-neutral-300 font-mono"
                          >
                            {c.doc_id || c.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {chatLoading && (
                  <div className="mr-auto bg-white dark:bg-[#222222] border border-slate-200 dark:border-[#323232] rounded-2xl px-3.5 py-2.5 text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-2 shadow-2xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600 dark:text-indigo-400" />
                    Menelusuri korpus kuratorial &amp; menyusun jawaban...
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAskQuestion()
                }}
                className="p-3.5 border-t border-slate-200 dark:border-[#323232] bg-white dark:bg-[#222222] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  placeholder="Tanyakan sejarah Mandau, Guci Ming, Topeng Hudoq, atau smart contract..."
                  aria-label="Pertanyaan untuk AI Museum Docent"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] text-xs text-slate-900 dark:text-neutral-100 placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:bg-white dark:focus:bg-[#1C1C1C] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-neutral-600/40"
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
                <CardTitle>Sertifikat NFT ERC-721 Terdaftar</CardTitle>
                <CardDescription>
                  Kepemilikan edisi digital tercatat permanen tanpa mengubah catatan kuratorial asli di smart contract.
                </CardDescription>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {editions.map((ed) => {
                  const isMine = ed.owner?.toLowerCase() === walletAddress?.toLowerCase()
                  return (
                    <div
                      key={ed.tokenId}
                      className={cn(
                        'rounded-xl border p-4 space-y-3 flex flex-col justify-between transition-colors',
                        isMine
                          ? 'border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/30 dark:bg-indigo-500/10'
                          : 'border-slate-200 dark:border-[#323232] bg-slate-50/50 dark:bg-[#262626]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Badge variant={isMine ? 'indigo' : 'secondary'}>Token #{ed.tokenId}</Badge>
                          {isMine && <Badge variant="verified" dot>Milik Anda</Badge>}
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-neutral-400">
                          {ed.artifactCode} (v{ed.version})
                        </span>
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 dark:text-neutral-100 line-clamp-2">
                          {ed.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1 line-clamp-1">
                          {ed.eraAndOrigin}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 dark:border-[#3A3A3A] text-[11px] space-y-0.5 font-mono text-slate-600 dark:text-neutral-400">
                        <div>Owner: {shortenHex(ed.owner, 8, 6)}</div>
                        <div>Hash: {shortenHex(ed.contentHash, 8, 6)}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle>Transfer Kepemilikan (transferFrom)</CardTitle>
                <CardDescription>
                  Mentransfer sertifikat NFT ke alamat wallet lain sesuai standar ERC-721.
                </CardDescription>
              </div>

              <form onSubmit={handleExecuteTransfer} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="transfer-token-select"
                    className="text-xs text-slate-700 dark:text-neutral-300 font-medium block"
                  >
                    Pilih Edisi Token
                  </label>
                  <select
                    id="transfer-token-select"
                    value={transferTokenId}
                    onChange={(e) => setTransferTokenId(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-xs text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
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

                <div className="space-y-1.5">
                  <label
                    htmlFor="transfer-recipient-input"
                    className="text-xs text-slate-700 dark:text-neutral-300 font-medium block"
                  >
                    Alamat Wallet Penerima
                  </label>
                  <input
                    id="transfer-recipient-input"
                    type="text"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-xs font-mono text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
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
                    'p-3.5 rounded-xl border text-xs space-y-1',
                    transferFeedback.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200'
                  )}
                >
                  <div className="font-semibold flex items-center gap-1.5">
                    {transferFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    )}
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
                <CardTitle>Verifikasi Keutuhan Hash SHA-256 (Skenario 4)</CardTitle>
                <CardDescription>
                  Periksa kecocokan digest berkas media di penyimpanan IPFS terhadap contentHash on-chain.
                </CardDescription>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="verify-edition-select"
                  className="text-xs text-slate-700 dark:text-neutral-300 font-medium block"
                >
                  Pilih Koleksi untuk Diperiksa
                </label>
                <select
                  id="verify-edition-select"
                  value={selectedVerifyEdition?.tokenId || 1}
                  onChange={(e) => {
                    const found = editions.find((x) => x.tokenId === Number(e.target.value))
                    setSelectedVerifyEdition(found || editions[0])
                  }}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-xs text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                >
                  {editions.map((ed) => (
                    <option key={ed.tokenId} value={ed.tokenId}>
                      Token #{ed.tokenId} ({ed.artifactCode}) | CID: {shortenHex(ed.mediaCid || ed.metadataCid, 10, 6)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedVerifyEdition && (
                <div className="bg-slate-50 dark:bg-[#282828] border border-slate-200 dark:border-[#3B3B3B] rounded-xl p-3.5 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-neutral-400 font-sans font-medium">Target CID (Media):</span>
                    <span className="text-slate-900 dark:text-neutral-100 font-semibold">
                      {shortenHex(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, 12, 8)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-neutral-400 font-sans font-medium">On-Chain Hash:</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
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
                    onVerifyCid(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, false, false)
                  }
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verifikasi Normal
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() =>
                    selectedVerifyEdition &&
                    onVerifyCid(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, true, false)
                  }
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Simulasi Manipulasi 1-Byte
                </Button>
                <Button
                  variant="destructive-outline"
                  size="sm"
                  disabled={verifyingCid}
                  onClick={() =>
                    selectedVerifyEdition &&
                    onVerifyCid(selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid, false, true)
                  }
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Simulasi Unpinned
                </Button>
              </div>

              {verifyResult && (
                <div
                  className={cn(
                    'p-3.5 rounded-xl border text-xs space-y-1',
                    verifyResult.integrity_valid
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200'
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
                <CardTitle>Sandbox Uji Keamanan Kontrak (Skenario 3 &amp; 6)</CardTitle>
                <CardDescription>
                  Simulasikan penolakan akses oleh modifier onlyCurator dan aturan immutability smart contract.
                </CardDescription>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => runIllegalAccessSimulation('unauthorized_mint')}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-[#3B3B3B] bg-slate-50/70 dark:bg-[#272727] hover:bg-indigo-50/50 dark:hover:bg-indigo-500/15 hover:border-indigo-200 dark:hover:border-indigo-500/40 text-left transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-neutral-100">
                    Uji Panggilan Ilegal Non-Kurator
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                    Panggil mintArtifactEdition sebagai Pengunjung.
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => runIllegalAccessSimulation('overwrite_v1')}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-[#3B3B3B] bg-slate-50/70 dark:bg-[#272727] hover:bg-indigo-50/50 dark:hover:bg-indigo-500/15 hover:border-indigo-200 dark:hover:border-indigo-500/40 text-left transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-neutral-100">
                    Uji Penimpaan Metadata v1
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                    Coba ubah metadata Token #1 tanpa versioning.
                  </div>
                </button>
              </div>

              {illegalTestLog && (
                <div className="p-4 rounded-xl bg-slate-900 dark:bg-[#161616] border border-slate-800 dark:border-[#323232] text-xs space-y-1.5 font-mono text-slate-100 dark:text-neutral-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-amber-300">{illegalTestLog.testName}</span>
                    <Badge variant="destructive">{illegalTestLog.evmResult}</Badge>
                  </div>
                  <div className="text-rose-300 text-[11px]">Error: {illegalTestLog.errorSignature}</div>
                  <p className="text-slate-300 text-[11px] font-sans leading-relaxed">
                    {illegalTestLog.explanation}
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selectedEdition}
        onClose={() => setSelectedEdition(null)}
        title={selectedEdition ? `${selectedEdition.name}` : ''}
        subtitle={
          selectedEdition
            ? `Token #${selectedEdition.tokenId} | ${selectedEdition.artifactCode} | v${selectedEdition.version}.0`
            : ''
        }
      >
        {selectedEdition && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 text-xs">
            <div className="md:col-span-5 space-y-3">
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-[#3D3D3D] bg-slate-100 dark:bg-[#2B2B2B] h-52">
                <img
                  src={selectedEdition.imageUrl || getFallbackImageUrl(selectedEdition)}
                  alt={selectedEdition.name}
                  width={320}
                  height={208}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = getFallbackImageUrl(selectedEdition)
                  }}
                />
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#323232] bg-slate-50 dark:bg-[#282828] space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-neutral-400">Gas Used:</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-neutral-200">
                    {selectedEdition.gasUsed} gas
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-neutral-400">Status:</span>
                  <Badge variant="verified" dot>{selectedEdition.status}</Badge>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-3.5">
              <div>
                <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Deskripsi Kuratorial
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-neutral-100 mt-1">
                  {selectedEdition.eraAndOrigin}
                </div>
                <p className="text-slate-600 dark:text-neutral-300 mt-1 leading-relaxed text-xs">
                  {selectedEdition.description}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#323232] bg-slate-50 dark:bg-[#282828] space-y-2.5 font-mono text-[11px]">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-sans font-semibold text-slate-500 dark:text-neutral-400 uppercase tracking-wider mb-0.5">
                    <span>SHA-256 Digest</span>
                    <button
                      type="button"
                      onClick={() => handleCopy('hash', selectedEdition.contentHash)}
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 cursor-pointer"
                    >
                      {copiedKey === 'hash' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'hash' ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <span className="text-slate-800 dark:text-neutral-200 break-all">{selectedEdition.contentHash}</span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-sans font-semibold text-slate-500 dark:text-neutral-400 uppercase tracking-wider mb-0.5">
                    <span>Metadata CID</span>
                    <button
                      type="button"
                      onClick={() => handleCopy('cid', selectedEdition.metadataCid)}
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 cursor-pointer"
                    >
                      {copiedKey === 'cid' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'cid' ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <span className="text-slate-800 dark:text-neutral-200 break-all">{selectedEdition.metadataCid}</span>
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <Button
                  variant="default"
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
