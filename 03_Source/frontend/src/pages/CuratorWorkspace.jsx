import React, { useState, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  Upload,
  Cpu,
  Database,
  Wallet,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Layers,
  History,
  ArrowUpRight,
  ChevronRight,
  FileCode2,
  Search,
  RefreshCw,
  UserCheck,
  BadgeCheck,
  BarChart3,
  Clock,
} from 'lucide-react'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { ProcessStatusStepper } from '../components/ui/stepper'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/table'
import { shortenHex, cn } from '../lib/utils'
import { CATEGORY_LABELS } from '../data/museumData'

export function CuratorWorkspace({
  activeTab,
  onTabChange,
  editions,
  catalogSamples,
  walletAddress,
  isAuthorizedCurator,
  onRunPrediction,
  onPinToIpfs,
  onMintNft,
  onPublishNewVersion,
}) {
  const containerRef = useRef(null)

  // Overview table search
  const [activitySearch, setActivitySearch] = useState('')

  // 3-Step Wizard State
  const [wizardStep, setWizardStep] = useState(1) // 1: Upload & AI, 2: Curatorial Review, 3: IPFS & Mint
  const [processStage, setProcessStage] = useState(1) // 1..4 PDF 8C stages
  const [predicting, setPredicting] = useState(false)
  const [predictionError, setPredictionError] = useState(null)
  const [predictionResult, setPredictionResult] = useState(null)

  // Step 2 Form State
  const [draftForm, setDraftForm] = useState({
    artifact_code: 'MND-002',
    name: '',
    final_category: 'senjata_tradisional',
    era_and_origin: '',
    source_and_license: 'CC-BY-SA 4.0 / Arsip Kuratorial Museum Mulawarman',
    description: '',
    creator_or_curator: `Kurator Museum Mulawarman (${shortenHex(walletAddress, 6, 4)})`,
  })

  // Step 3 IPFS & Mint State
  const [pinning, setPinning] = useState(false)
  const [pinnedBundle, setPinnedBundle] = useState(null)
  const [minting, setMinting] = useState(false)
  const [mintReceipt, setMintReceipt] = useState(null)
  const [mintError, setMintError] = useState(null)

  // Tab 3: Versioning State (v1 -> v2)
  const [parentTokenId, setParentTokenId] = useState(1)
  const [revisionNotes, setRevisionNotes] = useState(
    'Revisi Katalog v2: Menambahkan hasil verifikasi radiokarbon & rujukan silang arsip kolonial Tropenmuseum tanpa mengubah catatan Token v1.'
  )
  const [revisionEra, setRevisionEra] = useState(
    'Abad ke-19 (Terverifikasi Arsip Komparatif) — Hulu Mahakam, Kalimantan Timur'
  )
  const [publishingV2, setPublishingV2] = useState(false)
  const [v2Feedback, setV2Feedback] = useState(null)

  useGSAP(
    () => {
      gsap.from('.curator-anim', {
        y: 16,
        opacity: 0,
        duration: 0.38,
        stagger: 0.05,
        ease: 'power2.out',
      })
    },
    { scope: containerRef, dependencies: [activeTab, wizardStep] }
  )

  const filteredEditions = editions.filter((ed) => {
    const q = activitySearch.trim().toLowerCase()
    if (!q) return true
    return (
      ed.name.toLowerCase().includes(q) ||
      ed.artifactCode.toLowerCase().includes(q) ||
      ed.category.toLowerCase().includes(q)
    )
  })

  // Handlers for Step 1 Prediction
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    await executePrediction(file, false)
  }

  const handleSampleSelect = async (category, filename, isOod = false, simulate503 = false) => {
    setPredicting(true)
    setPredictionError(null)
    setPinnedBundle(null)
    setMintReceipt(null)
    setProcessStage(2)
    try {
      if (simulate503) {
        const dummyBlob = new Blob(['dummy_image_bytes_for_503'], { type: 'image/jpeg' })
        const f = new File([dummyBlob], 'simulasi_503.jpg', { type: 'image/jpeg' })
        await onRunPrediction(f, true)
        return
      }
      if (isOod) {
        // Buat kanvas kuning polos sintetis (Out-of-Domain / Non-Artefak)
        const canvas = document.createElement('canvas')
        canvas.width = 160
        canvas.height = 160
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#eab308'
        ctx.fillRect(0, 0, 160, 160)
        const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9))
        const f = new File([blob], 'ood_nasi_kuning_anomali.jpg', { type: 'image/jpeg' })
        await executePrediction(f, false)
        return
      }

      const res = await fetch(`/api/sample-image/${category}/${filename}`)
      if (!res.ok) throw new Error('Gagal memuat citra sampel dari server.')
      const blob = await res.blob()
      const file = new File([blob], filename, { type: 'image/jpeg' })
      await executePrediction(file, false)
    } catch (err) {
      setPredictionError(err.message || 'Gagal menjalankan inferensi AI.')
      setProcessStage(1)
    } finally {
      setPredicting(false)
    }
  }

  const executePrediction = async (file, simulate503 = false) => {
    setPredicting(true)
    setPredictionError(null)
    setPinnedBundle(null)
    setMintReceipt(null)
    setProcessStage(2)
    try {
      const data = await onRunPrediction(file, simulate503)
      setPredictionResult(data)
      if (data?.suggested_draft) {
        setDraftForm({
          artifact_code: data.suggested_draft.artifact_code || 'ART-005',
          name: data.suggested_draft.name || '',
          final_category: data.suggested_draft.category || data.predicted_category,
          era_and_origin: data.suggested_draft.era_and_origin || '',
          source_and_license:
            data.suggested_draft.source_and_license ||
            'CC-BY-SA 4.0 / Arsip Kuratorial Museum Mulawarman',
          description: data.suggested_draft.description || '',
          creator_or_curator: `Kurator Museum Mulawarman (${shortenHex(walletAddress, 6, 4)})`,
        })
      }
    } catch (err) {
      setPredictionError(err.message || 'Terjadi kesalahan saat inferensi.')
      setProcessStage(1)
    } finally {
      setPredicting(false)
    }
  }

  // Handler for Step 3 Pinning to IPFS
  const handlePinBundle = async () => {
    if (!predictionResult) return
    setPinning(true)
    setMintError(null)
    try {
      const bundle = await onPinToIpfs({
        ...draftForm,
        predicted_category: predictionResult.predicted_category,
        confidence: predictionResult.confidence,
        svm_prediction: predictionResult.comparator_svm?.predicted_category || '',
        metadata_version: 1,
        parent_token_id: 0,
        image_base64: predictionResult.image_base64,
      })
      setPinnedBundle(bundle)
      setProcessStage(3)
    } catch (err) {
      setMintError(err.message || 'Gagal melakukan pinning ke IPFS.')
    } finally {
      setPinning(false)
    }
  }

  // Handler for Step 3 Minting ERC-721
  const handleMintConfirmed = async () => {
    if (!pinnedBundle) return
    setMinting(true)
    setMintError(null)
    try {
      const receipt = await onMintNft({
        draftForm,
        pinnedBundle,
        predictionResult,
      })
      setMintReceipt(receipt)
      setProcessStage(4)
    } catch (err) {
      setMintError(err.message || 'Transaksi minting dibatalkan atau gagal.')
    } finally {
      setMinting(false)
    }
  }

  // Handler for Tab 3: Publish v2 Catalog Revision
  const handlePublishV2 = async (e) => {
    e.preventDefault()
    setPublishingV2(true)
    setV2Feedback(null)
    try {
      const parentEd = editions.find((x) => x.tokenId === Number(parentTokenId)) || editions[0]
      const res = await onPublishNewVersion({
        parentEdition: parentEd,
        revisionNotes,
        revisionEra,
      })
      setV2Feedback({
        type: 'success',
        title: `Versi Baru (v${res.version}.0) Berhasil Diterbitkan sebagai Token #${res.tokenId}`,
        detail: `Tertaut ke Parent Token #${parentEd.tokenId} (${parentEd.artifactCode}). CID Metadata Baru: ${shortenHex(res.metadataCid, 10, 8)} | TxHash: ${shortenHex(res.txHash, 10, 8)}`,
      })
    } catch (err) {
      setV2Feedback({
        type: 'error',
        title: 'Gagal Menerbitkan Versi Baru',
        detail: err.message || 'Terjadi kesalahan saat memanggil publishNewCatalogVersion.',
      })
    } finally {
      setPublishingV2(false)
    }
  }

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Greeting Header (Finexy Style) */}
      <div className="flex flex-wrap items-end justify-between gap-4 curator-anim">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="verified" dot>
              Kurator Terotorisasi On-Chain
            </Badge>
            <span className="font-mono text-xs text-zinc-500">
              Wallet: {shortenHex(walletAddress, 8, 6)}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
            Studio Kurasi AI & Sertifikasi Koleksi
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Pantau metrik katalogisasi, jalankan 3-Step AI Cataloging Wizard, atau terbitkan revisi katalog berantai.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onTabChange('versioning')
            }}
          >
            <History className="w-3.5 h-3.5 text-zinc-700" />
            Revisi Versi (v1 -&gt; v2)
          </Button>
          <Button
            variant="accent"
            onClick={() => {
              onTabChange('wizard')
              setWizardStep(1)
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Katalogisasi Artefak Baru
          </Button>
        </div>
      </div>

      {/* TAB 1: CURATOR BENTO OVERVIEW (EXACT FINEXY LAYOUT) */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top 3-Column Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 curator-anim">
            {/* Column 1: Total Certified Collection Card (Finexy "Total Balance" equivalent) */}
            <Card className="lg:col-span-5 p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-500">
                    Total Koleksi Tersertifikasi On-Chain
                  </span>
                  <Badge variant="default">ERC-721 Mulawarman</Badge>
                </div>

                <div className="flex items-baseline gap-3">
                  <div className="font-display text-4xl font-extrabold tracking-tight text-zinc-900">
                    {editions.length} Edisi NFT
                  </div>
                  <Badge variant="verified" dot>
                    +100% SHA-256 Valid
                  </Badge>
                </div>

                {/* Finexy Dual Action Pill Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Button
                    variant="default"
                    className="w-full h-11"
                    onClick={() => {
                      onTabChange('wizard')
                      setWizardStep(1)
                    }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Mint Koleksi Baru
                  </Button>
                  <Button
                    variant="secondary"
                    className="w-full h-11"
                    onClick={() => onTabChange('versioning')}
                  >
                    <History className="w-3.5 h-3.5" />
                    Update Versi v2
                  </Button>
                </div>
              </div>

              {/* Sub-Wallets / 3 Category Breakdown Mini Cards (Finexy Wallets Strip) */}
              <div className="space-y-2 pt-3 border-t border-[#EAECEF]">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span className="font-semibold text-zinc-700">Distribusi Kategori Koleksi</span>
                  <span>3 Kelas Aktif</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    {
                      code: 'HST',
                      name: 'Senjata',
                      count: editions.filter((x) => x.category === 'senjata_tradisional').length,
                      split: '67 Citra',
                    },
                    {
                      code: 'KRM',
                      name: 'Keramik',
                      count: editions.filter((x) => x.category === 'keramik_kuno').length,
                      split: '67 Citra',
                    },
                    {
                      code: 'ETN',
                      name: 'Topeng',
                      count: editions.filter((x) => x.category === 'topeng_tradisional').length,
                      split: '66 Citra',
                    },
                  ].map((c) => (
                    <div
                      key={c.code}
                      className="rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] p-3 space-y-1"
                    >
                      <div className="text-[10px] font-bold text-zinc-400">{c.code}</div>
                      <div className="font-display text-sm font-extrabold text-zinc-900">
                        {c.count} Token
                      </div>
                      <div className="text-[10px] text-emerald-600 font-semibold">{c.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Column 2: Finexy 2x2 KPI Grid (With Signature Coral-Orange Top-Left Card) */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-4">
              <Card variant="orange" className="p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/90">CNN MobileNetV2</span>
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="my-2">
                  <div className="font-display text-3xl font-extrabold text-white">100.0%</div>
                  <div className="text-[11px] text-white/85 mt-1">
                    Macro F1: 1.000 (33/33 Uji)
                  </div>
                </div>
              </Card>

              <Card className="p-5 flex flex-col justify-between bg-[#F8F9FA]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-600">Baseline SVM</span>
                  <div className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 text-zinc-700" />
                  </div>
                </div>
                <div className="my-2">
                  <div className="font-display text-3xl font-extrabold text-zinc-900">81.8%</div>
                  <div className="text-[11px] text-amber-700 font-semibold mt-1">
                    RBF + HSV/GLCM (6 Error)
                  </div>
                </div>
              </Card>

              <Card className="p-5 flex flex-col justify-between bg-[#F8F9FA]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-600">Baseline KNN</span>
                  <div className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] flex items-center justify-center">
                    <Layers className="w-4 h-4 text-zinc-700" />
                  </div>
                </div>
                <div className="my-2">
                  <div className="font-display text-3xl font-extrabold text-zinc-900">63.6%</div>
                  <div className="text-[11px] text-zinc-500 mt-1">
                    k=5 Euclidean (12 Error)
                  </div>
                </div>
              </Card>

              <Card className="p-5 flex flex-col justify-between bg-[#F8F9FA]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-600">RAG Docent</span>
                  <div className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] flex items-center justify-center">
                    <Database className="w-4 h-4 text-emerald-600" />
                  </div>
                </div>
                <div className="my-2">
                  <div className="font-display text-3xl font-extrabold text-zinc-900">10/10</div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                    Skenario Dialog Lulus
                  </div>
                </div>
              </Card>
            </div>

            {/* Column 3: Finexy Visual Bar Comparison Chart Card */}
            <Card className="lg:col-span-3 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-zinc-900">
                    Perbandingan Model Visi
                  </h3>
                  <Badge variant="default">Split Test (33)</Badge>
                </div>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Akurasi per kelas: CNN (Oranye) vs SVM (Hitam)
                </p>
              </div>

              {/* Finexy Stacked/Paired Vertical Bars */}
              <div className="grid grid-cols-3 gap-4 items-end h-40 pt-6 px-2">
                {[
                  { label: 'Keramik', cnn: 100, svm: 82 },
                  { label: 'Senjata', cnn: 100, svm: 82 },
                  { label: 'Topeng', cnn: 100, svm: 82 },
                ].map((bar) => (
                  <div key={bar.label} className="flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1.5 h-28">
                      <div
                        style={{ height: `${bar.cnn}%` }}
                        className="w-5 rounded-t-xl bg-gradient-to-t from-[#EA580C] to-[#FB923C]"
                        title={`CNN: ${bar.cnn}%`}
                      />
                      <div
                        style={{ height: `${bar.svm}%` }}
                        className="w-5 rounded-t-xl bg-[#18181B]"
                        title={`SVM: ${bar.svm}%`}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-600">{bar.label}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-3 border-t border-[#EAECEF]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#EA580C]" /> CNN (100%)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#18181B]" /> SVM (81.8%)
                </span>
              </div>
            </Card>
          </div>

          {/* Bottom Finexy Row: Left Quota & Curator Pass + Right Recent On-Chain Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 curator-anim">
            {/* Left Column: Dataset Split Progress + Curator Card */}
            <div className="lg:col-span-4 space-y-5">
              <Card className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-zinc-900">
                    Kapasitas Korpus Citra Museum
                  </span>
                  <span className="text-xs font-mono font-semibold text-zinc-600">
                    200 / 200 Citra Terkurasi
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-zinc-100 overflow-hidden flex">
                  <div className="bg-[#EA580C] h-full" style={{ width: '68.5%' }} title="Train: 137" />
                  <div className="bg-[#18181B] h-full" style={{ width: '15%' }} title="Val: 30" />
                  <div className="bg-emerald-500 h-full" style={{ width: '16.5%' }} title="Test: 33" />
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Train: 137 (68.5%)</span>
                  <span>Val: 30 (15.0%)</span>
                  <span>Test: 33 (16.5%)</span>
                </div>
              </Card>

              <Card variant="dark" className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="white" dot>
                    Kartu Otoritas Kurator
                  </Badge>
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs text-zinc-400">Authorized Publisher Wallet</div>
                  <div className="font-mono text-xs font-bold text-white mt-1 break-all">
                    {walletAddress}
                  </div>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Hak Kontrak Pintar:</span>
                  <span className="text-emerald-400 font-semibold">
                    mintArtifact &amp; publishVersion
                  </span>
                </div>
              </Card>
            </div>

            {/* Right Column: Recent On-Chain Curatorial Activities Table (Finexy Table) */}
            <Card className="lg:col-span-8 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-zinc-900">
                    Riwayat Penerbitan & Aktivitas On-Chain Terkini
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Daftar sertifikat ERC-721 yang telah melalui kurasi AI dan dibekukan ke IPFS.
                  </p>
                </div>

                <div className="relative w-64">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={activitySearch}
                    onChange={(e) => setActivitySearch(e.target.value)}
                    placeholder="Cari kode atau nama koleksi..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#F8F9FA] border border-[#EAECEF] text-xs"
                  />
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Token ID</TableHead>
                    <TableHead>Kode & Nama Koleksi</TableHead>
                    <TableHead>Kategori AI</TableHead>
                    <TableHead>Versi</TableHead>
                    <TableHead>Gas Used</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEditions.map((ed) => (
                    <TableRow key={ed.tokenId}>
                      <TableCell className="font-mono font-bold text-zinc-900">
                        #{ed.tokenId}
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-zinc-900">{ed.name}</div>
                        <div className="font-mono text-[11px] text-zinc-400">
                          {ed.artifactCode} | CID: {shortenHex(ed.metadataCid, 8, 6)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="default">
                          {CATEGORY_LABELS[ed.category] || ed.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={ed.version > 1 ? 'orange' : 'dark'}>
                          v{ed.version}.0 {ed.parentTokenId ? `(<- #${ed.parentTokenId})` : ''}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-zinc-600">{ed.gasUsed}</TableCell>
                      <TableCell>
                        <Badge variant="verified" dot>
                          {ed.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: 3-STEP GUIDED AI CATALOGING & MINTING WIZARD */}
      {activeTab === 'wizard' && (
        <div className="space-y-6 curator-anim">
          {/* Mandatory 4-Stage Process Stepper (PDF Section 8C) */}
          <ProcessStatusStepper currentStage={processStage} />

          {/* Wizard Step Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-3xl border border-[#EAECEF] p-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { step: 1, title: 'Step 1: Unggah Citra & Inferensi AI' },
                { step: 2, title: 'Step 2: Review & Kurasi Manusia' },
                { step: 3, title: 'Step 3: Pinning IPFS & Mint ERC-721' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setWizardStep(s.step)}
                  className={cn(
                    'px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer',
                    wizardStep === s.step
                      ? 'bg-[#18181B] text-white shadow-xs'
                      : 'bg-[#F8F9FA] text-zinc-600 hover:text-zinc-900'
                  )}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <Badge variant="orange" dot>
              Human-in-the-Loop Workflow
            </Badge>
          </div>

          {/* STEP 1: UPLOAD & AI VISION INFERENCE */}
          {wizardStep === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Upload & Quick Test Samples */}
              <Card className="lg:col-span-5 p-6 space-y-5">
                <div>
                  <h3 className="font-display text-lg font-bold text-zinc-900">
                    1. Pilih Sumber Citra Artefak
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">
                    Unggah foto artefak dari komputer Anda atau gunakan tombol sampel uji cepat di bawah untuk menguji model CNN MobileNetV2 &amp; pembanding SVM.
                  </p>
                </div>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 hover:border-[#EA580C] rounded-3xl p-6 bg-[#F8F9FA] cursor-pointer transition-colors text-center">
                  <Upload className="w-8 h-8 text-[#EA580C] mb-2" />
                  <span className="text-xs font-bold text-zinc-800">
                    Klik untuk Mengunggah Berkas Citra (JPG / PNG)
                  </span>
                  <span className="text-[11px] text-zinc-400 mt-1">
                    Resolusi minimal 50x50 piksel (Otomatis divalidasi backend)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <div className="space-y-2.5 pt-2 border-t border-[#EAECEF]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Sampel Uji Cepat Koleksi Valid (Split Test)
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <Button
                      variant="outline"
                      className="justify-between"
                      disabled={predicting}
                      onClick={() =>
                        handleSampleSelect(
                          'senjata_tradisional',
                          catalogSamples?.senjata_tradisional?.[0] || 'senjata_tradisional_001.jpg'
                        )
                      }
                    >
                      <span>Uji Sampel 1: Mandau Pusaka Dayak (Senjata Tradisional)</span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      className="justify-between"
                      disabled={predicting}
                      onClick={() =>
                        handleSampleSelect(
                          'keramik_kuno',
                          catalogSamples?.keramik_kuno?.[0] || 'keramik_kuno_016.jpg'
                        )
                      }
                    >
                      <span>Uji Sampel 2: Guci Porselen Dinasti Ming (Keramik Kuno)</span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      className="justify-between"
                      disabled={predicting}
                      onClick={() =>
                        handleSampleSelect(
                          'topeng_tradisional',
                          catalogSamples?.topeng_tradisional?.[0] || 'topeng_tradisional_004.jpg'
                        )
                      }
                    >
                      <span>Uji Sampel 3: Topeng Kayu Hudoq (Topeng Tradisional)</span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#EAECEF]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    Simulasi Edge-Case & Ketahanan (Skenario Uji 2 &amp; 5)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={predicting}
                      onClick={() => handleSampleSelect('', '', true, false)}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      Citra Anomali (OOD &lt;65%)
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={predicting}
                      onClick={() => handleSampleSelect('', '', false, true)}
                    >
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                      Simulasi AI Down (503)
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Right: AI Inference Telemetry Result */}
              <Card className="lg:col-span-7 p-6 flex flex-col justify-between">
                {predicting ? (
                  <div className="h-80 flex flex-col items-center justify-center text-center space-y-3">
                    <RefreshCw className="w-8 h-8 animate-spin text-[#EA580C]" />
                    <div className="font-display text-base font-bold text-zinc-900">
                      Menjalankan Inferensi MobileNetV2 &amp; Ekstraksi Fitur HSV/GLCM...
                    </div>
                    <p className="text-xs text-zinc-500">
                      Membandingkan hasil Deep Learning dengan baseline klasik SVM.
                    </p>
                  </div>
                ) : predictionError ? (
                  <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-950 space-y-2">
                    <div className="font-display text-base font-bold flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-rose-600" />
                      Proses Inferensi Dihentikan oleh Sistem Pelindung
                    </div>
                    <p className="text-xs leading-relaxed">{predictionError}</p>
                  </div>
                ) : predictionResult ? (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={predictionResult.is_valid_museum_object ? 'verified' : 'warning'}
                          dot
                        >
                          {predictionResult.is_valid_museum_object
                            ? 'Confidence Gate Lulus (>=65%)'
                            : 'Confidence Rendah (<65% - Wajib Kurasi Manual)'}
                        </Badge>
                        <span className="font-mono text-xs text-zinc-400">
                          Total Latency: {predictionResult.timing?.total_ms} ms
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-zinc-500">
                        Berkas: {predictionResult.filename}
                      </span>
                    </div>

                    {predictionResult.warning_message && (
                      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>{predictionResult.warning_message}</div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                      <div className="md:col-span-5">
                        <div className="rounded-2xl overflow-hidden border border-[#EAECEF] bg-zinc-100 h-52">
                          <img
                            src={predictionResult.image_base64}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-7 space-y-3">
                        <div className="p-4 rounded-2xl bg-[#18181B] text-white space-y-1">
                          <div className="text-[11px] text-zinc-400">
                            Model Utama: {predictionResult.model_name}
                          </div>
                          <div className="font-display text-xl font-extrabold text-white">
                            {predictionResult.predicted_label}
                          </div>
                          <div className="text-xs text-emerald-400 font-semibold">
                            Confidence Score: {(predictionResult.confidence * 100).toFixed(2)}%
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] space-y-1">
                          <div className="text-[11px] text-zinc-500">
                            Pembanding Klasik: {predictionResult.comparator_svm?.model}
                          </div>
                          <div className="font-display text-sm font-bold text-zinc-900">
                            Prediksi SVM:{' '}
                            {CATEGORY_LABELS[predictionResult.comparator_svm?.predicted_category] ||
                              predictionResult.comparator_svm?.predicted_category}
                          </div>
                          <div className="text-xs text-zinc-600">
                            Confidence SVM:{' '}
                            {((predictionResult.comparator_svm?.confidence || 0) * 100).toFixed(2)}% |{' '}
                            {predictionResult.comparator_svm?.agrees_with_cnn
                              ? 'Konsisten dengan CNN'
                              : 'Berbeda dengan CNN (Perlu Tinjauan)'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Probability Distribution Bars */}
                    <div className="space-y-2 pt-2 border-t border-[#EAECEF]">
                      <div className="text-xs font-bold text-zinc-700">
                        Distribusi Probabilitas Softmax 3 Kelas:
                      </div>
                      {Object.entries(predictionResult.probabilities || {}).map(([cls, prob]) => (
                        <div key={cls} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-zinc-700">
                              {CATEGORY_LABELS[cls] || cls}
                            </span>
                            <span className="font-mono font-bold text-zinc-900">
                              {(prob * 100).toFixed(2)}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full bg-[#EA580C] rounded-full transition-all duration-300"
                              style={{ width: `${Math.max(prob * 100, 2)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 flex justify-end">
                      <Button variant="accent" size="lg" onClick={() => setWizardStep(2)}>
                        <span>Lanjut ke Step 2: Review &amp; Kurasi Manusia</span>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="h-80 flex flex-col items-center justify-center text-center space-y-2 text-zinc-400">
                    <Cpu className="w-10 h-10 stroke-[1.5]" />
                    <div className="font-display text-base font-bold text-zinc-700">
                      Belum Ada Citra yang Dianalisis
                    </div>
                    <p className="text-xs max-w-md">
                      Pilih salah satu sampel uji cepat di sebelah kiri atau unggah berkas foto artefak untuk melihat perbandingan prediksi CNN MobileNetV2 &amp; SVM.
                    </p>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* STEP 2: HUMAN-IN-THE-LOOP CURATORIAL REVIEW */}
          {wizardStep === 2 && (
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAECEF] pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-zinc-900">
                    2. Formulir Tinjauan &amp; Kurasi Manusia (Human-in-the-Loop)
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Kurator memverifikasi draf otomatis hasil AI sebelum dibekukan ke IPFS dan dicatat ke smart contract.
                  </p>
                </div>
                <Badge variant="verified" dot>
                  Prediksi AI: {predictionResult?.predicted_label || 'Siap Ditinjau'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Kode Registrasi Artefak (`artifactCode`)
                  </label>
                  <input
                    type="text"
                    value={draftForm.artifact_code}
                    onChange={(e) =>
                      setDraftForm({ ...draftForm, artifact_code: e.target.value })
                    }
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-4 py-2.5 text-xs font-mono font-bold text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Kategori Koleksi Final (Disetujui Kurator)
                  </label>
                  <select
                    value={draftForm.final_category}
                    onChange={(e) =>
                      setDraftForm({ ...draftForm, final_category: e.target.value })
                    }
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-4 py-2.5 text-xs font-semibold text-zinc-900"
                  >
                    <option value="senjata_tradisional">Senjata Tradisional (Historika)</option>
                    <option value="keramik_kuno">Keramik Kuno (Keramologika)</option>
                    <option value="topeng_tradisional">Topeng Tradisional (Etnografika)</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Judul / Nama Resmi Koleksi Museum
                  </label>
                  <input
                    type="text"
                    value={draftForm.name}
                    onChange={(e) => setDraftForm({ ...draftForm, name: e.target.value })}
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-4 py-2.5 text-xs font-semibold text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Periode Sejarah &amp; Asal Daerah Temuan
                  </label>
                  <input
                    type="text"
                    value={draftForm.era_and_origin}
                    onChange={(e) =>
                      setDraftForm({ ...draftForm, era_and_origin: e.target.value })
                    }
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-4 py-2.5 text-xs text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Sumber Koleksi &amp; Lisensi Publikasi
                  </label>
                  <input
                    type="text"
                    value={draftForm.source_and_license}
                    onChange={(e) =>
                      setDraftForm({ ...draftForm, source_and_license: e.target.value })
                    }
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-4 py-2.5 text-xs text-zinc-900"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Narasi Deskripsi Kuratorial (Akan Diindeks ke Pemandu RAG)
                  </label>
                  <textarea
                    rows={4}
                    value={draftForm.description}
                    onChange={(e) =>
                      setDraftForm({ ...draftForm, description: e.target.value })
                    }
                    className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] p-4 text-xs text-zinc-900 leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#EAECEF]">
                <Button variant="outline" onClick={() => setWizardStep(1)}>
                  Kembali ke Step 1
                </Button>
                <Button variant="accent" size="lg" onClick={() => setWizardStep(3)}>
                  <span>Setujui Kurasi &amp; Lanjut ke Pinning IPFS (Step 3)</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          )}

          {/* STEP 3: IPFS PINNING & ERC-721 MINTING */}
          {wizardStep === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Action Box 1 (IPFS Pinning) & Action Box 2 (Smart Contract Minting) */}
              <Card className="lg:col-span-6 p-6 space-y-5">
                <div>
                  <Badge variant="dark">Tahap 3A: Penyimpanan Terdesentralisasi</Badge>
                  <h3 className="font-display text-lg font-bold text-zinc-900 mt-2">
                    Pin Bundel Media &amp; Metadata JSON ke IPFS
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                    Menghasilkan Content Identifier (`CID`) untuk berkas citra, laporan inferensi AI, serta dokumen `metadata.json` beserta digest kriptografi `SHA-256`.
                  </p>
                </div>

                <Button
                  variant="default"
                  size="lg"
                  className="w-full"
                  disabled={pinning || !predictionResult}
                  onClick={handlePinBundle}
                >
                  <Database className="w-4 h-4" />
                  {pinning
                    ? 'Membekukan Bundel ke IPFS & Menghitung SHA-256...'
                    : pinnedBundle
                    ? 'Bundel IPFS Terdaftar (Klik untuk Pin Ulang)'
                    : '1. Pin Bundel Artefak ke IPFS Sekarang'}
                </Button>

                <div className="pt-4 border-t border-[#EAECEF] space-y-3">
                  <Badge variant="orange" dot>
                    Tahap 3B: Transaksi Smart Contract ERC-721
                  </Badge>
                  <h3 className="font-display text-lg font-bold text-zinc-900">
                    Tanda Tangani &amp; Terbitkan Sertifikat NFT (`mintArtifactEdition`)
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Mencatat `artifactCode`, `metadataURI`, dan `contentHash` (bytes32) secara permanen ke blockchain menggunakan wallet Kurator Resmi.
                  </p>

                  <Button
                    variant="accent"
                    size="lg"
                    className="w-full"
                    disabled={!pinnedBundle || minting}
                    onClick={handleMintConfirmed}
                  >
                    <Wallet className="w-4 h-4" />
                    {minting
                      ? 'Menunggu Konfirmasi Transaksi Blockchain...'
                      : '2. Sign & Mint Sertifikat NFT On-Chain'}
                  </Button>
                </div>

                {mintError && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 text-xs">
                    <div className="font-bold">Transaksi Gagal / Ditolak:</div>
                    <div className="mt-1">{mintError}</div>
                  </div>
                )}

                {mintReceipt && (
                  <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Sertifikat NFT Token #{mintReceipt.tokenId} Terkonfirmasi!
                      </span>
                      <Badge variant="verified">ON-CHAIN</Badge>
                    </div>
                    <div className="font-mono text-[11px] space-y-1 pt-1">
                      <div>TxHash: {shortenHex(mintReceipt.txHash, 14, 10)}</div>
                      <div>ContentHash (SHA-256): {shortenHex(mintReceipt.contentHash, 14, 10)}</div>
                      <div>Gas Used: {mintReceipt.gasUsed} gas</div>
                    </div>
                  </div>
                )}
              </Card>

              {/* Right: Live Cryptographic & JSON Bundle Inspector */}
              <Card className="lg:col-span-6 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-zinc-900">
                    Inspektur Bundel IPFS &amp; Digest SHA-256
                  </h3>
                  <FileCode2 className="w-4 h-4 text-zinc-500" />
                </div>

                {pinnedBundle ? (
                  <div className="space-y-3 text-xs">
                    <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] space-y-2">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Media Image CID:</span>
                        <span className="font-mono font-bold text-zinc-900">
                          {pinnedBundle.media_pin?.cid}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Metadata JSON CID:</span>
                        <span className="font-mono font-bold text-[#EA580C]">
                          {pinnedBundle.metadata_pin?.cid}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">
                          Solidity bytes32 ContentHash (SHA-256):
                        </span>
                        <span className="font-mono text-[11px] font-bold text-emerald-700 break-all">
                          {pinnedBundle.solidity_content_hash_bytes32}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#18181B] text-zinc-200 p-4 font-mono text-[11px] overflow-x-auto max-h-72">
                      <pre>{JSON.stringify(pinnedBundle.metadata_json, null, 2)}</pre>
                    </div>
                  </div>
                ) : (
                  <div className="h-72 flex flex-col items-center justify-center text-center text-zinc-400 space-y-2">
                    <Database className="w-9 h-9 stroke-[1.5]" />
                    <div className="font-display text-sm font-bold text-zinc-600">
                      Menunggu Proses Pinning IPFS
                    </div>
                    <p className="text-xs max-w-sm">
                      Klik tombol &ldquo;1. Pin Bundel Artefak ke IPFS Sekarang&rdquo; di sebelah kiri untuk melihat CID dan struktur JSON ERC-721.
                    </p>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CATALOG VERSIONING MANAGER (v1 -> v2) */}
      {activeTab === 'versioning' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 curator-anim">
          <Card className="lg:col-span-6 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant="orange" dot>
                Skenario Uji 6: Konsistensi Revisi Katalog Berantai
              </Badge>
              <History className="w-4 h-4 text-[#EA580C]" />
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Terbitkan Versi Katalog Baru (`publishNewCatalogVersion`)
              </h3>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Sesuai prinsip immutability blockchain, pembaruan informasi kuratorial tidak boleh menghapus atau menimpa token lama (`v1`). Kontrak akan mencetak token edisi baru (`v2`) yang tertaut ke `parentTokenId`.
              </p>
            </div>

            <form onSubmit={handlePublishV2} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Pilih Token Induk (`parentTokenId`) yang Akan Direvisi
                </label>
                <select
                  value={parentTokenId}
                  onChange={(e) => setParentTokenId(Number(e.target.value))}
                  className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-3.5 py-2.5 text-xs font-semibold text-zinc-900"
                >
                  {editions.map((ed) => (
                    <option key={ed.tokenId} value={ed.tokenId}>
                      Token #{ed.tokenId} — {ed.artifactCode}: {ed.name} (Saat ini v{ed.version}.0)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Pembaruan Data Periode / Rujukan Arsip
                </label>
                <input
                  type="text"
                  value={revisionEra}
                  onChange={(e) => setRevisionEra(e.target.value)}
                  className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] px-3.5 py-2.5 text-xs text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Catatan Revisi Kuratorial (Disimpan di Metadata Baru)
                </label>
                <textarea
                  rows={4}
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  className="w-full rounded-2xl bg-[#F8F9FA] border border-[#EAECEF] p-3.5 text-xs text-zinc-900 leading-relaxed"
                />
              </div>

              <Button
                type="submit"
                variant="accent"
                className="w-full h-11"
                disabled={publishingV2}
              >
                <History className="w-4 h-4" />
                {publishingV2
                  ? 'Membekukan Metadata Baru & Mencetak Versi Lanjutan...'
                  : `Terbitkan Versi Katalog Baru dari Induk Token #${parentTokenId}`}
              </Button>
            </form>

            {v2Feedback && (
              <div
                className={cn(
                  'p-4 rounded-2xl border text-xs space-y-1',
                  v2Feedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                )}
              >
                <div className="font-bold">{v2Feedback.title}</div>
                <p>{v2Feedback.detail}</p>
              </div>
            )}
          </Card>

          {/* Right: Visual Lineage Tree */}
          <Card className="lg:col-span-6 p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-zinc-900">
              Pohon Silsilah Versi Katalog On-Chain (`parentTokenId` Lineage)
            </h3>
            <p className="text-xs text-zinc-500">
              Menunjukkan bagaimana setiap pembaruan katalog mempertahankan jejak audit historis secara utuh.
            </p>

            <div className="space-y-3 pt-2">
              {editions.map((ed) => (
                <div
                  key={ed.tokenId}
                  className={cn(
                    'p-4 rounded-2xl border flex items-start justify-between gap-4',
                    ed.version > 1
                      ? 'bg-orange-50/60 border-orange-200 ml-6'
                      : 'bg-[#F8F9FA] border-[#EAECEF]'
                  )}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={ed.version > 1 ? 'orange' : 'dark'}>
                        Token #{ed.tokenId} (v{ed.version}.0)
                      </Badge>
                      <span className="font-mono text-xs font-bold text-zinc-700">
                        {ed.artifactCode}
                      </span>
                      {ed.parentTokenId > 0 && (
                        <span className="text-[11px] font-semibold text-[#EA580C]">
                          Merujuk Induk Token #{ed.parentTokenId}
                        </span>
                      )}
                    </div>
                    <div className="font-display text-sm font-bold text-zinc-900">{ed.name}</div>
                    <div className="font-mono text-[11px] text-zinc-500">
                      SHA-256: {shortenHex(ed.contentHash, 12, 10)}
                    </div>
                  </div>
                  <Badge variant="verified" dot>
                    Immutable
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
