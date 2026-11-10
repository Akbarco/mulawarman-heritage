import React, { useState } from 'react'
import {
  Upload,
  Cpu,
  Database,
  Wallet,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  History,
  ChevronRight,
  Search,
  RefreshCw,
  BarChart3,
  Layers,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'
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
  const [activitySearch, setActivitySearch] = useState('')

  // 3-Step Wizard State
  const [wizardStep, setWizardStep] = useState(1) // 1: Upload & AI, 2: Review, 3: IPFS & Mint
  const [processStage, setProcessStage] = useState(1) // 1..4 PDF 8C stages
  const [predicting, setPredicting] = useState(false)
  const [predictionError, setPredictionError] = useState(null)
  const [predictionResult, setPredictionResult] = useState(null)

  // Step 2 Form State
  const [draftForm, setDraftForm] = useState({
    artifact_code: 'MND-005',
    name: '',
    final_category: 'senjata_tradisional',
    era_and_origin: '',
    source_and_license: 'CC-BY-SA 4.0 / Arsip Kuratorial Museum Mulawarman',
    description: '',
    creator_or_curator: `Kurator Museum Mulawarman (${shortenHex(walletAddress, 6, 4)})`,
  })

  // Logika Pencegahan Duplikasi Kode Artefak (Tema P2)
  const cleanDraftCode = draftForm.artifact_code?.trim().toLowerCase()
  const duplicateEdition = editions?.find(
    (ed) =>
      cleanDraftCode &&
      ed.artifactCode?.trim().toLowerCase() === cleanDraftCode &&
      Number(ed.version || 1) === 1
  )
  const isDuplicateCode = Boolean(duplicateEdition)

  const generateUniqueArtifactCode = (cat = draftForm.final_category) => {
    const prefixMap = {
      senjata_tradisional: 'MND',
      keramik_kuno: 'KRM',
      topeng_tradisional: 'TPG',
    }
    const prefix = prefixMap[cat] || 'ART'
    const existingNums =
      editions
        ?.map((e) => {
          const m = e.artifactCode?.match(new RegExp(`^${prefix}-(\\d+)`, 'i'))
          return m ? parseInt(m[1], 10) : 0
        })
        .filter(Boolean) || []
    const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1
    const newCode = `${prefix}-${String(nextNum).padStart(3, '0')}`
    setDraftForm((prev) => ({ ...prev, artifact_code: newCode, final_category: cat }))
  }

  // Step 3 IPFS & Mint State
  const [pinning, setPinning] = useState(false)
  const [pinnedBundle, setPinnedBundle] = useState(null)
  const [minting, setMinting] = useState(false)
  const [mintReceipt, setMintReceipt] = useState(null)
  const [mintError, setMintError] = useState(null)

  // Tab 3: Versioning State (v1 -> v2)
  const [parentTokenId, setParentTokenId] = useState(2)
  const [revisionNotes, setRevisionNotes] = useState(
    'Revisi Katalog v2: Menambahkan hasil analisis metalurgi bilah dan nomor registrasi Tropenmuseum TMnr 518-38.'
  )
  const [revisionEra, setRevisionEra] = useState(
    'Abad ke-19 (c. 1880, Terverifikasi TMnr 518-38), Kalimantan Timur'
  )
  const [publishingV2, setPublishingV2] = useState(false)
  const [v2Feedback, setV2Feedback] = useState(null)

  const confidenceThreshold = predictionResult?.confidence_threshold ?? 0.65
  const isConfidenceGatePassed = Boolean(
    predictionResult &&
    predictionResult.is_valid_museum_object &&
    (predictionResult.confidence ?? 0) >= confidenceThreshold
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

  // Step 1 Prediction handlers
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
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
        const dummyBlob = new Blob(['dummy_bytes_for_503'], { type: 'image/jpeg' })
        const f = new File([dummyBlob], 'simulasi_503.jpg', { type: 'image/jpeg' })
        await onRunPrediction(f, true)
        return
      }
      if (isOod) {
        const canvas = document.createElement('canvas')
        canvas.width = 160
        canvas.height = 160
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#eab308'
        ctx.fillRect(0, 0, 160, 160)
        const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9))
        const f = new File([blob], 'ood_anomali.jpg', { type: 'image/jpeg' })
        await executePrediction(f, false)
        return
      }

      let res = await fetch(`/sample-image/${category}/${filename}`)
      if (!res.ok) {
        res = await fetch(`/api/sample-image/${category}/${filename}`)
      }
      if (!res.ok) throw new Error('Gagal memuat berkas citra sampel.')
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
    setMintError(null)
    setPinnedBundle(null)
    setMintReceipt(null)
    setWizardStep(1)
    setProcessStage(2)
    try {
      const data = await onRunPrediction(file, simulate503)
      setPredictionResult(data)
      if (data?.suggested_draft) {
        const cat = data.suggested_draft.category || data.predicted_category || 'senjata_tradisional'
        const prefixMap = {
          senjata_tradisional: 'MND',
          keramik_kuno: 'KRM',
          topeng_tradisional: 'TPG',
        }
        const prefix = prefixMap[cat] || 'ART'
        const existingNums =
          editions
            ?.map((e) => {
              const m = e.artifactCode?.match(new RegExp(`^${prefix}-(\\d+)`, 'i'))
              return m ? parseInt(m[1], 10) : 0
            })
            .filter(Boolean) || []
        const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1
        const autoCode = `${prefix}-${String(nextNum).padStart(3, '0')}`

        setDraftForm({
          artifact_code: autoCode,
          name: data.suggested_draft.name || '',
          final_category: cat,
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

  // Step 3 Pinning
  const handlePinBundle = async () => {
    if (!isConfidenceGatePassed) {
      setMintError('Publikasi ditolak: Confidence harus minimal 65% dan objek harus lolos validasi OOD museum.')
      return
    }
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

  // Step 3 Minting
  const handleMintConfirmed = async () => {
    if (!pinnedBundle || !isConfidenceGatePassed) {
      setMintError('Minting ditolak: Objek belum lolos Confidence Gate (>= 65%) atau IPFS belum terdaftar.')
      return
    }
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
      setMintError(err.message || 'Transaksi minting gagal atau ditolak.')
    } finally {
      setMinting(false)
    }
  }

  // Tab 3: Publish v2
  const handlePublishV2 = async (e) => {
    e.preventDefault()
    setPublishingV2(true)
    setV2Feedback(null)
    try {
      const parentEd = editions.find((x) => x.tokenId === Number(parentTokenId)) || editions[0]
      const isLatest = !editions.some(
        (other) => other.artifactCode === parentEd.artifactCode && (other.version || 1) > (parentEd.version || 1)
      )
      if (!isLatest) {
        throw new Error(
          `Gagal menerbitkan revisi: Token #${parentEd.tokenId} bukan versi terbaru untuk ${parentEd.artifactCode}. Sesuai aturan linear versioning smart contract Tema P2, silakan pilih versi aktif terbaru.`
        )
      }
      const res = await onPublishNewVersion({
        parentEdition: parentEd,
        revisionNotes,
        revisionEra,
      })
      setV2Feedback({
        type: 'success',
        title: `Versi Lanjutan (v${res.version}.0) Berhasil Terbit`,
        detail: `Token #${res.tokenId} tercatat di blockchain merujuk parent Token #${parentEd.tokenId}. CID: ${shortenHex(res.metadataCid, 10, 8)}`,
      })
    } catch (err) {
      setV2Feedback({
        type: 'error',
        title: 'Penerbitan Versi Baru Gagal',
        detail: err.message || 'Gagal memanggil publishNewCatalogVersion.',
      })
    } finally {
      setPublishingV2(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-zinc-100">
          Studio Kurasi AI &amp; Penerbitan Koleksi
        </h1>
        <p className="text-xs text-zinc-400">
          Kelola ringkasan kuratorial, jalankan alur 3-Step AI Wizard, atau terbitkan edisi revisi berantai (v1 ke v2).
        </p>
      </div>

      {/* TAB 1: CURATOR OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Top 4 KPI Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">Koleksi Tersertifikasi</CardDescription>
                <CardTitle className="text-2xl font-bold text-zinc-100">{editions.length} Token</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-zinc-400 flex items-center justify-between">
                <span>Standar ERC-721</span>
                <Badge variant="verified">100% Valid</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">CNN MobileNetV2</CardDescription>
                <CardTitle className="text-2xl font-bold text-emerald-400">100.0%</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-zinc-400">
                Macro F1: 1.000 (33/33 Uji)
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">Baseline SVM (RBF)</CardDescription>
                <CardTitle className="text-2xl font-bold text-zinc-100">81.8%</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-zinc-400">
                HSV + GLCM (6 Error Uji)
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-zinc-400">Pemandu RAG</CardDescription>
                <CardTitle className="text-2xl font-bold text-zinc-100">10 / 10</CardTitle>
              </CardHeader>
              <CardContent className="text-[11px] text-emerald-400">
                Skenario Dialog Lulus
              </CardContent>
            </Card>
          </div>

          {/* Activity Table */}
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-semibold">Riwayat Penerbitan &amp; Transaksi On-Chain</CardTitle>
                <CardDescription className="text-xs text-zinc-400">
                  Daftar token artefak yang telah lolos verifikasi inferensi AI dan dibekukan ke IPFS.
                </CardDescription>
              </div>

              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  placeholder="Cari kode atau nama..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700"
                />
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Token ID</TableHead>
                  <TableHead>Kode &amp; Nama Artefak</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Versi</TableHead>
                  <TableHead>Gas Used</TableHead>
                  <TableHead>Status On-Chain</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEditions.map((ed) => (
                  <TableRow key={ed.tokenId}>
                    <TableCell className="font-mono font-bold text-zinc-200">#{ed.tokenId}</TableCell>
                    <TableCell>
                      <div className="font-medium text-zinc-100">{ed.name}</div>
                      <div className="font-mono text-[11px] text-zinc-500">
                        {ed.artifactCode} | CID: {shortenHex(ed.metadataCid, 8, 6)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[10px]">
                        {CATEGORY_LABELS[ed.category] || ed.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={ed.version > 1 ? 'warning' : 'outline'} className="text-[10px]">
                        v{ed.version}.0 {ed.parentTokenId ? `(<- #${ed.parentTokenId})` : ''}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-zinc-400">{ed.gasUsed}</TableCell>
                    <TableCell>
                      <Badge variant="verified">{ed.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {/* TAB 2: 3-STEP AI CATALOGING & MINT STUDIO */}
      {activeTab === 'wizard' && (
        <div className="space-y-5">
          {/* Process Stepper */}
          <ProcessStatusStepper currentStage={processStage} />

          {/* Stepper Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-zinc-900/60 border border-zinc-800">
            {[
              { step: 1, title: 'Step 1: Unggah & Inferensi AI' },
              { step: 2, title: 'Step 2: Review Kuratorial' },
              { step: 3, title: 'Step 3: Pin IPFS & Minting NFT' },
            ].map((s) => {
              const isLocked = s.step > 1 && !isConfidenceGatePassed
              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={isLocked}
                  onClick={() => !isLocked && setWizardStep(s.step)}
                  title={isLocked ? 'Terkunci: Harap unggah citra artefak valid (Confidence >= 65%) terlebih dahulu' : ''}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                    isLocked
                      ? 'text-zinc-600 cursor-not-allowed opacity-60'
                      : 'cursor-pointer',
                    wizardStep === s.step
                      ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                      : !isLocked && 'text-zinc-400 hover:text-zinc-200'
                  )}
                >
                  {s.title}
                </button>
              )
            })}
          </div>

          {/* STEP 1: UPLOAD & INFERENCE */}
          {wizardStep === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <Card className="lg:col-span-5 p-5 space-y-4">
                <div className="space-y-1">
                  <CardTitle className="text-sm font-semibold">1. Masukan Citra Artefak</CardTitle>
                  <CardDescription className="text-xs text-zinc-400">
                    Unggah citra atau gunakan sampel uji terstandarisasi untuk inferensi MobileNetV2 dan pembanding SVM.
                  </CardDescription>
                </div>

                <label className="flex flex-col items-center justify-center border border-dashed border-zinc-800 hover:border-zinc-700 rounded-lg p-6 bg-zinc-900/30 cursor-pointer transition-colors text-center">
                  <Upload className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200">Unggah Berkas Citra (JPG / PNG)</span>
                  <span className="text-[11px] text-zinc-500 mt-0.5">Resolusi minimal 50x50 piksel</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>

                <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                  <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Sampel Uji Cepat (Split Test)
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-between text-xs border-zinc-800"
                      disabled={predicting}
                      onClick={() => handleSampleSelect('senjata_tradisional', catalogSamples?.senjata_tradisional?.[0] || 'senjata_tradisional_001.jpg')}
                    >
                      <span>Mandau Pusaka (Senjata Tradisional)</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-between text-xs border-zinc-800"
                      disabled={predicting}
                      onClick={() => handleSampleSelect('keramik_kuno', catalogSamples?.keramik_kuno?.[0] || 'keramik_kuno_016.jpg')}
                    >
                      <span>Guci Dinasti Ming (Keramik Kuno)</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-between text-xs border-zinc-800"
                      disabled={predicting}
                      onClick={() => handleSampleSelect('topeng_tradisional', catalogSamples?.topeng_tradisional?.[0] || 'topeng_tradisional_004.jpg')}
                    >
                      <span>Topeng Kayu Hudoq (Topeng Tradisional)</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                  <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                    Uji Ketahanan &amp; Edge-Case
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" size="sm" disabled={predicting} onClick={() => handleSampleSelect('', '', true, false)}>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      OOD (&lt;65%)
                    </Button>
                    <Button variant="secondary" size="sm" disabled={predicting} onClick={() => handleSampleSelect('', '', false, true)}>
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                      Simulasi 503
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Inference Result */}
              <Card className="lg:col-span-7 p-5 flex flex-col justify-between">
                {predicting ? (
                  <div className="h-72 flex flex-col items-center justify-center space-y-2 text-zinc-400">
                    <RefreshCw className="w-6 h-6 animate-spin text-zinc-300" />
                    <div className="text-xs font-medium">Menjalankan inferensi CNN MobileNetV2 &amp; ekstraksi HSV/GLCM...</div>
                  </div>
                ) : predictionError ? (
                  <div className="p-4 rounded-lg bg-rose-950/30 border border-rose-900/60 text-rose-300 space-y-1 text-xs">
                    <div className="font-semibold flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-400" />
                      Proses Terhenti
                    </div>
                    <p>{predictionError}</p>
                  </div>
                ) : predictionResult ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant={predictionResult.is_valid_museum_object ? 'verified' : 'warning'}>
<<<<<<< HEAD
                        {predictionResult.is_valid_museum_object ? 'Confidence Gate Lulus' : 'Peringatan OOD / Confidence Rendah (<65%)'}
=======
                        {predictionResult.is_valid_museum_object
                          ? 'Confidence Gate Lulus'
                          : predictionResult.is_ood
                          ? 'Anomali OOD (Bukan Artefak)'
                          : 'Confidence Rendah (<65%)'}
>>>>>>> ffe28ab7d321c886e0f57737921af2d33cf72cf2
                      </Badge>
                      <span className="font-mono text-[11px] text-zinc-500">
                        Latency: {predictionResult.timing?.total_ms} ms
                      </span>
                    </div>

                    {predictionResult.warning_message && (
                      <div className="p-3 rounded-md bg-amber-950/30 border border-amber-900/50 text-amber-300 text-xs flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>{predictionResult.warning_message}</div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-5 h-44 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900">
                        <img src={predictionResult.image_base64} alt="Preview" width={300} height={176} loading="lazy" className="w-full h-full object-cover" />
                      </div>

                      <div className="md:col-span-7 space-y-2.5">
                        <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/60 space-y-1">
                          <div className="text-[11px] text-zinc-400">Model Utama: {predictionResult.model_name}</div>
                          <div className="font-bold text-sm text-zinc-100">{predictionResult.predicted_label}</div>
<<<<<<< HEAD
                          <div className={cn('text-xs font-semibold', predictionResult.is_valid_museum_object ? 'text-emerald-400' : 'text-amber-400')}>
=======
                          <div
                            className={cn(
                              'text-xs font-semibold',
                              predictionResult.is_valid_museum_object ? 'text-emerald-400' : 'text-amber-400'
                            )}
                          >
>>>>>>> ffe28ab7d321c886e0f57737921af2d33cf72cf2
                            Confidence: {(predictionResult.confidence * 100).toFixed(2)}%
                            {!predictionResult.is_valid_museum_object && ' (Ditahan di bawah ambang batas)'}
                          </div>
                        </div>

                        <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40 space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                            <span>Pembanding: {predictionResult.comparator_svm?.model}</span>
                            {predictionResult.comparator_svm && !predictionResult.comparator_svm.agrees_with_cnn && (
                              <span className="text-[10px] font-semibold text-amber-400">Berbeda dengan CNN</span>
                            )}
                          </div>
                          <div className="font-medium text-zinc-200">
                            Prediksi SVM: {CATEGORY_LABELS[predictionResult.comparator_svm?.predicted_category] || predictionResult.comparator_svm?.predicted_category}
                          </div>
                          <div className="text-[11px] text-zinc-400">
                            Confidence SVM: {((predictionResult.comparator_svm?.confidence || 0) * 100).toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    </div>

                    {!isConfidenceGatePassed && (
                      <div className="p-3 rounded-md bg-rose-950/35 border border-rose-800/70 text-rose-200 text-xs flex items-start gap-2">
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <strong>Publikasi ke Katalog Pengunjung Diblokir:</strong> Confidence di bawah ambang batas{' '}
                          <strong>{Math.round(confidenceThreshold * 100)}%</strong> atau bentuk visual tidak memenuhi syarat koleksi Museum Mulawarman. Unggah foto artefak museum yang valid untuk melanjutkan ke Step 2 &amp; Minting.
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex justify-end">
                      <Button
<<<<<<< HEAD
                        variant={isConfidenceGatePassed ? 'default' : 'outline'}
                        size="sm"
                        disabled={!isConfidenceGatePassed}
                        onClick={() => isConfidenceGatePassed && setWizardStep(2)}
                      >
                        <span>
                          {isConfidenceGatePassed
                            ? 'Lanjut ke Step 2: Review Kuratorial'
                            : `Publikasi Diblokir (Confidence < ${Math.round(confidenceThreshold * 100)}%)`}
=======
                        variant={predictionResult.is_valid_museum_object ? 'default' : 'secondary'}
                        size="sm"
                        onClick={() => setWizardStep(2)}
                      >
                        <span>
                          {predictionResult.is_valid_museum_object
                            ? 'Lanjut ke Step 2: Review Kuratorial'
                            : 'Lanjut ke Step 2: Koreksi Manual Kurator'}
>>>>>>> ffe28ab7d321c886e0f57737921af2d33cf72cf2
                        </span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="h-72 flex flex-col items-center justify-center text-center space-y-2 text-zinc-500">
                    <Cpu className="w-8 h-8 stroke-[1.5]" />
                    <div className="text-xs font-medium text-zinc-300">Belum Ada Citra yang Dianalisis</div>
                    <p className="text-[11px] max-w-xs">Pilih salah satu sampel uji atau unggah berkas citra artefak di sebelah kiri.</p>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* STEP 2: REVIEW */}
          {wizardStep === 2 && (
            <Card className="p-5 space-y-5">
              <div className="space-y-1 border-b border-zinc-800 pb-3">
                <CardTitle className="text-sm font-semibold">2. Tinjauan &amp; Kurasi Manusia (Human-in-the-Loop)</CardTitle>
                <CardDescription className="text-xs text-zinc-400">
                  Kurator memverifikasi dan menyetujui draf metadata sebelum dibekukan ke IPFS dan diterbitkan ke blockchain.
                </CardDescription>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-medium text-zinc-400">Kode Registrasi Artefak</label>
                    <button
                      type="button"
                      onClick={() => generateUniqueArtifactCode(draftForm.final_category)}
                      className="text-[11px] text-amber-400 hover:text-amber-300 font-mono transition cursor-pointer flex items-center gap-1"
                      title="Hitung dan masukkan kode unik berikutnya berdasarkan kategori"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Generate Kode Baru</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={draftForm.artifact_code}
                    onChange={(e) => setDraftForm({ ...draftForm, artifact_code: e.target.value.toUpperCase() })}
                    className={cn(
                      "w-full rounded-md bg-zinc-900 border px-3 py-1.5 font-mono text-zinc-100 transition-colors uppercase",
                      isDuplicateCode ? "border-rose-500 focus:ring-1 focus:ring-rose-500 text-rose-300 bg-rose-950/20" : "border-zinc-800"
                    )}
                    placeholder="Contoh: MND-005, KRM-003"
                  />
                  {isDuplicateCode && (
                    <div className="flex items-start gap-2 p-2.5 rounded-md bg-rose-950/50 border border-rose-800/80 text-[11px] text-rose-300 mt-1">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-semibold text-rose-200">
                          Duplikasi Kode Terdeteksi: "{draftForm.artifact_code}"
                        </p>
                        <p className="text-[10px] text-zinc-300 leading-relaxed">
                          Kode ini sudah terdaftar pada <strong>Token #{duplicateEdition.tokenId} ({duplicateEdition.name})</strong>. Sesuai aturan Smart Contract Tema P2, kode awal v1 wajib unik.
                        </p>
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => generateUniqueArtifactCode(draftForm.final_category)}
                            className="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40 text-[10px] font-medium transition cursor-pointer"
                          >
                            Ganti ke Kode Baru Unik
                          </button>
                          <button
                            type="button"
                            onClick={() => onTabChange('versioning')}
                            className="text-[10px] text-rose-400 underline hover:text-rose-300 cursor-pointer"
                          >
                            Atau Buat Revisi (v1 → v2)
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-zinc-400">Kategori Final Disetujui</label>
                  <select
                    value={draftForm.final_category}
                    onChange={(e) => setDraftForm({ ...draftForm, final_category: e.target.value })}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-zinc-100"
                  >
                    <option value="senjata_tradisional">Senjata Tradisional (Historika)</option>
                    <option value="keramik_kuno">Keramik Kuno (Keramologika)</option>
                    <option value="topeng_tradisional">Topeng Tradisional (Etnografika)</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="font-medium text-zinc-400">Nama Resmi Koleksi</label>
                  <input
                    type="text"
                    value={draftForm.name}
                    onChange={(e) => setDraftForm({ ...draftForm, name: e.target.value })}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-zinc-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-zinc-400">Periode &amp; Asal Temuan</label>
                  <input
                    type="text"
                    value={draftForm.era_and_origin}
                    onChange={(e) => setDraftForm({ ...draftForm, era_and_origin: e.target.value })}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-zinc-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-zinc-400">Lisensi Kuratorial</label>
                  <input
                    type="text"
                    value={draftForm.source_and_license}
                    onChange={(e) => setDraftForm({ ...draftForm, source_and_license: e.target.value })}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-zinc-100"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="font-medium text-zinc-400">Deskripsi Kuratorial</label>
                  <textarea
                    rows={3}
                    value={draftForm.description}
                    onChange={(e) => setDraftForm({ ...draftForm, description: e.target.value })}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-100 leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                <Button variant="outline" size="sm" onClick={() => setWizardStep(1)}>
                  Kembali
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  disabled={!isConfidenceGatePassed || isDuplicateCode || !draftForm.artifact_code.trim()}
                  onClick={() => {
                    if (!isConfidenceGatePassed || isDuplicateCode) return
                    setWizardStep(3)
                  }}
                  title={isDuplicateCode ? "Harap ganti kode artefak yang duplikat terlebih dahulu" : "Lanjut ke tahap IPFS & Minting"}
                >
                  <span>{isDuplicateCode ? "Kode Duplikat (Ganti Kode)" : "Setujui & Lanjut ke Step 3"}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          )}

          {/* STEP 3: IPFS & MINT */}
          {wizardStep === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <Card className="lg:col-span-6 p-5 space-y-4">
                <div className="space-y-1">
                  <Badge variant="outline" className="text-[10px]">Penyimpanan IPFS &amp; Smart Contract</Badge>
                  <CardTitle className="text-sm font-semibold mt-1">3. Pin ke IPFS &amp; Terbitkan Sertifikat</CardTitle>
                  <CardDescription className="text-xs text-zinc-400">
                    Bekukan berkas gambar dan metadata JSON ke IPFS, lalu terbitkan token ERC-721 ke blockchain.
                  </CardDescription>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-zinc-700"
                  disabled={pinning || !isConfidenceGatePassed}
                  onClick={handlePinBundle}
                >
                  <Database className="w-3.5 h-3.5" />
                  {pinning ? 'Membekukan ke IPFS...' : pinnedBundle ? 'Bundel IPFS Terdaftar (Klik Ulang)' : '1. Pin ke IPFS'}
                </Button>

                <div className="pt-3 border-t border-zinc-800 space-y-2">
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full"
                    disabled={!pinnedBundle || !isConfidenceGatePassed || minting}
                    onClick={handleMintConfirmed}
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    {minting ? 'Menunggu Konfirmasi Transaksi...' : '2. Tanda Tangani & Minting NFT'}
                  </Button>
                </div>

                {mintError && (
                  <div className="p-3 rounded-md bg-rose-950/30 border border-rose-900/60 text-rose-300 text-xs">
                    {mintError}
                  </div>
                )}

                {mintReceipt && (
                  <div className="p-3.5 rounded-md bg-emerald-950/30 border border-emerald-900/60 text-emerald-300 text-xs space-y-1 font-mono">
                    <div className="font-semibold text-emerald-200">Sertifikat Token #{mintReceipt.tokenId} Terbit!</div>
                    <div>TxHash: {shortenHex(mintReceipt.txHash, 14, 10)}</div>
                    <div>Gas: {mintReceipt.gasUsed} gas</div>
                  </div>
                )}
              </Card>

              {/* IPFS Inspector */}
              <Card className="lg:col-span-6 p-5 space-y-3">
                <CardTitle className="text-sm font-semibold">Inspektur Bundel IPFS &amp; SHA-256</CardTitle>

                {pinnedBundle ? (
                  <div className="space-y-3 text-xs font-mono">
                    <div className="p-3 rounded-md bg-zinc-900/60 border border-zinc-800 space-y-1 text-[11px]">
                      <div>Media CID: <span className="text-zinc-200">{pinnedBundle.media_pin?.cid}</span></div>
                      <div>Metadata CID: <span className="text-zinc-200">{pinnedBundle.metadata_pin?.cid}</span></div>
                      <div>SHA-256: <span className="text-emerald-400 break-all">{pinnedBundle.content_hash || pinnedBundle.solidity_content_hash_bytes32}</span></div>
                    </div>
                    <div className="p-3 rounded-md bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-300 max-h-56 overflow-auto">
                      <pre>{JSON.stringify(pinnedBundle.metadata_json, null, 2)}</pre>
                    </div>
                  </div>
                ) : (
                  <div className="h-56 flex flex-col items-center justify-center text-center text-zinc-500 text-xs">
                    <div>Menunggu eksekusi pinning IPFS...</div>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VERSIONING */}
      {activeTab === 'versioning' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-6 p-5 space-y-4">
            <div className="space-y-1">
              <CardTitle className="text-sm font-semibold">Penerbitan Versi Katalog Baru (`publishNewCatalogVersion`)</CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                Menerbitkan token versi baru (`v2`) yang merujuk `parentTokenId` tanpa menimpa sejarah versi `v1`.
              </CardDescription>
            </div>

            <form onSubmit={handlePublishV2} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Pilih Token Induk (`parentTokenId`)</label>
                <select
                  value={parentTokenId}
                  onChange={(e) => setParentTokenId(Number(e.target.value))}
                  className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-zinc-200"
                >
                  {editions.map((ed) => {
                    const isLatest = !editions.some(
                      (other) => other.artifactCode === ed.artifactCode && (other.version || 1) > (ed.version || 1)
                    )
                    return (
                      <option key={ed.tokenId} value={ed.tokenId} disabled={!isLatest}>
                        Token #{ed.tokenId} | {ed.artifactCode}: {ed.name} (v{ed.version}.0){!isLatest ? ' [Usang - Sudah Direvisi]' : ' (Versi Aktif)'}
                      </option>
                    )
                  })}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Pembaruan Periode / Asal Temuan</label>
                <input
                  type="text"
                  value={revisionEra}
                  onChange={(e) => setRevisionEra(e.target.value)}
                  className="w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Catatan Revisi Kuratorial</label>
                <textarea
                  rows={3}
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  className="w-full rounded-md bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-200 leading-relaxed"
                />
              </div>

              <Button type="submit" variant="default" className="w-full" disabled={publishingV2}>
                <History className="w-3.5 h-3.5" />
                {publishingV2 ? 'Menerbitkan Versi Lanjutan...' : `Terbitkan Versi Baru dari Token #${parentTokenId}`}
              </Button>
            </form>

            {v2Feedback && (
              <div
                className={cn(
                  'p-3 rounded-md border text-xs space-y-1',
                  v2Feedback.type === 'success'
                    ? 'bg-emerald-950/30 border-emerald-900/60 text-emerald-300'
                    : 'bg-rose-950/30 border-rose-900/60 text-rose-300'
                )}
              >
                <div className="font-semibold">{v2Feedback.title}</div>
                <p className="text-[11px] opacity-90">{v2Feedback.detail}</p>
              </div>
            )}
          </Card>

          <Card className="lg:col-span-6 p-5 space-y-3">
            <CardTitle className="text-sm font-semibold">Silsilah Rantai Revisi On-Chain</CardTitle>
            <div className="space-y-2 pt-1 text-xs">
              {editions.map((ed) => (
                <div
                  key={ed.tokenId}
                  className={cn(
                    'p-3 rounded-md border text-xs flex items-start justify-between gap-3',
                    ed.version > 1 ? 'border-amber-900/50 bg-amber-950/10 ml-4' : 'border-zinc-800 bg-zinc-900/40'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={ed.version > 1 ? 'warning' : 'secondary'} className="text-[10px]">
                        Token #{ed.tokenId} (v{ed.version}.0)
                      </Badge>
                      <span className="font-mono text-zinc-400">{ed.artifactCode}</span>
                    </div>
                    <div className="font-medium text-zinc-200 mt-1">{ed.name}</div>
                  </div>
                  <Badge variant="verified">Immutable</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
