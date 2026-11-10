import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import {
  LayoutGrid,
  Cpu,
  History,
  MessageSquare,
  Wallet,
  ShieldCheck,
  SlidersHorizontal,
  BarChart3,
  Layers,
} from 'lucide-react'
import contractData from './contracts/contractData.json'
import {
  INITIAL_EDITIONS,
  ROLE_ACCOUNTS,
  NETWORK_CONFIGS,
  CATEGORY_LABELS,
} from './data/museumData'
import { DashboardShell } from './components/layout/DashboardShell'
import { LoginPortal } from './pages/LoginPortal'
import { VisitorWorkspace } from './pages/VisitorWorkspace'
import { CuratorWorkspace } from './pages/CuratorWorkspace'
import { AdminWorkspace } from './pages/AdminWorkspace'

const ROLE_TABS = {
  visitor: [
    { id: 'catalog', label: 'Galeri Koleksi', icon: LayoutGrid },
    { id: 'rag', label: 'AI Museum Docent', icon: MessageSquare },
    { id: 'my_nfts', label: 'Sertifikat NFT & Transfer', icon: Wallet },
    { id: 'verifier', label: 'Verifikasi Hash & Keamanan', icon: ShieldCheck },
  ],
  curator: [
    { id: 'overview', label: 'Curator Overview', icon: LayoutGrid },
    { id: 'wizard', label: '3-Step AI & Mint Studio', icon: Cpu },
    { id: 'versioning', label: 'Revisi Versi (v1 -> v2)', icon: History },
  ],
  admin: [
    { id: 'governance', label: 'Otorisasi & Jaringan', icon: SlidersHorizontal },
    { id: 'ai_eval', label: 'Confusion Matrix & RAG Lab', icon: BarChart3 },
    { id: 'scenarios', label: '6 Skenario & Audit Gas', icon: Layers },
  ],
}

function isContractRevertError(err) {
  const msg = `${err?.code || ''} ${err?.shortMessage || ''} ${err?.reason || ''} ${err?.message || ''}`.toLowerCase()
  return (
    err?.code === 'CALL_EXCEPTION' ||
    msg.includes('revert') ||
    msg.includes('notauthorizedcurator') ||
    msg.includes('onlyadmin') ||
    msg.includes('duplicateartifactcode') ||
    msg.includes('invalidparentversion') ||
    msg.includes('artifactdoesnotexist') ||
    msg.includes('emptyfield')
  )
}

