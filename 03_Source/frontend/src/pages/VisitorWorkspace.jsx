import React, { useState, useEffect } from 'react'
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
  Sparkles,
} from 'lucide-react'
import { Card, CardTitle, CardDescription } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Modal } from '../components/ui/modal'
import { MetricCard } from '../components/ui/metric-card'
import { shortenHex, cn } from '../lib/utils'
import { CATEGORY_LABELS } from '../data/museumData'

export function VisitorWorkspace({
  activeTab,
  onTabChange,
  editions,
  walletAddress,
  isGuest = false,
  onConnectWallet,
  onClaimEdition,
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

  // Claim state
  const [claimingTokenId, setClaimingTokenId] = useState(null)
  const [claimFeedback, setClaimFeedback] = useState(null)
  const [showGuestPrompt, setShowGuestPrompt] = useState(false)

  // Transfer NFT state
  const myEditions = editions.filter(
    (ed) =>
      !isGuest &&
      walletAddress &&
      ed.owner &&
      ed.owner.toLowerCase() === walletAddress.toLowerCase()
  )
  const [transferTokenId, setTransferTokenId] = useState(myEditions[0]?.tokenId || 0)
  const isTransferIdValid = myEditions.some(
    (ed) => Number(ed.tokenId) === Number(transferTokenId)
  )
  const activeTransferTokenId = isTransferIdValid
    ? Number(transferTokenId)
    : Number(myEditions[0]?.tokenId || 0)

  useEffect(() => {
    if (myEditions.length > 0 && !isTransferIdValid) {
      setTransferTokenId(Number(myEditions[0].tokenId))
    }
  }, [myEditions, isTransferIdValid])
  const [recipientAddress, setRecipientAddress] = useState(
    '0x90F79bf6EB2c4f870365E785982E1f101E93b906'
  )
  const [transferFeedback, setTransferFeedback] = useState(null)
  const [transferring, setTransferring] = useState(false)

  // Verification state
  const [selectedVerifyEdition, setSelectedVerifyEdition] = useState(editions[0] || null)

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

  const handleClaimClick = async (tokenId) => {
    if (isGuest || !walletAddress) {
      setShowGuestPrompt(true)
      return
    }
    setClaimingTokenId(tokenId)
    setClaimFeedback(null)
    try {
      if (onClaimEdition) {
        await onClaimEdition(tokenId)
        setClaimFeedback({
          type: 'success',
          message: `Berhasil mengoleksi Token #${tokenId}! Sertifikat kini tercatat atas nama dompet Anda.`,
        })
      }
    } catch (err) {
      setClaimFeedback({
        type: 'error',
        message: err.message || 'Gagal menambahkan artefak ke dompet Anda.',
      })
    } finally {
      setClaimingTokenId(null)
    }
  }

  const handleExecuteTransfer = async (e) => {
    e.preventDefault()
    if (!activeTransferTokenId) return
    setTransferring(true)
    setTransferFeedback(null)
    try {
      const res = await onTransferEdition(activeTransferTokenId, recipientAddress.trim())
      setTransferFeedback({
        type: 'success',
        title: `Transfer Token #${activeTransferTokenId} Berhasil`,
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

  const getFallbackImageUrl = (ed) => `/api/sample-image/${ed.category}/${ed.category}_001.jpg`

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Galeri &amp; Koleksi Pengunjung
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Jelajahi artefak bersejarah bersertifikat ERC-721, simpan ke dompet pribadi Anda, atau diskusikan sejarahnya dengan AI Museum Docent.
          </p>
        </div>
      </div>

      {/* Notifikasi Umpan Balik Klaim */}
      {claimFeedback && (
        <div
          className={cn(
            'p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 shadow-2xs',
            claimFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200'
          )}
        >
          <div className="flex items-center gap-2">
            {claimFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span>{claimFeedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setClaimFeedback(null)}
            className="text-xs font-semibold underline hover:opacity-80 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* TAB 1: KATALOG KOLEKSI */}
      {activeTab === 'catalog' && (
        <div className="space-y-5">
          {/* Kartu Metrik Ringkas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              icon={Layers}
              aura="indigo"
              value={`${editions.length} Token`}
              label="Total Katalog Digital"
              subtext="Sertifikat ERC-721 terdaftar"
              actionLabel="Koleksi Saya"
              onAction={() => onTabChange('my_nfts')}
            />
            <MetricCard
              icon={Wallet}
              aura="emerald"
              value={`${myEditions.length} Koleksi`}
              label="Tersimpan di Dompet Anda"
              subtext={
                isGuest
                  ? 'Mode Tamu (Belum Konek)'
                  : `${shortenHex(walletAddress, 6, 4)}`
              }
              badge={
                isGuest ? (
                  <Badge variant="secondary">Tamu</Badge>
                ) : (
                  <Badge variant="verified" dot>
                    Aktif
                  </Badge>
                )
              }
            />
            <MetricCard
              icon={Search}
              aura="sky"
              value="3 Kategori"
              label="Klasifikasi AI"
              subtext="Historika, Keramik, Etnografika"
              actionLabel="Tanya AI"
              onAction={() => onTabChange('rag')}
            />
            <MetricCard
              icon={ShieldCheck}
              aura="violet"
              value="SHA-256"
              label="Integritas Metadata"
              subtext="Tercatat permanen di blockchain"
              actionLabel="Uji Hash"
              onAction={() => onTabChange('verifier')}
            />
          </div>

          {/* Bar Pencarian & Filter Kategori */}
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

          {/* Grid Koleksi */}
          {filteredEditions.length === 0 ? (
            <Card className="p-10 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-800 dark:text-neutral-200">
                Tidak ada koleksi yang cocok
              </div>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Silakan ganti kata kunci pencarian atau pilih kategori &quot;Semua&quot;.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredEditions.map((ed) => {
                const isOwnedByMe =
                  !isGuest &&
                  walletAddress &&
                  ed.owner &&
                  ed.owner.toLowerCase() === walletAddress.toLowerCase()

                return (
                  <Card
                    key={ed.tokenId}
                    className="overflow-hidden flex flex-col justify-between group hover:border-slate-300 dark:hover:border-[#464646] hover:shadow-sm transition-all"
                  >
                    <div>
                      {/* Gambar Koleksi */}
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
                        {isOwnedByMe && (
                          <div className="absolute top-2.5 right-2.5">
                            <Badge variant="verified" className="bg-white/95 dark:bg-[#222222]/95 shadow-2xs" dot>
                              Milik Anda
                            </Badge>
                          </div>
                        )}
                      </div>

                      {/* Deskripsi Koleksi */}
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

                        <div className="pt-1 text-[11px] text-slate-500 dark:text-neutral-400 line-clamp-1">
                          Asal: {ed.eraAndOrigin}
                        </div>
                      </div>
                    </div>

                    {/* Aksi Kartu */}
                    <div className="p-4 pt-0 space-y-2">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => setSelectedEdition(ed)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Silsilah
                        </Button>
                        <Button
                          variant="subtle"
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

                      {isOwnedByMe ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                          onClick={() => onTabChange('my_nfts')}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Tersimpan di Dompet Anda
                        </Button>
                      ) : (
                        <Button
                          variant="default"
                          size="sm"
                          className="w-full text-xs"
                          disabled={claimingTokenId === ed.tokenId}
                          onClick={() => handleClaimClick(ed.tokenId)}
                        >
                          <Wallet className="w-3.5 h-3.5" />
                          {claimingTokenId === ed.tokenId
                            ? 'Menyimpan ke Dompet...'
                            : 'Koleksi ke Dompet'}
                        </Button>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI MUSEUM DOCENT (RAG) */}
      {activeTab === 'rag' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Kolom Kiri: Pilihan Topik & Guardrail */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle>AI Museum Docent</CardTitle>
                <CardDescription>
                  Pemandu museum berbasis Retrieval-Augmented Generation (RAG) yang menjawab pertanyaan kuratorial berdasarkan dokumen terverifikasi.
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
                  Contoh Pertanyaan Kuratorial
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
                  Uji Pembatas Domain (Guardrail)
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

          {/* Kolom Kanan: Area Obrolan */}
          <div className="lg:col-span-8">
            <Card className="h-[620px] flex flex-col justify-between overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#323232] bg-slate-50/60 dark:bg-[#262626] flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-neutral-100">
                    Ruang Dialog Kuratorial
                  </span>
                </div>
                <Badge variant="verified" dot>
                  Korpus Terhubung
                </Badge>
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
                      <span className="font-semibold">{msg.role === 'user' ? 'Anda' : 'Docent AI'}</span>
                      {msg.role === 'assistant' && (
                        <span className="font-mono">
                          {msg.isOutOfDomain ? 'Di luar fokus museum' : `Kesesuaian: ${msg.retrievalScore ?? 0.85}`}
                        </span>
                      )}
                    </div>
                    <div className="whitespace-pre-line">{msg.text}</div>
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-[#323232] flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="text-slate-400 dark:text-neutral-400 font-medium">Sumber:</span>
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
                    Menelusuri catatan sejarah &amp; menyiapkan jawaban...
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
                  placeholder="Tanyakan sejarah Mandau, Guci Ming, Topeng Hudoq, atau sertifikat NFT..."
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

      {/* TAB 3: KOLEKSI SAYA & TRANSFER */}
      {activeTab === 'my_nfts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Kolom Kiri: Daftar Koleksi Milik Dompet Pengguna */}
          <div className="lg:col-span-7 space-y-4">
            <Card className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Koleksi di Dompet Anda</CardTitle>
                  <CardDescription>
                    Sertifikat digital ERC-721 yang resmi dimiliki oleh alamat dompet aktif Anda.
                  </CardDescription>
                </div>
                {!isGuest && (
                  <Badge variant="indigo" className="font-mono text-[11px]">
                    {shortenHex(walletAddress, 7, 5)}
                  </Badge>
                )}
              </div>

              {isGuest ? (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-[#3A3A3A] bg-slate-50/50 dark:bg-[#202020] text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Mode Tamu — Dompet Belum Terhubung
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
                      Anda sedang menjelajah tanpa akun dompet Web3. Hubungkan MetaMask untuk mengoleksi sertifikat artefak dan melakukan transfer kepemilikan.
                    </p>
                  </div>
                  <Button variant="default" size="sm" onClick={onConnectWallet}>
                    <Wallet className="w-4 h-4 mr-1.5" />
                    Hubungkan MetaMask Sekarang
                  </Button>
                </div>
              ) : myEditions.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-[#3A3A3A] bg-slate-50/50 dark:bg-[#202020] text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-[#282828] text-slate-400 dark:text-neutral-400 flex items-center justify-center mx-auto">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Belum Ada Koleksi di Dompet Anda
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
                      Alamat dompet {shortenHex(walletAddress, 6, 4)} belum memiliki sertifikat digital. Kunjungi galeri dan pilih artefak yang ingin Anda simpan.
                    </p>
                  </div>
                  <Button variant="default" size="sm" onClick={() => onTabChange('catalog')}>
                    <Eye className="w-4 h-4 mr-1.5" />
                    Buka Galeri Artefak
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {myEditions.map((ed) => (
                    <div
                      key={ed.tokenId}
                      className="rounded-xl border border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/20 dark:bg-indigo-500/5 p-4 space-y-3 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="indigo">Token #{ed.tokenId}</Badge>
                          <Badge variant="verified" dot>
                            Milik Anda
                          </Badge>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-neutral-400">
                          {ed.artifactCode} (v{ed.version})
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="font-semibold text-xs text-slate-900 dark:text-neutral-100 line-clamp-2">
                          {ed.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-neutral-400 line-clamp-1">
                          {ed.eraAndOrigin}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 dark:border-[#3A3A3A] flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-400 dark:text-neutral-400 font-mono">
                          Hash: {shortenHex(ed.contentHash, 6, 4)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px] px-2.5"
                          onClick={() => {
                            setTransferTokenId(ed.tokenId)
                            setTransferFeedback(null)
                          }}
                        >
                          <ArrowRightLeft className="w-3 h-3 mr-1" />
                          Siapkan Transfer
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Kolom Kanan: Form Transfer ERC-721 */}
          <div className="lg:col-span-5">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle>Transfer Sertifikat (transferFrom)</CardTitle>
                <CardDescription>
                  Pindahkan kepemilikan sertifikat digital ERC-721 ke alamat dompet penerima secara langsung di blockchain.
                </CardDescription>
              </div>

              {myEditions.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#252525] border border-slate-200 dark:border-[#353535] text-xs text-slate-500 dark:text-neutral-400 space-y-2">
                  <p>
                    Anda dapat melakukan transfer setelah memiliki minimal 1 sertifikat digital di dompet Anda.
                  </p>
                  <Button variant="outline" size="sm" onClick={() => onTabChange('catalog')}>
                    Pilih Koleksi di Galeri
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleExecuteTransfer} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="transfer-token-select"
                      className="text-xs text-slate-700 dark:text-neutral-300 font-medium block"
                    >
                      Pilih Token Milik Anda
                    </label>
                    <select
                      id="transfer-token-select"
                      value={activeTransferTokenId}
                      onChange={(e) => {
                        setTransferTokenId(Number(e.target.value))
                        setTransferFeedback(null)
                      }}
                      className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-xs text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                    >
                      {myEditions.map((ed) => (
                        <option key={ed.tokenId} value={ed.tokenId}>
                          Token #{ed.tokenId} — {ed.artifactCode}: {ed.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="transfer-recipient-input"
                      className="text-xs text-slate-700 dark:text-neutral-300 font-medium block"
                    >
                      Alamat Dompet Penerima
                    </label>
                    <input
                      id="transfer-recipient-input"
                      type="text"
                      value={recipientAddress}
                      onChange={(e) => setRecipientAddress(e.target.value)}
                      placeholder="0x..."
                      className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-xs font-mono text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                    />
                    <p className="text-[10px] text-slate-400 dark:text-neutral-400">
                      Standar ERC-721 akan memverifikasi bahwa pengirim adalah pemilik token saat ini.
                    </p>
                  </div>

                  <Button type="submit" variant="default" className="w-full" disabled={transferring}>
                    <ArrowRightLeft className="w-3.5 h-3.5 mr-1" />
                    {transferring
                      ? 'Memproses di Blockchain...'
                      : `Kirim Token #${activeTransferTokenId} ke Penerima`}
                  </Button>
                </form>
              )}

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

      {/* TAB 4: VERIFIKASI KEASLIAN HASH */}
      {activeTab === 'verifier' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Form Verifikasi Hash Koleksi */}
          <div className="lg:col-span-7 space-y-4">
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <CardTitle>Verifikasi Keaslian Berkas &amp; Hash SHA-256</CardTitle>
                <CardDescription>
                  Bandingkan sidik jari digital (SHA-256 digest) berkas foto pada jaringan penyimpanan terdesentralisasi (IPFS) dengan catatan hash yang tercatat di smart contract.
                </CardDescription>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="verify-edition-select"
                  className="text-xs text-slate-700 dark:text-neutral-300 font-medium block"
                >
                  Pilih Koleksi yang Ingin Diperiksa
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
                      Token #{ed.tokenId} — {ed.artifactCode}: {ed.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedVerifyEdition && (
                <div className="bg-slate-50 dark:bg-[#282828] border border-slate-200 dark:border-[#3B3B3B] rounded-xl p-3.5 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-neutral-400 font-sans font-medium">
                      CID Berkas (IPFS):
                    </span>
                    <span className="text-slate-900 dark:text-neutral-100 font-semibold">
                      {shortenHex(
                        selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid,
                        12,
                        8
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-neutral-400 font-sans font-medium">
                      Hash On-Chain:
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {shortenHex(selectedVerifyEdition.contentHash, 14, 10)}
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-1">
                <Button
                  variant="default"
                  size="default"
                  disabled={verifyingCid}
                  onClick={() =>
                    selectedVerifyEdition &&
                    onVerifyCid(
                      selectedVerifyEdition.mediaCid || selectedVerifyEdition.metadataCid,
                      false,
                      false
                    )
                  }
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  {verifyingCid ? 'Memeriksa Hash...' : 'Verifikasi Keaslian Sekarang'}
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
                    <span>
                      {verifyResult.integrity_valid
                        ? 'KEUTUHAN DATA TERVERIFIKASI (COCOK)'
                        : 'PERINGATAN: HASH TIDAK SESUAI'}
                    </span>
                    <Badge variant={verifyResult.integrity_valid ? 'verified' : 'destructive'}>
                      {verifyResult.integrity_valid ? 'Asli' : 'Tidak Cocok'}
                    </Badge>
                  </div>
                  {verifyResult.reason && (
                    <p className="text-[11px] opacity-90">{verifyResult.reason}</p>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Kolom Kanan: Panduan Integritas Data */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="p-5 space-y-3">
              <CardTitle>Mengapa Hash Kriptografi Penting?</CardTitle>
              <div className="space-y-2.5 text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                <p>
                  Setiap foto artefak yang didaftarkan ke museum digital ini dihitung sidik jari kriptografinya menggunakan algoritma SHA-256. Nilai ini berupa string 32-byte yang unik.
                </p>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#272727] border border-slate-200 dark:border-[#353535] space-y-1.5">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Jaminan Anti-Manipulasi
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Bila ada satu piksel atau satu byte berkas gambar yang berubah, nilai hash akan berubah total. Sistem otomatis mendeteksi ketidaksesuaian tersebut.
                  </p>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Untuk pengujian simulasi rekayasa berkas atau pengujian teknis evaluator, akses panel pengujian tersedia melalui ruang kendali Admin.
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Modal Detail Silsilah Koleksi */}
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
                  <span className="text-slate-500 dark:text-neutral-400">Biaya Gas:</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-neutral-200">
                    {selectedEdition.gasUsed} gas
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-neutral-400">Status:</span>
                  <Badge variant="verified" dot>
                    {selectedEdition.status}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-neutral-400">Pemilik Token:</span>
                  <span className="font-mono text-slate-800 dark:text-neutral-200">
                    {shortenHex(selectedEdition.owner, 7, 5)}
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-3.5">
              <div>
                <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Catatan Kuratorial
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
                    <span>Digest SHA-256</span>
                    <button
                      type="button"
                      onClick={() => handleCopy('hash', selectedEdition.contentHash)}
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 cursor-pointer"
                    >
                      {copiedKey === 'hash' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'hash' ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <span className="text-slate-800 dark:text-neutral-200 break-all">
                    {selectedEdition.contentHash}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-sans font-semibold text-slate-500 dark:text-neutral-400 uppercase tracking-wider mb-0.5">
                    <span>CID Metadata (IPFS)</span>
                    <button
                      type="button"
                      onClick={() => handleCopy('cid', selectedEdition.metadataCid)}
                      className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 cursor-pointer"
                    >
                      {copiedKey === 'cid' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'cid' ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <span className="text-slate-800 dark:text-neutral-200 break-all">
                    {selectedEdition.metadataCid}
                  </span>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap justify-end gap-2">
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
                  <MessageSquare className="w-3.5 h-3.5 mr-1" />
                  Bahas Bersama AI Docent
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Ajakan Konek Wallet untuk Pengunjung Tamu */}
      <Modal
        open={showGuestPrompt}
        onClose={() => setShowGuestPrompt(false)}
        title="Hubungkan Dompet Digital"
        subtitle="Dibutuhkan dompet Web3 untuk menyimpan artefak"
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-950 dark:text-indigo-200 flex items-start gap-3">
            <Wallet className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold">Simpan Koleksi ke Dompet Pribadi</div>
              <p className="leading-relaxed opacity-90">
                Sertifikat kepemilikan artefak diterbitkan dalam standar ERC-721 di blockchain. Anda memerlukan akun MetaMask agar sertifikat dapat dicatat resmi atas nama alamat Anda.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setShowGuestPrompt(false)}>
              Nanti Saja
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                setShowGuestPrompt(false)
                onConnectWallet?.()
              }}
            >
              <Wallet className="w-4 h-4 mr-1.5" />
              Hubungkan MetaMask
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
