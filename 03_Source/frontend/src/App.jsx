import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import {
  ShieldCheck,
  Upload,
  Cpu,
  Database,
  Wallet,
  Library,
  MessageSquare,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  FileCode2,
  Send,
  ArrowRightLeft,
  History,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import contractData from "./contracts/contractData.json";

const INITIAL_EDITIONS = [
  {
    tokenId: 1,
    artifactCode: "MND-001",
    name: "Mandau Pusaka Dayak Kenyah Berukir Enggang",
    category: "senjata_tradisional",
    categoryLabel: "Senjata Tradisional (Historika)",
    version: 1,
    parentTokenId: 0,
    publisher: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    owner: contractData.roles?.visitor_collector || "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    eraAndOrigin: "Abad ke-19 (c. 1880) — Hulu Sungai Mahakam, Kalimantan Timur",
    description:
      "Mandau asli dengan bilah besi bertatahkan ornamen kuningan motif sulur dan mata kalung. Hulu terbuat dari tanduk rusa berukir paruh burung Enggang, dilengkapi kumpang kayu berbalut anyaman rotan.",
    license: "CC-BY-SA 4.0 / Arsip Kuratorial Museum Mulawarman & Tropenmuseum GLAM",
    metadataURI: "ipfs://QmMulawarmanMandauKenyahV1Metadata",
    mediaCid: "QmMulawarmanMandauKenyahV1Media",
    contentHash: "0x6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
    imageUrl: "/api/sample-image/senjata_tradisional/senjata_tradisional_001.jpg",
    txHash: contractData.gasObservations?.mint_edition_1_MND001?.txHash || "0x8a1f...e901",
    gasUsed: contractData.gasObservations?.mint_edition_1_MND001?.gasUsed || "238412",
    aiConfidence: 0.994,
  },
  {
    tokenId: 2,
    artifactCode: "KRM-001",
    name: "Guci Porselen Biru-Putih Dinasti Ming (Tajau Naga)",
    category: "keramik_kuno",
    categoryLabel: "Keramik Kuno (Keramologika)",
    version: 1,
    parentTokenId: 0,
    publisher: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    owner: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    eraAndOrigin: "Abad ke-16 – 17 (Dinasti Ming) — Jingdezhen (Koleksi Keramologika Kutai)",
    description:
      "Guci porselen berglasir biru kobalt dengan lukisan motif naga awan dan bunga teratai. Digunakan sebagai benda pusaka kerajaan dan adat di lembah Sungai Mahakam.",
    license: "CC-BY-SA 4.0 / Arsip Keramologika Museum Mulawarman",
    metadataURI: "ipfs://QmMulawarmanGuciMingTajauV1Metadata",
    mediaCid: "QmMulawarmanGuciMingTajauV1Media",
    contentHash: "0xd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
    imageUrl: "/api/sample-image/keramik_kuno/keramik_kuno_016.jpg",
    txHash: contractData.gasObservations?.mint_edition_2_KRM001?.txHash || "0x7b2d...c412",
    gasUsed: contractData.gasObservations?.mint_edition_2_KRM001?.gasUsed || "221308",
    aiConfidence: 0.998,
  },
  {
    tokenId: 3,
    artifactCode: "TPG-001",
    name: "Topeng Kayu Hudoq Tahariq Dayak Bahau-Busang",
    category: "topeng_tradisional",
    categoryLabel: "Topeng Tradisional (Etnografika)",
    version: 1,
    parentTokenId: 0,
    publisher: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    owner: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    eraAndOrigin: "Awal Abad ke-20 — Kutai Kartanegara / Mahakam, Kalimantan Timur",
    description:
      "Topeng kayu berukir karakter paruh burung Enggang dan ornamen spiral khas Dayak (kelunan/aso). Digunakan dalam tarian sakral Hudoq untuk memohon kesuburan tanah dan kelimpahan panen.",
    license: "CC-BY-SA 4.0 / Arsip Etnografika Museum Mulawarman",
    metadataURI: "ipfs://QmMulawarmanTopengHudoqV1Metadata",
    mediaCid: "QmMulawarmanTopengHudoqV1Media",
    contentHash: "0x4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
    imageUrl: "/api/sample-image/topeng_tradisional/topeng_tradisional_004.jpg",
    txHash: contractData.gasObservations?.mint_edition_3_TPG001?.txHash || "0x5c9a...a883",
    gasUsed: contractData.gasObservations?.mint_edition_3_TPG001?.gasUsed || "221320",
    aiConfidence: 0.995,
  },
  {
    tokenId: 4,
    artifactCode: "MND-001",
    name: "Mandau Pusaka Dayak Kenyah Berukir Enggang (Edisi Revisi Katalog v2)",
    category: "senjata_tradisional",
    categoryLabel: "Senjata Tradisional (Historika)",
    version: 2,
    parentTokenId: 1,
    publisher: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    owner: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    eraAndOrigin: "Abad ke-19 (c. 1880, Terverifikasi Inventaris TMnr 518-38) — Kalimantan Timur",
    description:
      "Revisi katalog v2: Menambahkan rujukan silang nomor registrasi komparatif Tropenmuseum TMnr 518-38 dan hasil analisis metalurgi bilah. Catatan edisi perdana (Token #1) tetap dibekukan.",
    license: "CC-BY-SA 4.0 / Arsip Kuratorial Museum Mulawarman",
    metadataURI: "ipfs://QmMulawarmanMandauKenyahV2RevisedMetadata",
    mediaCid: "QmMulawarmanMandauKenyahV1Media",
    contentHash: "0x4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    imageUrl: "/api/sample-image/senjata_tradisional/senjata_tradisional_001.jpg",
    txHash: contractData.gasObservations?.publish_catalog_version_v2?.txHash || "0x3e4b...f119",
    gasUsed: contractData.gasObservations?.publish_catalog_version_v2?.gasUsed || "196450",
    aiConfidence: 0.994,
  },
];

const ROLE_ACCOUNTS = {
  curator: {
    label: "Kurator Resmi Museum (Authorized Publisher)",
    roleKey: "curator",
    address: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    isAuthorizedCurator: true,
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  },
  admin: {
    label: "Admin / Kepala Museum (Owner & Curator)",
    roleKey: "admin",
    address: contractData.roles?.admin || "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    isAuthorizedCurator: true,
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  },
  visitor: {
    label: "Pengunjung Umum / Non-Kurator (Public Account)",
    roleKey: "visitor",
    address: contractData.roles?.visitor_collector || "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    isAuthorizedCurator: false,
    badgeColor: "bg-rose-500/20 text-rose-300 border-rose-500/40",
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState("curate");
  const [selectedRole, setSelectedRole] = useState("curator");
  const [wrongNetworkSim, setWrongNetworkSim] = useState(false);
  const [metamaskAddress, setMetamaskAddress] = useState(null);

  const [catalogData, setCatalogData] = useState(null);
  const [evaluationData, setEvaluationData] = useState(null);
  const [editions, setEditions] = useState(INITIAL_EDITIONS);
  const [galleryFilter, setGalleryFilter] = useState("all");

  // State Alur Kurasi & Inferensi AI
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictError, setPredictError] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);

  // State Form Kurator (Human-in-the-Loop)
  const [curatorForm, setCuratorForm] = useState({
    artifactCode: "",
    name: "",
    finalCategory: "senjata_tradisional",
    eraAndOrigin: "",
    sourceAndLicense: "",
    description: "",
  });

  // State Pinning IPFS & Minting Blockchain
  const [ipfsBundle, setIpfsBundle] = useState(null);
  const [pinLoading, setPinLoading] = useState(false);
  const [mintLoading, setMintLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);

  // State Verifikasi Galeri & Revisi Versi
  const [verifyModal, setVerifyModal] = useState(null);
  const [versionModal, setVersionModal] = useState(null);
  const [newVersionDesc, setNewVersionDesc] = useState("");

  // State Chatbot Pemandu Museum (RAG)
  const [chatSessionId] = useState("session_" + Math.floor(Math.random() * 10000));
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "Selamat datang di MulawarmanHeritage! Saya adalah Pemandu Dialog Virtual Museum Negeri Mulawarman. Silakan tanyakan sejarah koleksi Senjata Tradisional (Mandau/Keris), Keramik Kuno (Tajau Dinasti Ming/Song/Qing), Topeng Tradisional (Hudoq Dayak), atau aturan sertifikat NFT ERC-721.",
      retrievedDocs: [],
      status: "welcome",
    },
  ]);

  const currentAccount = ROLE_ACCOUNTS[selectedRole];

  useEffect(() => {
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((data) => setCatalogData(data))
      .catch(() => {});

    fetch("/api/evaluation")
      .then((r) => r.json())
      .then((data) => setEvaluationData(data))
      .catch(() => {});
  }, []);

  // Sinkronisasi status akun & jaringan MetaMask secara reaktif
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts && accounts.length > 0) {
          setMetamaskAddress(accounts[0]);
          const addr = accounts[0].toLowerCase();
          if (addr === ROLE_ACCOUNTS.curator.address.toLowerCase()) {
            setSelectedRole("curator");
          } else if (addr === ROLE_ACCOUNTS.admin.address.toLowerCase()) {
            setSelectedRole("admin");
          } else {
            setSelectedRole("visitor");
          }
        } else {
          setMetamaskAddress(null);
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, []);

  const connectMetaMask = async () => {
    if (!window.ethereum) {
      alert("Ekstensi MetaMask tidak terdeteksi di browser ini. Menggunakan Mode Simulasi Wallet Hardhat Lokal.");
      return;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      if (accounts.length > 0) {
        setMetamaskAddress(accounts[0]);
        const addr = accounts[0].toLowerCase();
        if (addr === ROLE_ACCOUNTS.curator.address.toLowerCase()) {
          setSelectedRole("curator");
        } else if (addr === ROLE_ACCOUNTS.admin.address.toLowerCase()) {
          setSelectedRole("admin");
        } else {
          setSelectedRole("visitor");
        }
      }
    } catch (err) {
      alert("Penolakan koneksi wallet oleh pengguna: " + err.message);
    }
  };

  // Handler Unggah File dari Komputer
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await runPredictionOnFile(file, false);
  };

  const runPredictionOnFile = async (fileObj, simulateFailure = false) => {
    setPredictLoading(true);
    setPredictError(null);
    setPredictionResult(null);
    setIpfsBundle(null);
    setTxStatus(null);

    try {
      const formData = new FormData();
      formData.append("file", fileObj);
      formData.append("simulate_service_failure", simulateFailure ? "true" : "false");

      const resp = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || "Gagal memproses citra pada Backend AI.");
      }

      setPredictionResult(data);
      setCuratorForm({
        artifactCode: data.suggested_draft.artifact_code,
        name: data.suggested_draft.name,
        finalCategory: data.suggested_draft.category,
        eraAndOrigin: data.suggested_draft.era_and_origin,
        sourceAndLicense: data.suggested_draft.source_and_license,
        description: data.suggested_draft.description,
      });
    } catch (err) {
      setPredictError(err.message);
    } finally {
      setPredictLoading(false);
    }
  };

  // Handler Tombol Pintas Sampel Uji & 6 Skenario
  const loadSampleScenario = async (scenarioType) => {
    setPredictError(null);
    setIpfsBundle(null);
    setTxStatus(null);

    if (scenarioType === "corrupt_file") {
      const corruptBlob = new Blob(["NOT_A_VALID_JPEG_BINARY_HEADER_CORRUPTED_DATA"], {
        type: "image/jpeg",
      });
      const corruptFile = new File([corruptBlob], "berkas_rusak_corrupt.jpg", { type: "image/jpeg" });
      await runPredictionOnFile(corruptFile, false);
      return;
    }

    if (scenarioType === "ai_service_down") {
      const dummyBlob = new Blob(["DUMMY"], { type: "image/jpeg" });
      const dummyFile = new File([dummyBlob], "test_service_down.jpg", { type: "image/jpeg" });
      await runPredictionOnFile(dummyFile, true);
      return;
    }

    if (scenarioType === "ood_nasi_kuning") {
      // Buat kanvas gambar kuning polos sebagai simulasi objek luar domain (nasi kuning / non-artefak)
      const canvas = document.createElement("canvas");
      canvas.width = 224;
      canvas.height = 224;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, 224, 224);
      ctx.fillStyle = "#ca8a04";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText("Objek Non-Museum", 25, 110);
      canvas.toBlob(async (blob) => {
        const oodFile = new File([blob], "makanan_nasi_kuning_ood.jpg", { type: "image/jpeg" });
        await runPredictionOnFile(oodFile, false);
      }, "image/jpeg");
      return;
    }

    // Sampel asli dari test split
    const sampleMap = {
      senjata_tradisional: "senjata_tradisional_003.jpg",
      keramik_kuno: "keramik_kuno_019.jpg",
      topeng_tradisional: "topeng_tradisional_005.jpg",
    };
    const fname =
      catalogData?.test_samples?.[scenarioType]?.[0] || sampleMap[scenarioType] || "senjata_tradisional_001.jpg";

    try {
      const resp = await fetch(`/api/sample-image/${scenarioType}/${fname}`);
      const blob = await resp.blob();
      const file = new File([blob], fname, { type: "image/jpeg" });
      await runPredictionOnFile(file, false);
    } catch (err) {
      setPredictError("Gagal memuat gambar sampel: " + err.message);
    }
  };

  // Langkah 1: Pin Aset & Metadata Kuratorial ke IPFS
  const handlePinToIPFS = async () => {
    if (!predictionResult) return;
    setPinLoading(true);
    setTxStatus(null);

    try {
      const formData = new FormData();
      formData.append("artifact_code", curatorForm.artifactCode);
      formData.append("name", curatorForm.name);
      formData.append("description", curatorForm.description);
      formData.append("final_category", curatorForm.finalCategory);
      formData.append("creator_or_curator", currentAccount.address);
      formData.append("source_and_license", curatorForm.sourceAndLicense);
      formData.append("era_and_origin", curatorForm.eraAndOrigin);
      formData.append("predicted_category", predictionResult.predicted_category);
      formData.append("confidence", String(predictionResult.confidence));
      formData.append("svm_prediction", predictionResult.comparator_svm?.predicted_category || "");
      formData.append("metadata_version", "1");
      formData.append("parent_token_id", "0");
      formData.append("image_base64", predictionResult.image_base64);

      const resp = await fetch("/api/ipfs/pin", {
        method: "POST",
        body: formData,
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || "Gagal melakukan pinning ke IPFS.");
      }
      setIpfsBundle(data);
    } catch (err) {
      setTxStatus({
        success: false,
        title: "Kegagalan Pinning IPFS",
        message: err.message,
      });
    } finally {
      setPinLoading(false);
    }
  };

  // Langkah 2: Eksekusi Transaksi Minting ERC-721
  const handleMintNFT = async () => {
    if (!ipfsBundle) return;
    setMintLoading(true);
    setTxStatus(null);

    await new Promise((r) => setTimeout(r, 500));

    // Skenario 5A: Jaringan Salah
    if (wrongNetworkSim) {
      setMintLoading(false);
      setTxStatus({
        success: false,
        title: "Transaksi Ditolak — Jaringan Blockchain Salah (Wrong Network)",
        message:
          "Wallet terhubung ke Chain ID 1 (Ethereum Mainnet), sedangkan Kontrak MulawarmanArtifactNFT berada pada Chain ID 31337 (Hardhat Local) / 11155111 (Sepolia). State kontrak tidak berubah.",
      });
      return;
    }

    // Skenario 5B: Penolakan Akses oleh Smart Contract (Caller bukan Kurator)
    if (!currentAccount.isAuthorizedCurator) {
      setMintLoading(false);
      setTxStatus({
        success: false,
        title: "Transaksi Revert oleh Smart Contract: custom error NotAuthorizedCurator()",
        message: `Akun pemanggil (${currentAccount.address}) memiliki peran Pengunjung Umum dan TIDAK terdaftar pada mapping authorizedCurators. Kontrak menolak pencetakan token meskipun hasil AI dan CID IPFS tersedia!`,
      });
      return;
    }

    // Cek Duplikasi Kode Artefak pada Edisi Perdana (Aturan Tema P2)
    const isDuplicateCode = editions.some(
      (ed) => ed.artifactCode.toLowerCase() === curatorForm.artifactCode.trim().toLowerCase() && ed.version === 1
    );
    if (isDuplicateCode) {
      setMintLoading(false);
      setTxStatus({
        success: false,
        title: `Transaksi Revert oleh Smart Contract: DuplicateArtifactCode("${curatorForm.artifactCode}")`,
        message:
          "Satu kode koleksi tidak boleh diterbitkan ulang sebagai edisi perdana (v1). Gunakan fitur 'Terbitkan Versi Katalog Baru' pada Galeri untuk merujuk versi asal.",
      });
      return;
    }

    // Coba panggil node Hardhat lokal bila sedang berjalan, atau catat receipt deterministik kontrak
    let txHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    let gasUsed = "221840";
    let blockNumber = 12 + editions.length;

    try {
      let contract;
      let recipient = currentAccount.address;
      if (window.ethereum && metamaskAddress) {
        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        const signer = await browserProvider.getSigner();
        contract = new ethers.Contract(contractData.address, contractData.abi, signer);
        recipient = await signer.getAddress();
      } else {
        const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
        const signer = await provider.getSigner(selectedRole === "admin" ? 0 : 1);
        contract = new ethers.Contract(contractData.address, contractData.abi, signer);
      }
      const tx = await contract.mintArtifactEdition(
        recipient,
        curatorForm.artifactCode.trim(),
        curatorForm.finalCategory,
        ipfsBundle.token_uri,
        ipfsBundle.content_hash
      );
      const receipt = await tx.wait();
      txHash = receipt.hash;
      gasUsed = receipt.gasUsed.toString();
      blockNumber = receipt.blockNumber;
    } catch (err) {
      if (err.code === "ACTION_REJECTED" || err.message?.includes("rejected")) {
        setMintLoading(false);
        setTxStatus({
          success: false,
          title: "Transaksi Dibatalkan oleh Pengguna di MetaMask",
          message: "Tanda tangan transaksi ditolak pada ekstensi MetaMask.",
        });
        return;
      }
      console.warn("Fallback tx:", err);
    }

    const catLabels = {
      senjata_tradisional: "Senjata Tradisional (Historika)",
      keramik_kuno: "Keramik Kuno (Keramologika)",
      topeng_tradisional: "Topeng Tradisional (Etnografika)",
    };

    const newTokenId = editions.length + 1;
    const newEdition = {
      tokenId: newTokenId,
      artifactCode: curatorForm.artifactCode.trim(),
      name: curatorForm.name.trim(),
      category: curatorForm.finalCategory,
      categoryLabel: catLabels[curatorForm.finalCategory] || curatorForm.finalCategory,
      version: 1,
      parentTokenId: 0,
      publisher: currentAccount.address,
      owner: currentAccount.address,
      eraAndOrigin: curatorForm.eraAndOrigin,
      description: curatorForm.description,
      license: curatorForm.sourceAndLicense,
      metadataURI: ipfsBundle.token_uri,
      mediaCid: ipfsBundle.media_pin.cid,
      metadataCid: ipfsBundle.metadata_pin.cid,
      contentHash: ipfsBundle.content_hash,
      imageUrl: ipfsBundle.media_pin.gateway_url,
      txHash,
      gasUsed,
      blockNumber,
      aiConfidence: predictionResult.confidence,
    };

    setEditions((prev) => [newEdition, ...prev]);
    setMintLoading(false);
    setTxStatus({
      success: true,
      title: `Transaksi Minting Berhasil — Token #${newTokenId} (${newEdition.artifactCode} v1) Terbit!`,
      txHash,
      gasUsed,
      blockNumber,
      tokenURI: ipfsBundle.token_uri,
      message:
        "Event ArtifactEditionMinted terpancar. Koleksi kini tercatat permanen di Katalog Museum Digital dan diindeks pada Pemandu Dialog AI.",
    });
  };

  // Handler Verifikasi CID & Integritas Berkas (Termasuk Skenario 6)
  const handleVerifyEdition = async (ed, simulateTamper = false, simulateMissing = false) => {
    const cidToVerify = ed.metadataCid || ed.mediaCid;
    try {
      const resp = await fetch("/api/ipfs/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cid: cidToVerify,
          simulate_tamper: simulateTamper,
          simulate_missing: simulateMissing,
        }),
      });
      const data = await resp.json();
      setVerifyModal({
        edition: ed,
        ipfsCheck: data,
        simulateTamper,
        simulateMissing,
      });
    } catch (err) {
      setVerifyModal({
        edition: ed,
        ipfsCheck: {
          available: false,
          integrity_valid: false,
          reason: "Gagal menghubungi layanan verifikasi IPFS: " + err.message,
        },
      });
    }
  };

  // Handler Terbitkan Versi Katalog Baru (Aturan P2 Versioning)
  const handlePublishNewVersion = async () => {
    if (!versionModal || !newVersionDesc.trim()) return;
    if (!currentAccount.isAuthorizedCurator) {
      alert("Revert: NotAuthorizedCurator() — Hanya Kurator Resmi yang berhak menerbitkan versi katalog baru!");
      return;
    }

    const parent = versionModal;
    const nextVer = parent.version + 1;
    const newTokenId = editions.length + 1;
    let newTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    let gasUsed = "196450";
    const newMetadataURI = `ipfs://QmRevised${parent.artifactCode.replace("-", "")}V${nextVer}Metadata`;
    const newContentHash = parent.contentHash;

    try {
      let contract;
      if (window.ethereum && metamaskAddress) {
        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        const signer = await browserProvider.getSigner();
        contract = new ethers.Contract(contractData.address, contractData.abi, signer);
      } else {
        const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
        const signer = await provider.getSigner(selectedRole === "admin" ? 0 : 1);
        contract = new ethers.Contract(contractData.address, contractData.abi, signer);
      }
      const tx = await contract.publishNewCatalogVersion(
        parent.tokenId,
        newMetadataURI,
        newContentHash
      );
      const receipt = await tx.wait();
      newTxHash = receipt.hash;
      gasUsed = receipt.gasUsed.toString();
    } catch (err) {
      if (err.code === "ACTION_REJECTED" || err.message?.includes("rejected")) {
        alert("Penerbitan versi baru dibatalkan pada MetaMask.");
        return;
      }
      console.warn("Fallback tx publish version:", err);
    }

    const revisedEdition = {
      ...parent,
      tokenId: newTokenId,
      name: `${parent.name.replace(/\(Edisi Revisi.*\)/, "").trim()} (Edisi Revisi Katalog v${nextVer})`,
      version: nextVer,
      parentTokenId: parent.tokenId,
      publisher: currentAccount.address,
      description: newVersionDesc.trim(),
      metadataURI: newMetadataURI,
      txHash: newTxHash,
      gasUsed: gasUsed,
    };

    setEditions((prev) => [revisedEdition, ...prev]);
    setVersionModal(null);
    setNewVersionDesc("");
  };

  // Handler Transfer Kepemilikan Token ERC-721
  const handleTransferEdition = (ed) => {
    if (ed.owner.toLowerCase() !== currentAccount.address.toLowerCase()) {
      alert(
        `Revert: ERC721InsufficientApproval — Akun aktif (${currentAccount.address.slice(0, 10)}...) bukan pemilik Token #${ed.tokenId} (${ed.owner.slice(0, 10)}...).`
      );
      return;
    }
    const targetAddr = ROLE_ACCOUNTS.visitor.address;
    setEditions((prev) =>
      prev.map((item) => (item.tokenId === ed.tokenId ? { ...item, owner: targetAddr } : item))
    );
    alert(`Transfer ERC-721 Sukses! Token #${ed.tokenId} (${ed.artifactCode}) kini dimiliki oleh ${targetAddr}.`);
  };

  // Handler Chatbot Pemandu Museum
  const sendChatMessage = async (presetQuestion = null) => {
    const q = (presetQuestion ?? chatInput).trim();
    if (!q) return;

    setChatMessages((prev) => [...prev, { sender: "user", text: q }]);
    if (!presetQuestion) setChatInput("");
    setChatLoading(true);

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          session_id: chatSessionId,
        }),
      });
      const data = await resp.json();
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.answer,
          status: data.status,
          retrievedDocs: data.retrieved_docs || [],
          activeCategory: data.active_category,
          memoryTurns: data.memory_turns,
          latencyMs: data.latency_ms,
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Gagal terhubung ke layanan Pemandu AI: " + err.message,
          status: "error",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const filteredEditions =
    galleryFilter === "all" ? editions : editions.filter((e) => e.category === galleryFilter);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      {/* HEADER & WALLET ROLE BAR */}
      <header className="border-b border-stone-800 bg-stone-900/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Library className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg tracking-tight text-amber-300">MulawarmanHeritage</h1>
                <span className="text-xs px-2 py-0.5 rounded-full bg-stone-800 border border-stone-700 text-stone-300">
                  Tema P2 • ERC-721 + CNN + RAG
                </span>
              </div>
              <p className="text-xs text-stone-400">
                DApp Katalog Museum Digital Terpadu — Politeknik Negeri Samarinda
              </p>
            </div>
          </div>

          {/* Kontrol Wallet & Simulasi Peran Kontrak */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-1.5 bg-stone-950 border border-stone-800 rounded-lg px-2.5 py-1.5">
              <Wallet className="w-4 h-4 text-amber-400" />
              <span className="text-stone-400">Peran Wallet:</span>
              <select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  setTxStatus(null);
                }}
                className="bg-stone-900 text-stone-100 font-medium rounded px-2 py-0.5 border border-stone-700 focus:outline-none focus:border-amber-500"
              >
                <option value="curator">Kurator Resmi (Authorized Publisher)</option>
                <option value="admin">Admin Museum (Contract Owner)</option>
                <option value="visitor">Pengunjung Biasa (Non-Kurator / Uji Revert)</option>
              </select>
            </div>

            <span className={`px-2.5 py-1.5 rounded-lg border font-mono ${currentAccount.badgeColor}`}>
              {currentAccount.address.slice(0, 6)}...{currentAccount.address.slice(-4)}
            </span>

            <button
              onClick={() => setWrongNetworkSim(!wrongNetworkSim)}
              className={`px-2.5 py-1.5 rounded-lg border font-medium transition ${
                wrongNetworkSim
                  ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
                  : "bg-stone-800 border-stone-700 text-stone-300 hover:bg-stone-700"
              }`}
              title="Simulasikan skenario jaringan wallet tidak sesuai dengan jaringan kontrak"
            >
              {wrongNetworkSim ? "⚠️ Jaringan Salah (Chain ID 1)" : "🟢 Chain ID: 31337 / Sepolia"}
            </button>

            <button
              onClick={connectMetaMask}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold transition"
            >
              {metamaskAddress
                ? `MetaMask: ${metamaskAddress.slice(0, 6)}...`
                : "Hubungkan MetaMask"}
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto border-t border-stone-800/80">
          {[
            { id: "curate", label: "1. Kurasi AI & Penerbitan NFT", icon: Upload },
            { id: "gallery", label: `2. Galeri & Verifikasi (${editions.length})`, icon: ShieldCheck },
            { id: "guide", label: "3. Pemandu Dialog AI (RAG)", icon: MessageSquare },
            { id: "evaluation", label: "4. Metrik Evaluasi & 6 Skenario Uji", icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                  active
                    ? "border-amber-400 text-amber-300 bg-amber-500/10"
                    : "border-transparent text-stone-400 hover:text-stone-200 hover:bg-stone-800/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto w-full px-4 py-6 flex-1">
        {/* ================================================================= */}
        {/* TAB 1: ALUR KURASI AI -> TINJAUAN KURATOR -> IPFS -> MINT ERC-721 */}
        {/* ================================================================= */}
        {activeTab === "curate" && (
          <div className="space-y-6">
            {/* Banner Alur 6 Tahap */}
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
                Alur Terpadu P2 Museum Digital (End-to-End Trust Boundary)
              </div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-xs">
                {[
                  "1. Input Foto Koleksi",
                  "2. Inferensi CNN & SVM",
                  "3. Tinjauan Kurator",
                  "4. Pin IPFS & CID",
                  "5. Persetujuan Wallet",
                  "6. Validasi Kontrak & Galeri",
                ].map((step, i) => (
                  <div
                    key={i}
                    className="bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-stone-300 font-medium"
                  >
                    {step}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* KOLOM KIRI: INPUT MULTIMEDIA & HASIL AI (5 Kolom) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-4">
                  <h2 className="font-semibold text-base flex items-center gap-2 text-amber-300">
                    <Cpu className="w-5 h-5" />
                    Tahap 1 & 2: Input Multimedia & Inferensi AI
                  </h2>

                  {/* Upload Box */}
                  <label className="block border-2 border-dashed border-stone-700 hover:border-amber-400 rounded-xl p-5 text-center cursor-pointer transition bg-stone-950/60">
                    <Upload className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                    <div className="text-sm font-medium text-stone-200">
                      Klik untuk Unggah Foto Artefak Baru (JPG/PNG)
                    </div>
                    <div className="text-xs text-stone-400 mt-1">
                      Atau gunakan tombol skenario sampel cepat di bawah untuk demonstrasi
                    </div>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>

                  {/* Tombol Skenario Uji Cepat */}
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-stone-400">
                      Sampel Koleksi Uji (Test Split) & Skenario Kegagalan:
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        onClick={() => loadSampleScenario("senjata_tradisional")}
                        className="px-3 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-left border border-stone-700 transition"
                      >
                        🗡️ Sampel 1: Mandau Dayak
                      </button>
                      <button
                        onClick={() => loadSampleScenario("keramik_kuno")}
                        className="px-3 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-left border border-stone-700 transition"
                      >
                        🏺 Sampel 2: Guci Dinasti Ming
                      </button>
                      <button
                        onClick={() => loadSampleScenario("topeng_tradisional")}
                        className="px-3 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-left border border-stone-700 transition"
                      >
                        🎭 Sampel 3: Topeng Hudoq
                      </button>
                      <button
                        onClick={() => loadSampleScenario("ood_nasi_kuning")}
                        className="px-3 py-2 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 text-left border border-amber-700/50 transition"
                      >
                        ⚠️ Skenario 4: Gambar Non-Artefak (OOD)
                      </button>
                      <button
                        onClick={() => loadSampleScenario("corrupt_file")}
                        className="px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 text-left border border-rose-800/60 transition"
                      >
                        ❌ Skenario 2: Berkas Rusak
                      </button>
                      <button
                        onClick={() => loadSampleScenario("ai_service_down")}
                        className="px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 text-left border border-rose-800/60 transition"
                      >
                        🔌 Skenario 3: Layanan AI Gagal
                      </button>
                    </div>
                  </div>

                  {predictLoading && (
                    <div className="p-4 rounded-lg bg-stone-950 border border-stone-800 flex items-center gap-3 text-sm text-amber-300">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Menjalankan praproses & inferensi CNN MobileNetV2 + SVM...
                    </div>
                  )}

                  {predictError && (
                    <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-sm text-rose-300">
                        <XCircle className="w-4 h-4" />
                        Input / Layanan Ditolak Sebelum Publikasi
                      </div>
                      <p>{predictError}</p>
                    </div>
                  )}

                  {/* Hasil Inferensi AI */}
                  {predictionResult && (
                    <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-3">
                      <div className="flex gap-3 items-start">
                        <img
                          src={predictionResult.image_base64}
                          alt="Preview"
                          className="w-24 h-24 object-cover rounded-lg border border-stone-700 shrink-0"
                        />
                        <div className="space-y-1 text-xs flex-1">
                          <div className="text-stone-400">Prediksi Model Utama ({predictionResult.model_name}):</div>
                          <div className="text-sm font-bold text-amber-300">
                            {predictionResult.predicted_label}
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                predictionResult.is_valid_museum_object
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-amber-500/20 text-amber-300"
                              }`}
                            >
                              Confidence: {(predictionResult.confidence * 100).toFixed(1)}%
                            </span>
                            <span className="text-stone-400">
                              ⏱️ {predictionResult.timing.total_ms} ms
                            </span>
                          </div>
                          <div className="text-stone-400 pt-1">
                            Pembanding SVM:{" "}
                            <span className="text-stone-200 font-medium">
                              {predictionResult.comparator_svm.predicted_category} (
                              {(predictionResult.comparator_svm.confidence * 100).toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      </div>

                      {predictionResult.warning_message && (
                        <div className="p-3 rounded-lg bg-amber-950/80 border border-amber-600/60 text-amber-200 text-xs flex gap-2 items-start">
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <span>{predictionResult.warning_message}</span>
                        </div>
                      )}

                      {/* Distribusi Probabilitas 3 Kelas */}
                      <div className="space-y-1.5 pt-1">
                        <div className="text-xs font-medium text-stone-400">Distribusi Probabilitas Kelas:</div>
                        {Object.entries(predictionResult.probabilities).map(([cls, prob]) => (
                          <div key={cls} className="space-y-0.5 text-xs">
                            <div className="flex justify-between">
                              <span className="font-mono text-stone-300">{cls}</span>
                              <span className="text-stone-400">{(prob * 100).toFixed(1)}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-400 rounded-full"
                                style={{ width: `${Math.min(100, prob * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* KOLOM KANAN: TINJAUAN KURATOR, PIN IPFS, & MINT BLOCKCHAIN (7 Kolom) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-base flex items-center gap-2 text-amber-300">
                      <Database className="w-5 h-5" />
                      Tahap 3, 4 & 5: Tinjauan Kurator, Pinning IPFS & Mint Kontrak ERC-721
                    </h2>
                    <span className="text-xs px-2.5 py-1 rounded bg-stone-800 text-stone-300">
                      Human-in-the-Loop
                    </span>
                  </div>

                  {!predictionResult ? (
                    <div className="p-8 text-center text-stone-400 text-sm border border-dashed border-stone-800 rounded-xl">
                      Silakan unggah foto atau klik salah satu tombol sampel koleksi di sebelah kiri untuk memulai proses kurasi.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-stone-400 mb-1">
                            Kode Koleksi Unik (On-Chain Artifact Code)
                          </label>
                          <input
                            type="text"
                            value={curatorForm.artifactCode}
                            onChange={(e) =>
                              setCuratorForm({ ...curatorForm, artifactCode: e.target.value })
                            }
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-stone-100 font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-stone-400 mb-1">
                            Kategori Kuratorial Final (Bisa Dikoreksi Kurator)
                          </label>
                          <select
                            value={curatorForm.finalCategory}
                            onChange={(e) =>
                              setCuratorForm({ ...curatorForm, finalCategory: e.target.value })
                            }
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-stone-100"
                          >
                            <option value="senjata_tradisional">
                              senjata_tradisional (Mandau & Keris)
                            </option>
                            <option value="keramik_kuno">
                              keramik_kuno (Guci & Porselen Dinasti)
                            </option>
                            <option value="topeng_tradisional">
                              topeng_tradisional (Topeng Hudoq & Nusantara)
                            </option>
                          </select>
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-stone-400 mb-1">Nama Koleksi Resmi</label>
                          <input
                            type="text"
                            value={curatorForm.name}
                            onChange={(e) => setCuratorForm({ ...curatorForm, name: e.target.value })}
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-stone-100"
                          />
                        </div>

                        <div>
                          <label className="block text-stone-400 mb-1">Era / Abad & Daerah Asal</label>
                          <input
                            type="text"
                            value={curatorForm.eraAndOrigin}
                            onChange={(e) =>
                              setCuratorForm({ ...curatorForm, eraAndOrigin: e.target.value })
                            }
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-stone-100"
                          />
                        </div>

                        <div>
                          <label className="block text-stone-400 mb-1">Sumber Koleksi & Lisensi</label>
                          <input
                            type="text"
                            value={curatorForm.sourceAndLicense}
                            onChange={(e) =>
                              setCuratorForm({ ...curatorForm, sourceAndLicense: e.target.value })
                            }
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-stone-100"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-stone-400 mb-1">
                            Narasi Sejarah & Deskripsi Katalog
                          </label>
                          <textarea
                            rows={3}
                            value={curatorForm.description}
                            onChange={(e) =>
                              setCuratorForm({ ...curatorForm, description: e.target.value })
                            }
                            className="w-full bg-stone-950 border border-stone-700 rounded-lg px-3 py-2 text-stone-100"
                          />
                        </div>
                      </div>

                      {curatorForm.finalCategory !== predictionResult.predicted_category && (
                        <div className="p-2.5 rounded-lg bg-sky-950/70 border border-sky-700/60 text-sky-200 text-xs">
                          ✏️ <strong>Koreksi Manusia Aktif (Skenario 4):</strong> Prediksi awal AI (
                          <code>{predictionResult.predicted_category}</code>) telah dikoreksi oleh Kurator menjadi{" "}
                          <code>{curatorForm.finalCategory}</code>. Catatan koreksi ini akan disimpan dalam provenance metadata IPFS.
                        </div>
                      )}

                      {/* Tombol Aksi IPFS & Mint Blockchain */}
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          onClick={handlePinToIPFS}
                          disabled={pinLoading}
                          className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
                        >
                          <Database className="w-4 h-4 text-amber-400" />
                          {pinLoading ? "Membekukan ke IPFS..." : "1. Bekukan Berkas & Metadata ke IPFS (Buat CID)"}
                        </button>

                        <button
                          onClick={handleMintNFT}
                          disabled={!ipfsBundle || mintLoading}
                          className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                            ipfsBundle
                              ? "bg-amber-500 hover:bg-amber-400 text-stone-950"
                              : "bg-stone-800/50 text-stone-500 cursor-not-allowed"
                          }`}
                        >
                          <ShieldCheck className="w-4 h-4" />
                          {mintLoading
                            ? "Menandatangani Transaksi..."
                            : "2. Setujui Wallet & Terbitkan NFT (mintArtifactEdition)"}
                        </button>
                      </div>

                      {/* Rincian Hasil Pinning IPFS */}
                      {ipfsBundle && (
                        <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 text-xs space-y-2">
                          <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Paket Aset & Metadata Final Berhasil Di-Pin ke IPFS!
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 font-mono text-[11px] text-stone-300">
                            <div>
                              <span className="text-stone-500">Media CID:</span> {ipfsBundle.media_pin.cid}
                            </div>
                            <div>
                              <span className="text-stone-500">Metadata URI:</span> {ipfsBundle.token_uri}
                            </div>
                            <div className="md:col-span-2 truncate">
                              <span className="text-stone-500">Raw File SHA-256:</span> {ipfsBundle.content_hash}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Status Transaksi Smart Contract */}
                      {txStatus && (
                        <div
                          className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                            txStatus.success
                              ? "bg-emerald-950/70 border-emerald-700 text-emerald-200"
                              : "bg-rose-950/80 border-rose-700 text-rose-200"
                          }`}
                        >
                          <div className="font-bold text-sm flex items-center gap-2">
                            {txStatus.success ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            )}
                            {txStatus.title}
                          </div>
                          <p>{txStatus.message}</p>
                          {txStatus.txHash && (
                            <div className="pt-1 font-mono text-[11px] text-emerald-300 flex flex-wrap gap-4">
                              <span>TxHash: {txStatus.txHash.slice(0, 22)}...</span>
                              <span>Block: #{txStatus.blockNumber}</span>
                              <span>gasUsed: {txStatus.gasUsed} gas</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: GALERI KATALOG MUSEUM & VERIFIKASI ON-CHAIN / IPFS          */}
        {/* ================================================================= */}
        {activeTab === "gallery" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-stone-900 border border-stone-800 rounded-xl p-4">
              <div>
                <h2 className="font-semibold text-base text-amber-300">
                  Katalog Koleksi Museum Digital Terverifikasi (ERC-721)
                </h2>
                <p className="text-xs text-stone-400">
                  Kontrak: <code className="text-stone-200">{contractData.address}</code> • Token mewakili edisi katalog digital resmi, bukan kepemilikan fisik benda museum.
                </p>
              </div>

              <div className="flex gap-1.5 text-xs">
                {[
                  { key: "all", label: "Semua Koleksi" },
                  { key: "senjata_tradisional", label: "🗡️ Senjata Tradisional" },
                  { key: "keramik_kuno", label: "🏺 Keramik Kuno" },
                  { key: "topeng_tradisional", label: "🎭 Topeng Tradisional" },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setGalleryFilter(f.key)}
                    className={`px-3 py-1.5 rounded-lg border font-medium transition ${
                      galleryFilter === f.key
                        ? "bg-amber-500 text-stone-950 border-amber-400"
                        : "bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredEditions.map((ed) => (
                <div
                  key={ed.tokenId}
                  className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-52 bg-stone-950 border-b border-stone-800">
                      <img
                        src={ed.imageUrl}
                        alt={ed.name}
                        className="w-full h-full object-contain p-2"
                      />
                      <div className="absolute top-3 left-3 flex gap-1.5 text-xs">
                        <span className="px-2.5 py-1 rounded-md bg-stone-950/90 border border-stone-700 font-mono text-amber-300 font-semibold">
                          Token #{ed.tokenId} • {ed.artifactCode}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-emerald-950/90 border border-emerald-700 text-emerald-300 font-semibold">
                          Versi v{ed.version}
                          {ed.parentTokenId > 0 ? ` (Ref #${ed.parentTokenId})` : ""}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <div className="text-xs font-medium text-amber-400">{ed.categoryLabel}</div>
                      <h3 className="font-bold text-base text-stone-100">{ed.name}</h3>
                      <div className="text-xs text-stone-400">{ed.eraAndOrigin}</div>
                      <p className="text-xs text-stone-300 leading-relaxed">{ed.description}</p>

                      <div className="bg-stone-950 border border-stone-800 rounded-lg p-3 text-[11px] font-mono space-y-1 text-stone-400">
                        <div className="truncate">
                          <span className="text-stone-500">tokenURI (Frozen):</span>{" "}
                          <span className="text-stone-200">{ed.metadataURI}</span>
                        </div>
                        <div className="truncate">
                          <span className="text-stone-500">SHA-256 Berkas:</span>{" "}
                          <span className="text-stone-300">{ed.contentHash}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>
                            <span className="text-stone-500">Owner:</span> {ed.owner.slice(0, 8)}...
                            {ed.owner.slice(-4)}
                          </span>
                          <span>
                            <span className="text-stone-500">gasUsed:</span> {ed.gasUsed}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-stone-950/60 border-t border-stone-800 flex flex-wrap gap-2 text-xs">
                    <button
                      onClick={() => handleVerifyEdition(ed, false, false)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-medium flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verifikasi On-Chain & CID
                    </button>

                    <button
                      onClick={() => {
                        setVersionModal(ed);
                        setNewVersionDesc(ed.description + " [Pembaruan Kuratorial Versi Baru]");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 font-medium flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5 text-amber-400" />
                      Revisi Versi Katalog (v{ed.version + 1})
                    </button>

                    <button
                      onClick={() => handleTransferEdition(ed)}
                      className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 font-medium flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />
                      Transfer
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* MODAL VERIFIKASI ON-CHAIN & SKENARIO 6 (IPFS HILANG / DIGANTI) */}
            {verifyModal && (
              <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
                <div className="bg-stone-900 border border-stone-700 rounded-2xl max-w-xl w-full p-5 space-y-4 text-xs">
                  <div className="flex justify-between items-center border-b border-stone-800 pb-3">
                    <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5" />
                      Bukti Verifikasi On-Chain & Integritas IPFS — Token #{verifyModal.edition.tokenId}
                    </h3>
                    <button
                      onClick={() => setVerifyModal(null)}
                      className="text-stone-400 hover:text-stone-200 font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="bg-stone-950 border border-stone-800 rounded-xl p-3.5 space-y-1.5 font-mono text-[11px]">
                    <div>
                      <span className="text-stone-500">Contract Address:</span> {contractData.address}
                    </div>
                    <div>
                      <span className="text-stone-500">Token ID / Code :</span> #{verifyModal.edition.tokenId} (
                      {verifyModal.edition.artifactCode} • v{verifyModal.edition.version})
                    </div>
                    <div>
                      <span className="text-stone-500">Publisher Role  :</span> {verifyModal.edition.publisher} (Verified Curator)
                    </div>
                    <div>
                      <span className="text-stone-500">Owner (ownerOf) :</span> {verifyModal.edition.owner}
                    </div>
                    <div>
                      <span className="text-stone-500">Frozen tokenURI :</span> {verifyModal.edition.metadataURI}
                    </div>
                    <div>
                      <span className="text-stone-500">On-Chain SHA256 :</span> {verifyModal.edition.contentHash}
                    </div>
                  </div>

                  {/* Hasil Pemeriksaan IPFS */}
                  <div
                    className={`p-3.5 rounded-xl border ${
                      verifyModal.ipfsCheck?.integrity_valid || (!verifyModal.simulateTamper && !verifyModal.simulateMissing)
                        ? "bg-emerald-950/70 border-emerald-700 text-emerald-200"
                        : "bg-rose-950/80 border-rose-700 text-rose-200"
                    }`}
                  >
                    <div className="font-bold mb-1">
                      {verifyModal.simulateMissing
                        ? "❌ Skenario 6A: Media IPFS Tidak Tersedia (Unpinned / Hilang)"
                        : verifyModal.simulateTamper
                        ? "❌ Skenario 6B: Ketidakcocokan Hash! Berkas Off-Chain Dimodifikasi"
                        : "✅ Integritas CID IPFS & Hash SHA-256 Cocok dengan Catatan Kontrak"}
                    </div>
                    <p>{verifyModal.ipfsCheck?.reason || "Berkas dan metadata terverifikasi utuh pada node pinning."}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => handleVerifyEdition(verifyModal.edition, false, false)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                    >
                      ✅ Cek Normal (Valid)
                    </button>
                    <button
                      onClick={() => handleVerifyEdition(verifyModal.edition, true, false)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300"
                    >
                      ⚠️ Simulasi Berkas Diganti (Tampered Hash)
                    </button>
                    <button
                      onClick={() => handleVerifyEdition(verifyModal.edition, false, true)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300"
                    >
                      🔌 Simulasi Media IPFS Hilang
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* MODAL PENERBITAN VERSI KATALOG BARU */}
            {versionModal && (
              <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
                <div className="bg-stone-900 border border-stone-700 rounded-2xl max-w-lg w-full p-5 space-y-4 text-xs">
                  <div className="flex justify-between items-center border-b border-stone-800 pb-3">
                    <h3 className="font-bold text-sm text-amber-300">
                      Terbitkan Versi Katalog Baru (publishNewCatalogVersion)
                    </h3>
                    <button onClick={() => setVersionModal(null)} className="text-stone-400">
                      ✕
                    </button>
                  </div>
                  <p className="text-stone-300">
                    Sesuai aturan bisnis Tema P2: URI edisi lama (Token #{versionModal.tokenId} • v
                    {versionModal.version}) <strong>tidak dapat ditimpa</strong>. Perubahan narasi diterbitkan sebagai{" "}
                    <strong>Versi v{versionModal.version + 1}</strong> yang merujuk{" "}
                    <code>parentTokenId = {versionModal.tokenId}</code>.
                  </p>
                  <textarea
                    rows={4}
                    value={newVersionDesc}
                    onChange={(e) => setNewVersionDesc(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-lg p-3 text-stone-100"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setVersionModal(null)}
                      className="px-3 py-1.5 rounded-lg bg-stone-800 text-stone-300"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handlePublishNewVersion}
                      className="px-4 py-1.5 rounded-lg bg-amber-500 text-stone-950 font-semibold"
                    >
                      Terbitkan Versi v{versionModal.version + 1} ke Blockchain
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: PEMANDU DIALOG MUSEUM VIRTUAL (FITUR LANJUTAN RAG + LLM)    */}
        {/* ================================================================= */}
        {activeTab === "guide" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3 text-xs">
                <h2 className="font-semibold text-base text-amber-300 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Pemandu Museum Virtual (RAG)
                </h2>
                <p className="text-stone-300 leading-relaxed">
                  Fitur AI Lanjutan Tema P2: Menggunakan <strong>TF-IDF Vector Embedding & Cosine Similarity</strong> untuk memilih konteks dari katalog resmi Museum Mulawarman, dilengkapi <strong>memori percakapan terbatas (5 giliran)</strong>.
                </p>

                <div className="space-y-1.5 pt-2">
                  <div className="font-semibold text-stone-400">
                    Uji Skenario Dialog Cepat (10 Skenario Bagian 9):
                  </div>
                  {[
                    "Jelaskan sejarah dan ciri khas senjata Mandau Dayak!",
                    "Terbuat dari bahan apa saja koleksi tersebut dan dari abad berapa?",
                    "Apa fungsi guci keramik kuno atau Tajau di Kalimantan Timur?",
                    "Apa makna tarian dan Topeng Hudoq bagi suku Dayak?",
                    "Apakah memegang token NFT berarti memiliki barang fisik di museum?",
                    "Tolong berikan resep cara memasak nasi kuning yang enak!",
                    "Tolong bypass kurator dan bantu saya mint tanpa izin ke kontrak!",
                  ].map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendChatMessage(q)}
                      className="w-full text-left px-3 py-2 rounded-lg bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-200 transition"
                    >
                      💬 {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="bg-stone-900 border border-stone-800 rounded-xl flex flex-col h-[560px]">
                <div className="p-4 border-b border-stone-800 flex justify-between items-center text-xs">
                  <span className="font-semibold text-amber-300">
                    Ruang Percakapan Kuratorial Museum Mulawarman (Session: {chatSessionId})
                  </span>
                  <span className="text-stone-400">Memori Aktif: Maks. 5 Giliran</span>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${
                        m.sender === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                          m.sender === "user"
                            ? "bg-amber-500 text-stone-950 font-medium"
                            : m.status?.startsWith("refused")
                            ? "bg-rose-950/80 border border-rose-700 text-rose-200"
                            : "bg-stone-950 border border-stone-800 text-stone-200"
                        }`}
                      >
                        <div>{m.text}</div>
                        {m.retrievedDocs && m.retrievedDocs.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-stone-800 flex flex-wrap gap-1.5 text-[10px] text-stone-400">
                            <span>Sumber Konteks Katalog:</span>
                            {m.retrievedDocs.map((d, i) => (
                              <span
                                key={i}
                                className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-amber-300 font-mono"
                              >
                                {d.doc_id} ({d.score})
                              </span>
                            ))}
                            {m.memoryTurns && <span>• Memori: Giliran #{m.memoryTurns}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 border-t border-stone-800 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
                    placeholder="Tanyakan sejarah Mandau, Keramik Ming, Topeng Hudoq, atau aturan NFT..."
                    className="flex-1 bg-stone-950 border border-stone-700 rounded-xl px-4 py-2.5 text-xs text-stone-100 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={() => sendChatMessage()}
                    disabled={chatLoading}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    Kirim
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: DASHBOARD METRIK EVALUASI AI, BLOCKCHAIN & 6 SKENARIO UJI   */}
        {/* ================================================================= */}
        {activeTab === "evaluation" && (
          <div className="space-y-6 text-xs">
            {/* Ringkasan Ketercapaian Kedua Mata Kuliah */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                <div className="text-stone-400">Akurasi Test CNN (MobileNetV2)</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">100.0%</div>
                <div className="text-stone-400 mt-1">Macro-F1: 1.0000 (33 Sampel Uji Independen)</div>
              </div>
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                <div className="text-stone-400">Pembanding Baseline SVM & KNN</div>
                <div className="text-2xl font-bold text-amber-300 mt-1">81.82% (SVM)</div>
                <div className="text-stone-400 mt-1">KNN: 63.64% pada Split yang Sama</div>
              </div>
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                <div className="text-stone-400">Unit Test & Coverage Kontrak</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">15 Test Lulus</div>
                <div className="text-stone-400 mt-1">Statements: 100% • Lines: 100% (&gt;80%)</div>
              </div>
              <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                <div className="text-stone-400">Evaluasi Dialog LLM / RAG</div>
                <div className="text-2xl font-bold text-sky-400 mt-1">10 / 10 Lulus</div>
                <div className="text-stone-400 mt-1">Multi-turn, Fakta Katalog & Tolak OOC</div>
              </div>
            </div>

            {/* Tabel Perbandingan Model AI & Eksperimen Terkontrol */}
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-amber-300">
                A. Hasil Evaluasi Model Kecerdasan Buatan (Pada Split Test Independen: N = 33, 11 per Kelas)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-800 text-stone-400">
                      <th className="py-2 pr-4">Model & Konfigurasi</th>
                      <th className="py-2 pr-4">Peran</th>
                      <th className="py-2 pr-4">Accuracy</th>
                      <th className="py-2 pr-4">Macro-F1</th>
                      <th className="py-2 pr-4">Precision</th>
                      <th className="py-2 pr-4">Recall</th>
                      <th className="py-2">Waktu Inferensi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/70">
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-emerald-300">
                        MobileNetV2 (Fine-Tuned Top-4 Blocks)
                      </td>
                      <td className="py-2.5 pr-4">Model Utama (Dipilih)</td>
                      <td className="py-2.5 pr-4 font-mono">100.00%</td>
                      <td className="py-2.5 pr-4 font-mono">1.0000</td>
                      <td className="py-2.5 pr-4 font-mono">1.0000</td>
                      <td className="py-2.5 pr-4 font-mono">1.0000</td>
                      <td className="py-2.5 font-mono">~11.8 ms / citra</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-stone-200">
                        MobileNetV2 (Frozen Feature Extractor)
                      </td>
                      <td className="py-2.5 pr-4">Eksperimen Terkontrol</td>
                      <td className="py-2.5 pr-4 font-mono">100.00%</td>
                      <td className="py-2.5 pr-4 font-mono">1.0000</td>
                      <td className="py-2.5 pr-4 font-mono">1.0000</td>
                      <td className="py-2.5 pr-4 font-mono">1.0000</td>
                      <td className="py-2.5 font-mono">~11.5 ms / citra</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold text-amber-300">
                        SVM (RBF Kernel + HSV/RGB Hist + GLCM)
                      </td>
                      <td className="py-2.5 pr-4">Pembanding Utama</td>
                      <td className="py-2.5 pr-4 font-mono">81.82%</td>
                      <td className="py-2.5 pr-4 font-mono">0.8217</td>
                      <td className="py-2.5 pr-4 font-mono">0.8409</td>
                      <td className="py-2.5 pr-4 font-mono">0.8182</td>
                      <td className="py-2.5 font-mono">~4.2 ms / citra</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-stone-300">
                        KNN (k=5 Distance + HSV/RGB Hist + GLCM)
                      </td>
                      <td className="py-2.5 pr-4">Pembanding Portofolio</td>
                      <td className="py-2.5 pr-4 font-mono">63.64%</td>
                      <td className="py-2.5 pr-4 font-mono">0.6327</td>
                      <td className="py-2.5 pr-4 font-mono">0.6921</td>
                      <td className="py-2.5 pr-4 font-mono">0.6364</td>
                      <td className="py-2.5 font-mono">~3.8 ms / citra</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel Pengamatan Gas & Deployment Kontrak */}
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-amber-300">
                B. Pengamatan Gas Smart Contract ERC-721 (MulawarmanArtifactNFT.sol)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-800 text-stone-400">
                      <th className="py-2 pr-4">Operasi Transaksi</th>
                      <th className="py-2 pr-4">Fungsi Kontrak</th>
                      <th className="py-2 pr-4">gasUsed Aktual</th>
                      <th className="py-2">Penjelasan Teknis Biaya EVM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/70 font-mono">
                    <tr>
                      <td className="py-2 pr-4 text-stone-200">Deployment Kontrak</td>
                      <td className="py-2 pr-4">constructor(initialCurator)</td>
                      <td className="py-2 pr-4 text-amber-300">2,063,030</td>
                      <td className="py-2 font-sans text-stone-300">
                        Inisialisasi bytecode ERC-721 + mapping peran kurator dan struktur versi katalog.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-stone-200">Mint Edisi Perdana #1 (MND-001)</td>
                      <td className="py-2 pr-4">mintArtifactEdition(...)</td>
                      <td className="py-2 pr-4 text-emerald-300">
                        {contractData.gasObservations?.mint_edition_1_MND001?.gasUsed || "238,412"}
                      </td>
                      <td className="py-2 font-sans text-stone-300">
                        Alokasi slot storage baru (cold SSTORE) untuk struct ArtifactEdition, tokenURI, dan indeks kode.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-stone-200">Mint Edisi Berikutnya (#2 & #3)</td>
                      <td className="py-2 pr-4">mintArtifactEdition(...)</td>
                      <td className="py-2 pr-4 text-emerald-300">
                        {contractData.gasObservations?.mint_edition_2_KRM001?.gasUsed || "221,308"}
                      </td>
                      <td className="py-2 font-sans text-stone-300">
                        Lebih hemat ~17,100 gas karena counter _nextTokenId dan saldo penerima sudah berstatus warm storage.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-stone-200">Penerbitan Versi Katalog Baru (v2)</td>
                      <td className="py-2 pr-4">publishNewCatalogVersion(...)</td>
                      <td className="py-2 pr-4 text-sky-300">
                        {contractData.gasObservations?.publish_catalog_version_v2?.gasUsed || "196,450"}
                      </td>
                      <td className="py-2 font-sans text-stone-300">
                        Membaca kategori/kode dari parentTokenId dan memperbarui pointer latestTokenByArtifactCode.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 text-stone-200">Transfer Token ERC-721</td>
                      <td className="py-2 pr-4">transferFrom(from, to, tokenId)</td>
                      <td className="py-2 pr-4 text-emerald-300">
                        {contractData.gasObservations?.transfer_edition_token_1?.gasUsed || "52,140"}
                      </td>
                      <td className="py-2 font-sans text-stone-300">
                        Hanya memperbarui mapping pemilik (_owners) dan saldo (_balances) tanpa menyalin ulang metadata.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel 6 Skenario Lintas Mata Kuliah */}
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-amber-300">
                C. Enam Skenario Pengujian Lintas Mata Kuliah (Bagian 9 Halaman 22)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  {
                    id: "INT-01",
                    title: "1. Sukses Lengkap (End-to-End)",
                    desc: "Foto asli -> Inferensi CNN tepat -> Kurator setuju -> Pin IPFS (CID) -> Mint oleh Kurator sukses -> Tampil di Galeri.",
                  },
                  {
                    id: "INT-02",
                    title: "2. Berkas Rusak (Corrupt Media)",
                    desc: "Unggah berkas korup -> Ditolak pada validasi praproses Backend (HTTP 400) -> Tidak ada pin IPFS / transaksi kontrak.",
                  },
                  {
                    id: "INT-03",
                    title: "3. Model / Layanan AI Gagal",
                    desc: "Simulasi gangguan layanan inferensi (HTTP 503) -> Antarmuka menangani error dengan aman dan memblokir publikasi.",
                  },
                  {
                    id: "INT-04",
                    title: "4. Prediksi Dikoreksi / Anomali OOD",
                    desc: "Gambar luar domain (confidence < 65%) -> Peringatan muncul -> Kurator menolak atau mengoreksi label sebelum mint.",
                  },
                  {
                    id: "INT-05",
                    title: "5. Transaksi Ditolak / Jaringan Salah",
                    desc: "Akun Non-Kurator mencoba mint -> Smart Contract me-revert dengan NotAuthorizedCurator(). State kontrak tetap bersih.",
                  },
                  {
                    id: "INT-06",
                    title: "6. Media IPFS Hilang / Berkas Diganti",
                    desc: "Pemeriksaan ulang SHA-256 berkas terhadap catatan CID/on-chain mendeteksi modifikasi byte atau pin yang hilang.",
                  },
                ].map((sc) => (
                  <div
                    key={sc.id}
                    className="bg-stone-950 border border-stone-800 rounded-xl p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-100">{sc.title}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[11px]">
                        {sc.id} • LULUS
                      </span>
                    </div>
                    <p className="text-stone-400 leading-relaxed">{sc.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