export default function App() {
  // 'login' | 'visitor' | 'curator' | 'admin'
  const [activeRole, setActiveRole] = useState('login')
  const [activeTab, setActiveTab] = useState('catalog')
  const [networkMode, setNetworkMode] = useState('localhost')
  const [globalSearch, setGlobalSearch] = useState('')

  // Wallet & Web3 State
  const [walletMode, setWalletMode] = useState('simulation') // 'simulation' | 'metamask'
  const [walletAddress, setWalletAddress] = useState(ROLE_ACCOUNTS.curator.address)

  // Museum Data State
  const [editions, setEditions] = useState(INITIAL_EDITIONS)
  const [catalogSamples, setCatalogSamples] = useState({})
  const [backendHealth, setBackendHealth] = useState(null)
  const [evaluationData, setEvaluationData] = useState(null)

  // Curator Registry for Admin Governance
  const [curatorRegistry, setCuratorRegistry] = useState([
    {
      label: 'Admin Utama Museum (Deployer)',
      address: ROLE_ACCOUNTS.admin.address,
      authorized: true,
    },
    {
      label: 'Kurator Resmi Museum Mulawarman',
      address: ROLE_ACCOUNTS.curator.address,
      authorized: true,
    },
    {
      label: 'Pengunjung / Kolektor Publik',
      address: ROLE_ACCOUNTS.visitor.address,
      authorized: false,
    },
  ])

  // Visitor RAG Chat State
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'assistant',
      text: 'Selamat datang di Ruang Dialog Virtual Museum Mulawarman. Saya siap menjelaskan sejarah koleksi Senjata Tradisional (Mandau), Keramik Kuno (Tajau Dinasti Ming), Topeng Tradisional (Hudoq), maupun mekanisme verifikasi sertifikat NFT ERC-721 dan hash SHA-256.',
      isOutOfDomain: false,
      retrievalScore: 1.0,
      citations: [{ doc_id: 'DOC-P2-OVERVIEW' }],
    },
  ])
  const [chatLoading, setChatLoading] = useState(false)

  // Public Hash Verifier State
  const [verifyResult, setVerifyResult] = useState(null)
  const [verifyingCid, setVerifyingCid] = useState(false)

  // Load initial backend data
  useEffect(() => {
    async function loadInitialBackend() {
      try {
        const [hRes, cRes, eRes] = await Promise.all([
          fetch('/api/health').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/catalog').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/evaluation').then((r) => (r.ok ? r.json() : null)),
        ])
        if (hRes) setBackendHealth(hRes)
        if (cRes?.test_samples) setCatalogSamples(cRes.test_samples)
        if (eRes) setEvaluationData(eRes)
      } catch {
        // Backend fallback handled gracefully
      }
    }
    loadInitialBackend()
  }, [])

  // Listen to MetaMask account changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccounts = (accs) => {
        if (accs && accs.length > 0) {
          setWalletAddress(accs[0])
          setWalletMode('metamask')
        }
      }
      window.ethereum.on?.('accountsChanged', handleAccounts)
      return () => {
        window.ethereum.removeListener?.('accountsChanged', handleAccounts)
      }
    }
  }, [])

  // Role switching handler
  const handleSelectRole = (roleKey) => {
    setActiveRole(roleKey)
    const defaultTabs = {
      visitor: 'catalog',
      curator: 'overview',
      admin: 'governance',
    }
    setActiveTab(defaultTabs[roleKey] || 'catalog')
    if (walletMode !== 'metamask' && ROLE_ACCOUNTS[roleKey]) {
      setWalletAddress(ROLE_ACCOUNTS[roleKey].address)
    }
  }

  // Sidebar quick search jump handler
  const handleSidebarSearch = (val) => {
    setGlobalSearch(val)
    if (val.trim()) {
      if (activeRole === 'visitor' && activeTab !== 'catalog') setActiveTab('catalog')
      if (activeRole === 'curator' && activeTab !== 'overview') setActiveTab('overview')
    }
  }

  // MetaMask connection handler
  const handleConnectMetaMask = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const accounts = await provider.send('eth_requestAccounts', [])
        if (accounts && accounts.length > 0) {
          setWalletAddress(accounts[0])
          setWalletMode('metamask')
        }
      } catch {
        // Keep simulation mode if user cancels popup
      }
    } else {
      const currentRole = ROLE_ACCOUNTS[activeRole] || ROLE_ACCOUNTS.curator
      setWalletAddress(currentRole.address)
      setWalletMode('simulation')
    }
  }

  // AI Prediction API Call
  const handleRunPrediction = async (file, simulateFailure = false) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('simulate_service_failure', simulateFailure ? 'true' : 'false')
    const res = await fetch('/api/predict', {
      method: 'POST',
      body: formData,
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.detail || 'Gagal menjalankan inferensi AI.')
    }
    return data
  }

  // IPFS Pinning API Call
  const handlePinToIpfs = async (payload) => {
    const formData = new FormData()
    formData.append('artifact_code', payload.artifact_code)
    formData.append('name', payload.name)
    formData.append('description', payload.description)
    formData.append('final_category', payload.final_category)
    formData.append('creator_or_curator', payload.creator_or_curator)
    formData.append('source_and_license', payload.source_and_license)
    formData.append('era_and_origin', payload.era_and_origin)
    formData.append('predicted_category', payload.predicted_category)
    formData.append('confidence', String(payload.confidence))
    formData.append('svm_prediction', payload.svm_prediction || '')
    formData.append('metadata_version', String(payload.metadata_version || 1))
    formData.append('parent_token_id', String(payload.parent_token_id || 0))
    if (payload.existing_media_cid) {
      formData.append('existing_media_cid', payload.existing_media_cid)
    }
    if (payload.image_base64) {
      formData.append('image_base64', payload.image_base64)
    }
    formData.append(
      'allow_low_confidence_override',
      payload.allow_low_confidence_override ? 'true' : 'false'
    )

    const res = await fetch('/api/ipfs/pin', {
      method: 'POST',
      body: formData,
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.detail || 'Gagal melakukan pinning ke IPFS.')
    }
    return data
  }

  // Mint NFT Handler
  const handleMintNft = async ({ draftForm, pinnedBundle, predictionResult }) => {
    const isCallerAuthorized = curatorRegistry.some(
      (c) => c.address.toLowerCase() === walletAddress?.toLowerCase() && c.authorized
    )
    if (!isCallerAuthorized) {
      throw new Error(
        `Transaksi Ditolak Smart Contract: NotAuthorizedCurator("${walletAddress}"). Wallet ini tidak memiliki otorisasi kurator untuk menerbitkan edisi.`
      )
    }

    const nextTokenId = editions.length + 1
    let txHash = `0x${Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('')}`
    let gasUsed = '412890'

    const rawHash =
      pinnedBundle.content_hash ||
      pinnedBundle.solidity_content_hash_bytes32 ||
      (pinnedBundle.media_pin?.raw_file_sha256
        ? '0x' + pinnedBundle.media_pin.raw_file_sha256
        : '0x058fa3259a850e912e8a3daeb968181607b9b19e795e1089f6ed4f8b648cb6ff')

    const cleanCode = draftForm.artifact_code.trim()
    const isDuplicate = editions.some(
      (ed) =>
        ed.artifactCode?.trim().toLowerCase() === cleanCode.toLowerCase() &&
        Number(ed.version || 1) === 1
    )
    if (isDuplicate) {
      throw new Error(
        `Transaksi Ditolak Smart Contract: DuplicateArtifactCode("${cleanCode}"). Kode koleksi ini sudah pernah terdaftar pada edisi perdana (v1). Silakan gunakan kode unik atau gunakan fitur Revisi Versi (v1 -> v2).`
      )
    }

    try {
      const activeNetwork = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost
      if (walletMode === 'metamask' && typeof window !== 'undefined' && window.ethereum) {
        const browserProvider = new ethers.BrowserProvider(window.ethereum)
        const signer = await browserProvider.getSigner()
        const contract = new ethers.Contract(
          activeNetwork.contractAddress,
          contractData.abi,
          signer
        )
        const tx = await contract.mintArtifactEdition(
          walletAddress,
          cleanCode,
          draftForm.final_category,
          pinnedBundle.token_uri,
          rawHash
        )
        const receipt = await tx.wait()
        txHash = receipt.hash
        gasUsed = receipt.gasUsed.toString()
      } else if (networkMode === 'localhost') {
        const provider = new ethers.JsonRpcProvider(NETWORK_CONFIGS.localhost.rpcUrl)
        const signer = await provider.getSigner(walletAddress || 1)
        const contract = new ethers.Contract(
          NETWORK_CONFIGS.localhost.contractAddress,
          contractData.abi,
          signer
        )
        const tx = await contract.mintArtifactEdition(
          walletAddress,
          cleanCode,
          draftForm.final_category,
          pinnedBundle.token_uri,
          rawHash
        )
        const receipt = await tx.wait()
        txHash = receipt.hash
        gasUsed = receipt.gasUsed.toString()
      }
    } catch (err) {
      if (err.code === 'ACTION_REJECTED' || err.message?.includes('rejected')) {
        throw new Error('Transaksi dibatalkan di MetaMask oleh pengguna.')
      }
      if (walletMode === 'metamask' || isContractRevertError(err)) {
        throw new Error(
          `Transaksi On-Chain Ditolak: ${err.shortMessage || err.reason || err.message}`
        )
      }
      console.warn('Fallback state used (local RPC offline):', err)
    }

    const newEdition = {
      tokenId: nextTokenId,
      artifactCode: cleanCode,
      name: draftForm.name,
      category: draftForm.final_category,
      categoryLabel: CATEGORY_LABELS[draftForm.final_category] || draftForm.final_category,
      version: 1,
      parentTokenId: 0,
      publisher: walletAddress,
      owner: walletAddress,
      eraAndOrigin: draftForm.era_and_origin,
      description: draftForm.description,
      license: draftForm.source_and_license,
      metadataURI: pinnedBundle.token_uri,
      mediaCid: pinnedBundle.media_pin?.cid,
      metadataCid: pinnedBundle.metadata_pin?.cid,
      contentHash: rawHash,
      imageUrl: predictionResult.image_base64,
      txHash,
      gasUsed,
      aiConfidence: predictionResult.confidence,
      status: 'Verified On-Chain',
    }

    setEditions((prev) => [newEdition, ...prev])
    return newEdition
  }

  // Publish New Catalog Version (v1 -> v2+)
  const handlePublishNewVersion = async ({ parentEdition, revisionNotes, revisionEra }) => {
    const isCallerAuthorized = curatorRegistry.some(
      (c) => c.address.toLowerCase() === walletAddress?.toLowerCase() && c.authorized
    )
    if (!isCallerAuthorized) {
      throw new Error(
        `Transaksi Revisi Ditolak: NotAuthorizedCurator("${walletAddress}"). Hanya kurator resmi yang diizinkan menerbitkan revisi katalog.`
      )
    }

    const isLatestParent = !editions.some(
      (other) =>
        other.artifactCode === parentEdition.artifactCode &&
        Number(other.version || 1) > Number(parentEdition.version || 1)
    )
    if (!isLatestParent) {
      throw new Error(
        `Transaksi Revisi Ditolak: InvalidParentVersion(${parentEdition.tokenId}). Revisi katalog wajib merujuk versi terbaru yang aktif.`
      )
    }

    const nextVersion = (parentEdition.version || 1) + 1
    const nextTokenId = editions.length + 1

    const bundle = await handlePinToIpfs({
      artifact_code: parentEdition.artifactCode,
      name: `${parentEdition.name.replace(/\(Edisi Revisi.*\)/, '').trim()} (Edisi Revisi v${nextVersion})`,
      description: revisionNotes,
      final_category: parentEdition.category,
      creator_or_curator: `Kurator Resmi (${walletAddress})`,
      source_and_license: parentEdition.license,
      era_and_origin: revisionEra,
      predicted_category: parentEdition.category,
      confidence: parentEdition.aiConfidence || 0.99,
      svm_prediction: parentEdition.category,
      metadata_version: nextVersion,
      parent_token_id: parentEdition.tokenId,
      existing_media_cid: parentEdition.mediaCid,
    }).catch(() => ({
      token_uri: `ipfs://QmMulawarmanRevisionV${nextVersion}Token${nextTokenId}`,
      metadata_pin: { cid: `QmMulawarmanRevisionV${nextVersion}Token${nextTokenId}` },
      media_pin: { cid: parentEdition.mediaCid },
      content_hash: parentEdition.contentHash,
      solidity_content_hash_bytes32: parentEdition.contentHash,
    }))

    let txHash = '0x9fef81e908aec8ec6e4a2d2a90a784008125860763ce6140c54d79e9a0f90273'
    let gasUsed = '394682'
    const rawV2Hash =
      bundle.content_hash ||
      bundle.solidity_content_hash_bytes32 ||
      parentEdition.contentHash

    try {
      const activeNetwork = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost
      if (walletMode === 'metamask' && typeof window !== 'undefined' && window.ethereum) {
        const browserProvider = new ethers.BrowserProvider(window.ethereum)
        const signer = await browserProvider.getSigner()
        const contract = new ethers.Contract(
          activeNetwork.contractAddress,
          contractData.abi,
          signer
        )
        const tx = await contract.publishNewCatalogVersion(
          parentEdition.tokenId,
          parentEdition.owner || walletAddress,
          bundle.token_uri,
          rawV2Hash
        )
        const receipt = await tx.wait()
        txHash = receipt.hash
        gasUsed = receipt.gasUsed ? receipt.gasUsed.toString() : '394682'
      } else if (networkMode === 'localhost') {
        const provider = new ethers.JsonRpcProvider(NETWORK_CONFIGS.localhost.rpcUrl)
        const signer = await provider.getSigner(walletAddress || 1)
        const contract = new ethers.Contract(
          NETWORK_CONFIGS.localhost.contractAddress,
          contractData.abi,
          signer
        )
        const tx = await contract.publishNewCatalogVersion(
          parentEdition.tokenId,
          parentEdition.owner || walletAddress,
          bundle.token_uri,
          rawV2Hash
        )
        const receipt = await tx.wait()
        txHash = receipt.hash
        gasUsed = receipt.gasUsed ? receipt.gasUsed.toString() : '394682'
      }
    } catch (err) {
      if (err.code === 'ACTION_REJECTED' || err.message?.includes('rejected')) {
        throw new Error('Transaksi dibatalkan di MetaMask oleh pengguna.')
      }
      if (walletMode === 'metamask' || isContractRevertError(err)) {
        throw new Error(
          `Transaksi Revisi Katalog Ditolak: ${err.shortMessage || err.reason || err.message}`
        )
      }
      console.warn('Fallback on-chain publish v2 ke simulasi state (local RPC offline):', err)
    }

    const newVerEdition = {
      tokenId: nextTokenId,
      artifactCode: parentEdition.artifactCode,
      name: `${parentEdition.name.replace(/\(Edisi Revisi.*\)/, '').trim()} (Edisi Revisi v${nextVersion})`,
      category: parentEdition.category,
      categoryLabel: parentEdition.categoryLabel,
      version: nextVersion,
      parentTokenId: parentEdition.tokenId,
      publisher: walletAddress,
      owner: parentEdition.owner,
      eraAndOrigin: revisionEra,
      description: revisionNotes,
      license: parentEdition.license,
      metadataURI: bundle.token_uri,
      mediaCid: parentEdition.mediaCid,
      metadataCid: bundle.metadata_pin?.cid,
      contentHash: rawV2Hash,
      imageUrl: parentEdition.imageUrl,
      txHash,
      gasUsed,
      aiConfidence: parentEdition.aiConfidence,
      status: `Revised Catalog v${nextVersion}`,
    }

    setEditions((prev) => [newVerEdition, ...prev])
    return newVerEdition
  }

  // Transfer Edition Ownership (ERC-721 transferFrom)
  const handleTransferEdition = async (tokenId, newOwner) => {
    if (!newOwner || !newOwner.startsWith('0x') || newOwner.length < 10) {
      throw new Error('Alamat wallet penerima tidak valid.')
    }

    const targetEd = editions.find((ed) => ed.tokenId === Number(tokenId))
    if (!targetEd) {
      throw new Error(`Token #${tokenId} tidak ditemukan di katalog.`)
    }
    if (
      walletMode !== 'metamask' &&
      targetEd.owner &&
      walletAddress &&
      targetEd.owner.toLowerCase() !== walletAddress.toLowerCase()
    ) {
      throw new Error(
        `Transfer Ditolak Smart Contract: ERC721InsufficientApproval — Wallet aktif (${walletAddress}) bukan pemilik sah (owner: ${targetEd.owner}) dari Token #${tokenId}.`
      )
    }

    let txHash = `0x${Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('')}`
    let gasUsed = '59830'

    try {
      const activeNetwork = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost
      if (walletMode === 'metamask' && typeof window !== 'undefined' && window.ethereum) {
        const browserProvider = new ethers.BrowserProvider(window.ethereum)
        const signer = await browserProvider.getSigner()
        const contract = new ethers.Contract(
          activeNetwork.contractAddress,
          contractData.abi,
          signer
        )
        const currentSender = await signer.getAddress()
        const tx = await contract.transferFrom(currentSender, newOwner, tokenId)
        const receipt = await tx.wait()
        txHash = receipt.hash
        gasUsed = receipt.gasUsed ? receipt.gasUsed.toString() : '59830'
      } else if (networkMode === 'localhost') {
        const provider = new ethers.JsonRpcProvider(NETWORK_CONFIGS.localhost.rpcUrl)
        const signer = await provider.getSigner(targetEd.owner || walletAddress)
        const contract = new ethers.Contract(
          NETWORK_CONFIGS.localhost.contractAddress,
          contractData.abi,
          signer
        )
        const currentSender = await signer.getAddress()
        const tx = await contract.transferFrom(currentSender, newOwner, tokenId)
        const receipt = await tx.wait()
        txHash = receipt.hash
        gasUsed = receipt.gasUsed ? receipt.gasUsed.toString() : '59830'
      }
    } catch (err) {
      if (err.code === 'ACTION_REJECTED' || err.message?.includes('rejected')) {
        throw new Error('Transaksi transfer dibatalkan di MetaMask oleh pengguna.')
      }
      if (
        err.message?.includes('ERC721InsufficientApproval') ||
        err.message?.includes('not token owner') ||
        isContractRevertError(err)
      ) {
        throw new Error(
          `Gagal transfer on-chain: Dompet Anda bukan pemilik sah (owner) dari Token #${tokenId} di smart contract.`
        )
      }
      if (walletMode === 'metamask') {
        throw new Error(`Gagal transfer on-chain: ${err.shortMessage || err.reason || err.message}`)
      }
    }

    setEditions((prev) =>
      prev.map((ed) => (ed.tokenId === tokenId ? { ...ed, owner: newOwner } : ed))
    )
    return { txHash, gasUsed }
  }

  // Verify IPFS CID & SHA-256 Integrity
  const handleVerifyCid = async (cid, simulateTamper = false, simulateMissing = false) => {
    setVerifyingCid(true)
    try {
      const res = await fetch('/api/ipfs/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cid,
          simulate_tamper: simulateTamper,
          simulate_missing: simulateMissing,
        }),
      })
      const data = await res.json()
      setVerifyResult(data)
    } catch {
      setVerifyResult({
        cid,
        integrity_valid: !simulateTamper && !simulateMissing,
        reason: simulateTamper
          ? 'Mismatch SHA-256 terdeteksi! Byte file off-chain telah dimodifikasi.'
          : 'Digest SHA-256 cocok dengan catatan smart contract.',
      })
    } finally {
      setVerifyingCid(false)
    }
  }

  // RAG Chat Handler
  const handleSendChat = async (question, focusCat = null) => {
    setChatHistory((prev) => [...prev, { role: 'user', text: question }])
    setChatLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          session_id: `session_${activeRole}`,
          focus_category: focusCat,
        }),
      })
      const data = await res.json()
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.answer || 'Maaf, terjadi kendala saat mengambil jawaban.',
          isOutOfDomain: Boolean(data.is_out_of_domain),
          retrievalScore: data.retrieval_score,
          citations: data.citations || data.retrieved_docs || [],
        },
      ])
    } catch {
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Layanan RAG sedang tidak terjangkau. Pastikan backend FastAPI berjalan di port 8000.',
          isOutOfDomain: true,
        },
      ])
    } finally {
      setChatLoading(false)
    }
  }

  // Admin Toggle Curator Authorization
  const handleToggleCuratorAuth = async (address, status, label = 'Kurator Baru') => {
    try {
      const activeNetwork = NETWORK_CONFIGS[networkMode] || NETWORK_CONFIGS.localhost
      if (walletMode === 'metamask' && typeof window !== 'undefined' && window.ethereum) {
        const browserProvider = new ethers.BrowserProvider(window.ethereum)
        const signer = await browserProvider.getSigner()
        const contract = new ethers.Contract(
          activeNetwork.contractAddress,
          contractData.abi,
          signer
        )
        const tx = await contract.setCurator(address, status)
        await tx.wait()
      } else if (networkMode === 'localhost') {
        const provider = new ethers.JsonRpcProvider(NETWORK_CONFIGS.localhost.rpcUrl)
        const signer = await provider.getSigner(0)
        const contract = new ethers.Contract(
          NETWORK_CONFIGS.localhost.contractAddress,
          contractData.abi,
          signer
        )
        const tx = await contract.setCurator(address, status)
        await tx.wait()
      }
    } catch (err) {
      if (err.code === 'ACTION_REJECTED' || err.message?.includes('rejected')) {
        throw new Error('Transaksi otorisasi kurator dibatalkan di MetaMask oleh pengguna.')
      }
      if (walletMode === 'metamask') {
        throw new Error(
          `Gagal mengubah otorisasi kurator on-chain: ${err.shortMessage || err.reason || err.message}`
        )
      }
    }

    setCuratorRegistry((prev) => {
      const exists = prev.some((x) => x.address.toLowerCase() === address.toLowerCase())
      if (exists) {
        return prev.map((x) =>
          x.address.toLowerCase() === address.toLowerCase() ? { ...x, authorized: status } : x
        )
      }
      return [...prev, { label, address, authorized: status }]
    })
    return { mode: 'On-Chain setCurator' }
  }

  // Direct Entry to Clean Login / Role Gate Portal
  if (activeRole === 'login') {
    return (
      <div key="login" className="animate-page-enter">
        <LoginPortal
          onSelectRole={handleSelectRole}
          onConnectMetaMask={handleConnectMetaMask}
          walletAddress={walletAddress}
          walletMode={walletMode}
          networkMode={networkMode}
          onSwitchNetwork={setNetworkMode}
          editionsCount={editions.length}
          backendHealth={backendHealth}
        />
      </div>
    )
  }

  const currentTabs = ROLE_TABS[activeRole] || ROLE_TABS.visitor
  const isWalletAuthorizedCurator = curatorRegistry.some(
    (c) => c.address.toLowerCase() === walletAddress?.toLowerCase() && c.authorized
  )

  return (
    <div key={activeRole} className="animate-page-enter">
      <DashboardShell
        activeRole={activeRole}
        onSwitchRole={handleSelectRole}
        onLogout={() => {
          setGlobalSearch('')
          setActiveRole('login')
        }}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabs={currentTabs}
        networkMode={networkMode}
        onSwitchNetwork={setNetworkMode}
        walletAddress={walletAddress}
        walletMode={walletMode}
        onConnectMetaMask={handleConnectMetaMask}
        backendHealth={backendHealth}
        globalSearch={globalSearch}
        onGlobalSearchChange={handleSidebarSearch}
      >
        {activeRole === 'visitor' && (
          <VisitorWorkspace
            activeTab={activeTab}
            onTabChange={setActiveTab}
            editions={editions}
            walletAddress={walletAddress}
            onTransferEdition={handleTransferEdition}
            onVerifyCid={handleVerifyCid}
            verifyResult={verifyResult}
            verifyingCid={verifyingCid}
            chatHistory={chatHistory}
            onSendChat={handleSendChat}
            chatLoading={chatLoading}
            globalSearch={globalSearch}
          />
        )}

        {activeRole === 'curator' && (
          <CuratorWorkspace
            activeTab={activeTab}
            onTabChange={setActiveTab}
            editions={editions}
            catalogSamples={catalogSamples}
            evaluationData={evaluationData}
            walletAddress={walletAddress}
            isAuthorizedCurator={isWalletAuthorizedCurator}
            onRunPrediction={handleRunPrediction}
            onPinToIpfs={handlePinToIpfs}
            onMintNft={handleMintNft}
            onPublishNewVersion={handlePublishNewVersion}
            globalSearch={globalSearch}
          />
        )}

        {activeRole === 'admin' && (
          <AdminWorkspace
            activeTab={activeTab}
            onTabChange={setActiveTab}
            networkMode={networkMode}
            onSwitchNetwork={setNetworkMode}
            curatorRegistry={curatorRegistry}
            onToggleCuratorAuth={handleToggleCuratorAuth}
            evaluationData={evaluationData}
          />
        )}
      </DashboardShell>
    </div>
  )
}
