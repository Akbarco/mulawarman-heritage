import React, { useState } from 'react'
import {
  Upload,
  Cpu,
  Database,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  History,
  ChevronRight,
  Search,
  RefreshCw,
  Layers,
  ShieldCheck,
  Sparkles,
  Activity,
  Copy,
  Check,
} from 'lucide-react'
import { Card, CardTitle, CardDescription } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { ProcessStatusStepper } from '../components/ui/stepper'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/table'
import { MetricCard } from '../components/ui/metric-card'
import { InteractiveBarChart } from '../components/ui/bar-chart'
import { shortenHex, cn } from '../lib/utils'
import { CATEGORY_LABELS } from '../data/museumData'

export function CuratorWorkspace({
  activeTab,
  onTabChange,
  editions,
  catalogSamples,
  evaluationData,
  walletAddress,
  isAuthorizedCurator,
  onRunPrediction,
  onPinToIpfs,
  onMintNft,
  onPublishNewVersion,
  globalSearch = '',
}) {
  const [activitySearch, setActivitySearch] = useState('')
  const [versionFilter, setVersionFilter] = useState('ALL')

  // 3-Step Wizard State
  const [wizardStep, setWizardStep] = useState(1)
  const [processStage, setProcessStage] = useState(1)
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

  // Dynamic metrics from evaluationData
  const aiReport = evaluationData?.ai_vision_evaluation || {}
  const llmReport = evaluationData?.llm_guide_evaluation || {}
  const cnnMetrics = aiReport.primary_model?.metrics || { accuracy: 1.0, macro_f1: 1.0, error_count: 0 }
  const svmMetrics = aiReport.baseline_comparators?.svm_rbf_color_glcm || {
    accuracy: 0.8182,
    macro_f1: 0.8217,
    error_count: 6,
  }
  const knnMetrics = aiReport.baseline_comparators?.knn_k5_color_glcm || {
    accuracy: 0.6364,
    macro_f1: 0.6327,
    error_count: 12,
  }
  const ragPassed = llmReport.passed_scenarios ?? 10
  const ragTotal = llmReport.total_scenarios ?? 10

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
  const [copiedJson, setCopiedJson] = useState(false)
  const [minting, setMinting] = useState(false)
  const [mintReceipt, setMintReceipt] = useState(null)
  const [mintError, setMintError] = useState(null)
  const [manualCuratorOverride, setManualCuratorOverride] = useState(false)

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
  const canProceedToCuratorialReview = Boolean(
    predictionResult && (isConfidenceGatePassed || manualCuratorOverride)
  )

  const effectiveQuery = (activitySearch || globalSearch).trim().toLowerCase()
  const filteredEditions = editions.filter((ed) => {
    const matchesVer =
      versionFilter === 'ALL'
        ? true
        : versionFilter === 'REVISED'
        ? Number(ed.version || 1) > 1
        : Number(ed.version || 1) === 1
    const matchesSearch =
      !effectiveQuery ||
      ed.name.toLowerCase().includes(effectiveQuery) ||
      ed.artifactCode.toLowerCase().includes(effectiveQuery) ||
      ed.category.toLowerCase().includes(effectiveQuery)
    return matchesVer && matchesSearch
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

      const res = await fetch(`/api/sample-image/${category}/${filename}`)
      if (!res.ok) throw new Error('Gagal memuat berkas citra sampel dari backend.')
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
    setManualCuratorOverride(false)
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
    if (!canProceedToCuratorialReview) {
      setMintError('Publikasi ditolak: Confidence di bawah 65% dan koreksi manual kurator belum diaktifkan.')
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
        allow_low_confidence_override: manualCuratorOverride,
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
    if (!pinnedBundle || !canProceedToCuratorialReview) {
      setMintError('Minting ditolak: Objek belum lolos Confidence Gate / koreksi kurator atau IPFS belum terdaftar.')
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
      setMintError(err.message || 'Transaksi gagal dikonfirmasi di smart contract.')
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
      const res = await onPublishNewVersion({
        parentEdition: parentEd,
        revisionNotes,
        revisionEra,
      })
      setV2Feedback({
        type: 'success',
        title: `Versi Lanjutan (v${res.version}.0) Berhasil Terbit`,
        detail: `Token #${res.tokenId} tercatat di blockchain merujuk parent Token #${parentEd.tokenId}. CID: ${shortenHex(
          res.metadataCid,
          10,
          8
        )}`,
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

  const benchmarkChartData = [
    {
      label: 'MobileNetV2',
      tooltipTitle: 'CNN MobileNetV2 (Fine-Tuned)',
      primary: Math.round((cnnMetrics.accuracy ?? 1) * 100),
      secondary: Math.round((cnnMetrics.macro_f1 ?? 1) * 100),
      primaryDisplay: `${((cnnMetrics.accuracy ?? 1) * 100).toFixed(1)}%`,
      secondaryDisplay: (cnnMetrics.macro_f1 ?? 1).toFixed(3),
      highlight: true,
    },
    {
      label: 'SVM RBF',
      tooltipTitle: 'SVM RBF + HSV/GLCM',
      primary: Math.round((svmMetrics.accuracy ?? 0.8182) * 100),
      secondary: Math.round((svmMetrics.macro_f1 ?? 0.8217) * 100),
      primaryDisplay: `${((svmMetrics.accuracy ?? 0.8182) * 100).toFixed(1)}%`,
      secondaryDisplay: (svmMetrics.macro_f1 ?? 0.8217).toFixed(3),
    },
    {
      label: 'KNN k=5',
      tooltipTitle: 'KNN Euclidean (k=5)',
      primary: Math.round((knnMetrics.accuracy ?? 0.6364) * 100),
      secondary: Math.round((knnMetrics.macro_f1 ?? 0.6327) * 100),
      primaryDisplay: `${((knnMetrics.accuracy ?? 0.6364) * 100).toFixed(1)}%`,
      secondaryDisplay: (knnMetrics.macro_f1 ?? 0.6327).toFixed(3),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Studio Kurasi AI &amp; Penerbitan Koleksi
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Pantau performa klasifikasi, jalankan alur 3-Step AI Studio, atau terbitkan revisi katalog berantai on-chain.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isAuthorizedCurator ? 'verified' : 'warning'} dot>
            {isAuthorizedCurator ? 'Kurator Terotorisasi' : 'Wallet Belum Terotorisasi'}
          </Badge>
          {activeTab !== 'wizard' && (
            <Button variant="default" size="sm" onClick={() => onTabChange('wizard')}>
              <Sparkles className="w-3.5 h-3.5" />
              Kurasi Koleksi Baru
            </Button>
          )}
        </div>
      </div>

      {/* TAB 1: CURATOR OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              icon={Layers}
              aura="indigo"
              value={`${editions.length} Token`}
              label="Koleksi Tersertifikasi"
              subtext="Standar ERC-721 + IPFS"
              actionLabel="Revisi v2"
              onAction={() => onTabChange('versioning')}
            />
            <MetricCard
              icon={Cpu}
              aura="sky"
              value={`${((cnnMetrics.accuracy ?? 1.0) * 100).toFixed(1)}%`}
              label="Akurasi CNN MobileNetV2"
              subtext={`Macro F1: ${(cnnMetrics.macro_f1 ?? 1.0).toFixed(3)} (${33 - (cnnMetrics.error_count ?? 0)}/33 Uji)`}
              actionLabel="Buka Studio"
              onAction={() => onTabChange('wizard')}
            />
            <MetricCard
              icon={Activity}
              aura="violet"
              value={`${((svmMetrics.accuracy ?? 0.8182) * 100).toFixed(1)}%`}
              label="Baseline SVM (RBF)"
              subtext={`HSV + GLCM (${svmMetrics.error_count ?? 6} Error Uji)`}
              badge={<Badge variant="secondary">Pembanding</Badge>}
            />
            <MetricCard
              icon={ShieldCheck}
              aura="emerald"
              value={`${ragPassed} / ${ragTotal}`}
              label="Pemandu Dialog RAG"
              subtext="Skenario evaluasi lulus"
              badge={<Badge variant="verified" dot>Aktif</Badge>}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Perbandingan Performa Model AI</CardTitle>
                  <CardDescription>
                    Evaluasi konsisten pada Test Split (N=33): Akurasi Uji vs Macro-F1 Score
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500" />
                    Akurasi
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-sky-400" />
                    Macro-F1
                  </span>
                </div>
              </div>

              <InteractiveBarChart
                data={benchmarkChartData}
                primaryLabel="Akurasi"
                secondaryLabel="Macro-F1"
                unit="%"
                maxVal={100}
                height={200}
              />
            </Card>

            <Card className="lg:col-span-5 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Aktivitas On-Chain Terkini</CardTitle>
                  <CardDescription>Riwayat minting &amp; revisi katalog terakhir</CardDescription>
                </div>
                <Badge variant="indigo">Live Ledger</Badge>
              </div>

              <div className="space-y-3">
                {editions.slice(0, 4).map((ed) => (
                  <div
                    key={ed.tokenId}
                    className="flex items-start justify-between gap-3 pb-3 last:pb-0 border-b last:border-b-0 border-slate-100 dark:border-[#323232]"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={cn(
                          'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-[11px] font-mono font-bold border',
                          ed.version > 1
                            ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                            : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
                        )}
                      >
                        #{ed.tokenId}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-neutral-100 truncate">
                          {ed.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-neutral-400 font-mono truncate">
                          {ed.artifactCode} • v{ed.version}.0 • {shortenHex(ed.txHash, 8, 6)}
                        </div>
                      </div>
                    </div>
                    <Badge variant={ed.version > 1 ? 'warning' : 'verified'} dot>
                      {ed.version > 1 ? `Revisi v${ed.version}` : 'Mint v1'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Daftar Penerbitan &amp; Kepercayaan Model</CardTitle>
                <CardDescription>
                  Token artefak yang telah diverifikasi AI Vision, di-pin ke IPFS, dan dicatat on-chain.
                </CardDescription>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center bg-slate-100 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] rounded-xl p-0.5 text-xs">
                  {[
                    { id: 'ALL', label: 'Semua' },
                    { id: 'V1', label: 'Edisi v1' },
                    { id: 'REVISED', label: 'Revisi v2+' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setVersionFilter(f.id)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer',
                        versionFilter === f.id
                          ? 'bg-white dark:bg-[#222222] text-indigo-700 dark:text-indigo-300 font-semibold shadow-2xs'
                          : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-neutral-200'
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={activitySearch || globalSearch}
                    onChange={(e) => setActivitySearch(e.target.value)}
                    placeholder="Cari kode atau nama..."
                    aria-label="Filter tabel penerbitan"
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] text-xs text-slate-900 dark:text-neutral-100 placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                  />
                </div>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Token ID</TableHead>
                  <TableHead>Kode &amp; Nama Artefak</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>AI Confidence</TableHead>
                  <TableHead>Gas Used</TableHead>
                  <TableHead>Status On-Chain</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEditions.map((ed) => {
                  const confPct = Math.round((ed.aiConfidence ?? 0.99) * 100)
                  return (
                    <TableRow key={ed.tokenId}>
                      <TableCell className="font-mono font-bold text-slate-900 dark:text-neutral-100">
                        #{ed.tokenId}
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-slate-900 dark:text-neutral-100">{ed.name}</div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-neutral-400">
                          {ed.artifactCode} (v{ed.version}.0) • CID: {shortenHex(ed.metadataCid, 8, 6)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{CATEGORY_LABELS[ed.category] || ed.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[120px]">
                          <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-neutral-300 tabular-nums w-9">
                            {confPct}%
                          </span>
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-[#2B2B2B] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400"
                              style={{ width: `${Math.min(100, confPct)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-slate-600 dark:text-neutral-400 tabular-nums">
                        {ed.gasUsed}
                      </TableCell>
                      <TableCell>
                        <Badge variant={ed.version > 1 ? 'warning' : 'verified'} dot>
                          {ed.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}

      {/* TAB 2: 3-STEP AI CATALOGING & MINT STUDIO */}
      {activeTab === 'wizard' && (
        <div className="space-y-5">
          <ProcessStatusStepper currentStage={processStage} />

          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#222222] border border-slate-200 dark:border-[#323232] shadow-2xs">
            {[
              { step: 1, title: 'Step 1: Unggah & Inferensi AI' },
              { step: 2, title: 'Step 2: Review Kuratorial' },
              { step: 3, title: 'Step 3: Pin IPFS & Minting NFT' },
            ].map((s) => {
              const isLocked = s.step > 1 && !canProceedToCuratorialReview
              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={isLocked}
                  onClick={() => !isLocked && setWizardStep(s.step)}
                  title={
                    isLocked
                      ? 'Terkunci: Harap unggah citra artefak valid (Confidence >= 65%) atau aktifkan koreksi manual kurator terlebih dahulu'
                      : ''
                  }
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all',
                    isLocked ? 'text-slate-400 dark:text-neutral-500 cursor-not-allowed opacity-60' : 'cursor-pointer',
                    wizardStep === s.step
                      ? 'bg-indigo-600 dark:bg-indigo-500 text-white font-semibold shadow-2xs'
                      : !isLocked && 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-[#303030] hover:text-slate-900 dark:hover:text-neutral-100'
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
                  <CardTitle>1. Masukan Citra Artefak</CardTitle>
                  <CardDescription>
                    Unggah foto atau gunakan sampel split test untuk inferensi MobileNetV2 + pembanding SVM.
                  </CardDescription>
                </div>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-[#3D3D3D] hover:border-indigo-400 dark:hover:border-indigo-500 rounded-2xl p-6 bg-slate-50/70 dark:bg-[#262626] hover:bg-indigo-50/30 dark:hover:bg-indigo-500/15 cursor-pointer transition-all text-center group">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#222222] border border-slate-200 dark:border-[#3D3D3D] flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-2.5 shadow-2xs group-hover:scale-105 transition-transform">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-slate-900 dark:text-neutral-100">
                    Unggah Berkas Citra (JPG / PNG)
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-neutral-400 mt-0.5">
                    Resolusi minimal 50x50 piksel, maks. 10 MB
                  </span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-[#323232]">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 uppercase tracking-wider">
                    Sampel Uji Cepat (Split Test)
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-between"
                      disabled={predicting}
                      onClick={() =>
                        handleSampleSelect(
                          'senjata_tradisional',
                          catalogSamples?.senjata_tradisional?.[0] || 'senjata_tradisional_001.jpg'
                        )
                      }
                    >
                      <span>Mandau Pusaka (Senjata Tradisional)</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-between"
                      disabled={predicting}
                      onClick={() =>
                        handleSampleSelect(
                          'keramik_kuno',
                          catalogSamples?.keramik_kuno?.[0] || 'keramik_kuno_016.jpg'
                        )
                      }
                    >
                      <span>Guci Dinasti Ming (Keramik Kuno)</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-between"
                      disabled={predicting}
                      onClick={() =>
                        handleSampleSelect(
                          'topeng_tradisional',
                          catalogSamples?.topeng_tradisional?.[0] || 'topeng_tradisional_004.jpg'
                        )
                      }
                    >
                      <span>Topeng Kayu Hudoq (Topeng Tradisional)</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-[#323232]">
                  <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                    Uji Ketahanan Kurasi (Edge-Case)
                  </div>
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full text-xs"
                      disabled={predicting}
                      onClick={() => handleSampleSelect('', '', true, false)}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 mr-1.5" />
                      Uji Sampel Anomali / OOD (&lt;65%)
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Inference Result */}
              <Card className="lg:col-span-7 p-5 flex flex-col justify-between">
                {predicting ? (
                  <div className="h-72 flex flex-col items-center justify-center space-y-2.5 text-slate-500 dark:text-neutral-400">
                    <RefreshCw className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" />
                    <div className="text-xs font-medium text-slate-700 dark:text-neutral-300">
                      Menjalankan inferensi CNN MobileNetV2 &amp; deteksi OOD...
                    </div>
                  </div>
                ) : predictionError ? (
                  <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200 space-y-1.5 text-xs">
                    <div className="font-semibold flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      Proses Inferensi Terhenti
                    </div>
                    <p>{predictionError}</p>
                  </div>
                ) : predictionResult ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant={predictionResult.is_valid_museum_object ? 'verified' : 'warning'} dot>
                        {predictionResult.is_valid_museum_object
                          ? 'Confidence Gate Lulus'
                          : predictionResult.is_ood
                          ? 'Anomali OOD (Bukan Artefak <65%)'
                          : 'Confidence Rendah (<65%)'}
                      </Badge>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-neutral-400 tabular-nums">
                        Latency: {predictionResult.timing?.total_ms} ms
                      </span>
                    </div>

                    {predictionResult.warning_message && (
                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="leading-relaxed">{predictionResult.warning_message}</div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-5 h-44 rounded-xl overflow-hidden border border-slate-200 dark:border-[#3D3D3D] bg-slate-100 dark:bg-[#2B2B2B]">
                        <img
                          src={predictionResult.image_base64}
                          alt="Preview artefak"
                          width={300}
                          height={176}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="md:col-span-7 space-y-2.5">
                        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#3B3B3B] bg-slate-50/80 dark:bg-[#282828] space-y-1">
                          <div className="text-[11px] text-slate-500 dark:text-neutral-400">
                            Model Utama: {predictionResult.model_name}
                          </div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white">
                            {predictionResult.predicted_label}
                          </div>
                          <div
                            className={cn(
                              'text-xs font-semibold tabular-nums',
                              predictionResult.is_valid_museum_object
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            )}
                          >
                            Confidence: {(predictionResult.confidence * 100).toFixed(2)}%
                            {!predictionResult.is_valid_museum_object && ' (Ditahan di bawah ambang batas)'}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#3B3B3B] bg-white dark:bg-[#222222] space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
                            <span>Pembanding: {predictionResult.comparator_svm?.model}</span>
                            {predictionResult.comparator_svm && !predictionResult.comparator_svm.agrees_with_cnn && (
                              <Badge variant="warning">Berbeda dengan CNN</Badge>
                            )}
                          </div>
                          <div className="font-semibold text-slate-800 dark:text-neutral-200">
                            Prediksi SVM:{' '}
                            {CATEGORY_LABELS[predictionResult.comparator_svm?.predicted_category] ||
                              predictionResult.comparator_svm?.predicted_category}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-neutral-400 tabular-nums">
                            Confidence SVM: {((predictionResult.comparator_svm?.confidence || 0) * 100).toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    </div>

                    {predictionResult.probabilities && (
                      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-[#323232] bg-slate-50/50 dark:bg-[#262626] space-y-2">
                        <div className="text-[11px] font-semibold text-slate-600 dark:text-neutral-300 uppercase tracking-wider">
                          Distribusi Probabilitas Softmax
                        </div>
                        <div className="space-y-1.5">
                          {Object.entries(predictionResult.probabilities).map(([clsKey, probVal]) => {
                            const pct = Math.round(probVal * 100)
                            return (
                              <div key={clsKey} className="flex items-center gap-3 text-[11px]">
                                <span className="w-44 sm:w-48 text-slate-700 dark:text-neutral-300 font-medium truncate shrink-0">
                                  {CATEGORY_LABELS[clsKey] || clsKey}
                                </span>
                                <div className="flex-1 h-2 rounded-full bg-slate-200/80 dark:bg-[#383838] overflow-hidden">
                                  <div
                                    className={cn(
                                      'h-full rounded-full transition-all duration-300',
                                      clsKey === predictionResult.predicted_category
                                        ? 'bg-indigo-600 dark:bg-indigo-400'
                                        : 'bg-slate-400 dark:bg-neutral-500'
                                    )}
                                    style={{ width: `${Math.max(2, pct)}%` }}
                                  />
                                </div>
                                <span className="w-11 text-right font-mono font-semibold text-slate-800 dark:text-neutral-200 tabular-nums">
                                  {pct}%
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {!isConfidenceGatePassed && (
                      <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200 text-xs space-y-2.5">
                        <div className="flex items-start gap-2.5">
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          <div>
                            <strong>Auto-Publish Ditahan (Confidence Gate &lt; {Math.round(confidenceThreshold * 100)}%):</strong>{' '}
                            Prediksi otomatis berada di bawah ambang batas atau terdeteksi sebagai citra ambigu/OOD. Sesuai Skenario 4 (Human-in-the-Loop), Kurator dapat membatalkan unggahan atau mengaktifkan koreksi manual untuk menetapkan kategori di Step 2.
                          </div>
                        </div>
                        <label className="flex items-center gap-2 pt-1 cursor-pointer select-none font-semibold text-amber-900 dark:text-amber-200">
                          <input
                            type="checkbox"
                            checked={manualCuratorOverride}
                            onChange={(e) => setManualCuratorOverride(e.target.checked)}
                            className="rounded border-rose-300 dark:border-rose-700 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span>Aktifkan Koreksi Manual Kurator (Human-in-the-Loop Override) untuk lanjut ke Step 2</span>
                        </label>
                      </div>
                    )}

                    <div className="pt-1 flex justify-end">
                      <Button
                        variant={canProceedToCuratorialReview ? 'default' : 'outline'}
                        size="sm"
                        disabled={!canProceedToCuratorialReview}
                        onClick={() => canProceedToCuratorialReview && setWizardStep(2)}
                      >
                        <span>
                          {isConfidenceGatePassed
                            ? 'Lanjut ke Step 2: Review Kuratorial'
                            : manualCuratorOverride
                            ? 'Lanjut ke Step 2 (Koreksi Manual Kurator)'
                            : `Publikasi Diblokir (Confidence < ${Math.round(confidenceThreshold * 100)}%)`}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="h-72 flex flex-col items-center justify-center text-center space-y-2 text-slate-500 dark:text-neutral-400">
                    <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] flex items-center justify-center text-slate-400">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-neutral-200">
                      Belum Ada Citra yang Dianalisis
                    </div>
                    <p className="text-xs max-w-xs text-slate-500 dark:text-neutral-400">
                      Pilih salah satu sampel split test atau unggah berkas citra artefak di panel kiri.
                    </p>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* STEP 2: CURATORIAL REVIEW */}
          {wizardStep === 2 && (
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="space-y-1 border-b border-slate-200 dark:border-[#323232] pb-3.5">
                <CardTitle>2. Tinjauan &amp; Kurasi Manusia (Human-in-the-Loop)</CardTitle>
                <CardDescription>
                  Verifikasi kode unik katalog dan deskripsi sebelum dibekukan ke IPFS serta dicatat ke smart contract.
                </CardDescription>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label htmlFor="draft-artifact-code" className="font-semibold text-slate-700 dark:text-neutral-300 block">
                    Kode Artefak (Wajib Unik untuk v1)
                  </label>
                  <input
                    id="draft-artifact-code"
                    type="text"
                    value={draftForm.artifact_code}
                    onChange={(e) => setDraftForm({ ...draftForm, artifact_code: e.target.value })}
                    className={cn(
                      'w-full rounded-xl border px-3 py-2 font-mono uppercase focus:outline-none focus:ring-2 transition-colors',
                      isDuplicateCode
                        ? 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 focus:border-rose-500'
                        : 'border-slate-200 dark:border-[#3D3D3D] bg-slate-50 dark:bg-[#2B2B2B] text-slate-900 dark:text-neutral-100 focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400'
                    )}
                    placeholder="Contoh: MND-005, KRM-003"
                  />
                  {isDuplicateCode && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-[11px] text-rose-900 dark:text-rose-200 mt-1">
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-1.5">
                        <p className="font-semibold">
                          Duplikasi Kode Terdeteksi: &quot;{draftForm.artifact_code}&quot;
                        </p>
                        <p className="opacity-90 leading-relaxed">
                          Sudah terdaftar pada{' '}
                          <strong>
                            Token #{duplicateEdition.tokenId} ({duplicateEdition.name})
                          </strong>
                          . Kode v1 wajib unik sesuai kontrak pintar.
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => generateUniqueArtifactCode(draftForm.final_category)}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#222222] hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            Buat Kode Unik Otomatis
                          </button>
                          <button
                            type="button"
                            onClick={() => onTabChange('versioning')}
                            className="text-[11px] text-rose-700 dark:text-rose-300 font-semibold underline cursor-pointer"
                          >
                            Buat Revisi (v1 -&gt; v2)
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="draft-final-cat" className="font-semibold text-slate-700 dark:text-neutral-300 block">
                    Kategori Final Disetujui
                  </label>
                  <select
                    id="draft-final-cat"
                    value={draftForm.final_category}
                    onChange={(e) => setDraftForm({ ...draftForm, final_category: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                  >
                    <option value="senjata_tradisional">Senjata Tradisional (Historika)</option>
                    <option value="keramik_kuno">Keramik Kuno (Keramologika)</option>
                    <option value="topeng_tradisional">Topeng Tradisional (Etnografika)</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="draft-name" className="font-semibold text-slate-700 dark:text-neutral-300 block">
                    Nama Resmi Koleksi
                  </label>
                  <input
                    id="draft-name"
                    type="text"
                    value={draftForm.name}
                    onChange={(e) => setDraftForm({ ...draftForm, name: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="draft-era" className="font-semibold text-slate-700 dark:text-neutral-300 block">
                    Periode &amp; Asal Temuan
                  </label>
                  <input
                    id="draft-era"
                    type="text"
                    value={draftForm.era_and_origin}
                    onChange={(e) => setDraftForm({ ...draftForm, era_and_origin: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="draft-license" className="font-semibold text-slate-700 dark:text-neutral-300 block">
                    Lisensi Kuratorial
                  </label>
                  <input
                    id="draft-license"
                    type="text"
                    value={draftForm.source_and_license}
                    onChange={(e) => setDraftForm({ ...draftForm, source_and_license: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="draft-desc" className="font-semibold text-slate-700 dark:text-neutral-300 block">
                    Deskripsi Kuratorial
                  </label>
                  <textarea
                    id="draft-desc"
                    rows={3}
                    value={draftForm.description}
                    onChange={(e) => setDraftForm({ ...draftForm, description: e.target.value })}
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] p-3 text-slate-900 dark:text-neutral-100 leading-relaxed focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                  />
                </div>

                <div className="md:col-span-2 space-y-2 pt-2 border-t border-slate-100 dark:border-[#323232]">
                  <label className="font-semibold text-slate-700 dark:text-neutral-300 block text-xs">
                    Target Alamat Penerima Token NFT (Recipient)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDraftForm((prev) => ({ ...prev, recipientAddress: walletAddress }))}
                      className={cn(
                        'p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer',
                        !draftForm.recipientAddress || draftForm.recipientAddress === walletAddress
                          ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-900 dark:text-indigo-200 font-medium'
                          : 'border-slate-200 dark:border-[#3B3B3B] bg-slate-50 dark:bg-[#282828] text-slate-600 dark:text-neutral-400'
                      )}
                    >
                      <div className="font-semibold text-slate-900 dark:text-neutral-100">
                        Inventori Museum (Dompet Kurator)
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                        {shortenHex(walletAddress, 7, 5)}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!draftForm.recipientAddress || draftForm.recipientAddress === walletAddress) {
                          setDraftForm((prev) => ({
                            ...prev,
                            recipientAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
                          }))
                        }
                      }}
                      className={cn(
                        'p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer',
                        draftForm.recipientAddress && draftForm.recipientAddress !== walletAddress
                          ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-900 dark:text-indigo-200 font-medium'
                          : 'border-slate-200 dark:border-[#3B3B3B] bg-slate-50 dark:bg-[#282828] text-slate-600 dark:text-neutral-400'
                      )}
                    >
                      <div className="font-semibold text-slate-900 dark:text-neutral-100">
                        Dompet Kolektor / Pengunjung
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-neutral-400">
                        Terbitkan langsung ke alamat publik
                      </div>
                    </button>
                  </div>

                  {draftForm.recipientAddress && draftForm.recipientAddress !== walletAddress && (
                    <div className="pt-1">
                      <input
                        type="text"
                        value={draftForm.recipientAddress}
                        onChange={(e) =>
                          setDraftForm((prev) => ({ ...prev, recipientAddress: e.target.value }))
                        }
                        placeholder="0x..."
                        className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-xs font-mono text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 border-t border-slate-200 dark:border-[#323232]">
                <Button variant="outline" size="sm" onClick={() => setWizardStep(1)}>
                  Kembali ke Step 1
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  disabled={!canProceedToCuratorialReview || isDuplicateCode || !draftForm.artifact_code.trim()}
                  onClick={() => {
                    if (!canProceedToCuratorialReview || isDuplicateCode) return
                    setWizardStep(3)
                  }}
                >
                  <span>{isDuplicateCode ? 'Kode Duplikat (Ganti Kode)' : 'Setujui & Lanjut ke Step 3'}</span>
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
                  <Badge variant="indigo">Penyimpanan IPFS &amp; Smart Contract</Badge>
                  <CardTitle className="pt-1">3. Pin ke IPFS &amp; Terbitkan Sertifikat</CardTitle>
                  <CardDescription>
                    Bekukan berkas gambar dan metadata JSON ke IPFS, lalu terbitkan token ERC-721 ke blockchain.
                  </CardDescription>
                </div>

                {!isAuthorizedCurator && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Wallet aktif Anda saat ini tidak berstatus kurator terotorisasi. Transaksi on-chain mungkin di-revert dengan <code>NotAuthorizedCurator</code>.
                    </span>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={pinning || !canProceedToCuratorialReview}
                    onClick={handlePinBundle}
                  >
                    <Database className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    {pinning
                      ? 'Membekukan ke IPFS...'
                      : pinnedBundle
                      ? 'Bundel IPFS Terdaftar (Klik Ulang)'
                      : '1. Pin Foto & Metadata ke IPFS'}
                  </Button>

                  <Button
                    variant="default"
                    size="sm"
                    className="w-full"
                    disabled={!pinnedBundle || !canProceedToCuratorialReview || minting}
                    onClick={handleMintConfirmed}
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    {minting ? 'Menunggu Konfirmasi Transaksi...' : '2. Tanda Tangani & Minting NFT'}
                  </Button>
                </div>

                {mintError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200 text-xs">
                    {mintError}
                  </div>
                )}

                {mintReceipt && (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200 text-xs space-y-1 font-mono">
                    <div className="font-sans font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Sertifikat Token #{mintReceipt.tokenId} Terbit On-Chain!
                    </div>
                    <div>TxHash: {shortenHex(mintReceipt.txHash, 14, 10)}</div>
                    <div>Gas: {mintReceipt.gasUsed} gas</div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-[#323232] flex justify-start">
                  <Button variant="ghost" size="sm" onClick={() => setWizardStep(2)}>
                    Kembali ke Step 2
                  </Button>
                </div>
              </Card>

              {/* IPFS Inspector */}
              <Card className="lg:col-span-6 p-5 space-y-3">
                <CardTitle>Inspektur Bundel IPFS &amp; SHA-256</CardTitle>

                {pinnedBundle ? (
                  <div className="space-y-3 text-xs font-mono">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#282828] border border-slate-200 dark:border-[#3B3B3B] space-y-1.5 text-[11px]">
                      <div>
                        <span className="text-slate-500 dark:text-neutral-400">Media CID:</span>{' '}
                        <span className="text-slate-900 dark:text-neutral-100 font-semibold break-all">
                          {pinnedBundle.media_pin?.cid}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-neutral-400">Metadata CID:</span>{' '}
                        <span className="text-slate-900 dark:text-neutral-100 font-semibold break-all">
                          {pinnedBundle.metadata_pin?.cid}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-neutral-400">SHA-256:</span>{' '}
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold break-all">
                          {pinnedBundle.content_hash || pinnedBundle.solidity_content_hash_bytes32}
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-900 dark:bg-[#161616] border border-slate-800 dark:border-[#323232] overflow-hidden">
                      <div className="px-3.5 py-2 border-b border-slate-800 dark:border-[#2a2a2a] flex items-center justify-between text-[11px] text-slate-400 dark:text-neutral-400 font-sans">
                        <span>Pratinjau JSON Standar ERC-721:</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(JSON.stringify(pinnedBundle.metadata_json, null, 2))
                            setCopiedJson(true)
                            setTimeout(() => setCopiedJson(false), 2000)
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                        >
                          {copiedJson ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin JSON</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="p-3.5 text-[11px] text-slate-200 dark:text-neutral-200 max-h-60 overflow-y-auto">
                        <pre className="whitespace-pre-wrap break-all font-mono leading-relaxed select-text">
                          {JSON.stringify(pinnedBundle.metadata_json, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-56 flex flex-col items-center justify-center text-center text-slate-400 dark:text-neutral-400 text-xs border border-dashed border-slate-200 dark:border-[#3D3D3D] rounded-xl bg-slate-50/50 dark:bg-[#252525]">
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
              <CardTitle>Penerbitan Versi Katalog Baru (publishNewCatalogVersion)</CardTitle>
              <CardDescription>
                Menerbitkan token versi lanjutan (v2+) yang merujuk parentTokenId tanpa menimpa sejarah versi awal.
              </CardDescription>
            </div>

            <form onSubmit={handlePublishV2} className="space-y-3.5 text-xs">
              <div className="space-y-1.5">
                <label htmlFor="v2-parent-select" className="text-slate-700 dark:text-neutral-300 font-semibold block">
                  Pilih Token Induk (Versi Aktif Terbaru)
                </label>
                <select
                  id="v2-parent-select"
                  value={parentTokenId}
                  onChange={(e) => setParentTokenId(Number(e.target.value))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                >
                  {editions.map((ed) => {
                    const isLatest = !editions.some(
                      (other) => other.artifactCode === ed.artifactCode && (other.version || 1) > (ed.version || 1)
                    )
                    return (
                      <option key={ed.tokenId} value={ed.tokenId} disabled={!isLatest}>
                        Token #{ed.tokenId} | {ed.artifactCode}: {ed.name} (v{ed.version}.0)
                        {!isLatest ? ' [Usang - Sudah Direvisi]' : ' (Versi Aktif)'}
                      </option>
                    )
                  })}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="v2-era-input" className="text-slate-700 dark:text-neutral-300 font-semibold block">
                  Pembaruan Periode / Asal Temuan
                </label>
                <input
                  id="v2-era-input"
                  type="text"
                  value={revisionEra}
                  onChange={(e) => setRevisionEra(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] px-3 py-2 text-slate-900 dark:text-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="v2-notes-input" className="text-slate-700 dark:text-neutral-300 font-semibold block">
                  Catatan Revisi Kuratorial
                </label>
                <textarea
                  id="v2-notes-input"
                  rows={3}
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#2B2B2B] border border-slate-200 dark:border-[#3D3D3D] p-3 text-slate-900 dark:text-neutral-100 leading-relaxed focus:outline-none focus:bg-white dark:focus:bg-[#222222] focus:border-indigo-400"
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
                  'p-3.5 rounded-xl border text-xs space-y-1',
                  v2Feedback.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/80 text-rose-900 dark:text-rose-200'
                )}
              >
                <div className="font-semibold">{v2Feedback.title}</div>
                <p className="text-[11px] opacity-90">{v2Feedback.detail}</p>
              </div>
            )}
          </Card>

          <Card className="lg:col-span-6 p-5 space-y-3.5">
            <div>
              <CardTitle>Silsilah Rantai Revisi On-Chain</CardTitle>
              <CardDescription>Setiap versi baru terikat permanen pada token pendahulunya.</CardDescription>
            </div>
            <div className="space-y-2.5 pt-1 text-xs">
              {editions.map((ed) => (
                <div
                  key={ed.tokenId}
                  className={cn(
                    'p-3.5 rounded-xl border text-xs flex items-start justify-between gap-3',
                    ed.version > 1
                      ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 ml-4'
                      : 'border-slate-200 dark:border-[#323232] bg-slate-50/70 dark:bg-[#262626]'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={ed.version > 1 ? 'warning' : 'indigo'}>
                        Token #{ed.tokenId} (v{ed.version}.0)
                      </Badge>
                      <span className="font-mono text-slate-500 dark:text-neutral-400">{ed.artifactCode}</span>
                      {ed.parentTokenId > 0 && (
                        <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400">
                          &lt;- Induk #{ed.parentTokenId}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-neutral-100 mt-1.5">{ed.name}</div>
                  </div>
                  <Badge variant="verified" dot>Immutable</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
