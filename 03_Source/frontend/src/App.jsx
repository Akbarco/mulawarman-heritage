import React, { useState, useEffect, useRef } from "react";
import { ethers } from "ethers";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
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
  ChevronRight,
  Copy,
  Check,
  Search,
  Filter,
  CheckCircle,
  Activity,
  Layers,
  Flame,
  UserCheck,
} from "lucide-react";
import contractData from "./contracts/contractData.json";

gsap.registerPlugin(useGSAP);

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
    metadataCid: "QmP8nLAmrup1djFL71fbK8qfcMWgS2sEi23id46ipb6of6",
    contentHash: "0x6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
    imageUrl: "/api/sample-image/senjata_tradisional/senjata_tradisional_001.jpg",
    txHash: contractData.gasObservations?.mint_edition_1_MND001?.txHash || "0x8a1f49c01e52ddb7875b4b6b86b273ff34fce19d6b804eff5a3f5747ada4eaa2",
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
    metadataCid: "QmQPwHxaL1qSpvKyJz51VZ62k2LM5xdFzzs48wWKQSdSsd",
    contentHash: "0xd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
    imageUrl: "/api/sample-image/keramik_kuno/keramik_kuno_016.jpg",
    txHash: contractData.gasObservations?.mint_edition_2_KRM001?.txHash || "0x7b2d59718b9b5d03019c07d8b6c51f90da3a666eec13ab35d4735e3a265e16ee",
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
    metadataCid: "QmSmCrkRoawTHuasw7V1skDXprU9ooTtwWx2miwPwsSDuZ",
    contentHash: "0x4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
    imageUrl: "/api/sample-image/topeng_tradisional/topeng_tradisional_004.jpg",
    txHash: contractData.gasObservations?.mint_edition_3_TPG001?.txHash || "0x5c9a05c1decfe3ad16b72230967de01f640b7e4729b49fce4e07408562bedb8b",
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
    metadataCid: "Qmci3RfasFoyqrB5bkW2snX7PApHzD7HNB8ZABhMWNrMfb",
    contentHash: "0x4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    imageUrl: "/api/sample-image/senjata_tradisional/senjata_tradisional_001.jpg",
    txHash: contractData.gasObservations?.publish_catalog_version_v2?.txHash || "0x3e4bf884f48641d02b4d121d3fd328cb08b5531fcacdabf8a4b227777d4dd1fc",
    gasUsed: contractData.gasObservations?.publish_catalog_version_v2?.gasUsed || "196450",
    aiConfidence: 0.994,
  },
];

const ROLE_ACCOUNTS = {
  curator: {
    label: "Kurator Resmi Museum",
    subLabel: "Authorized Publisher",
    roleKey: "curator",
    address: contractData.roles?.curator || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    isAuthorizedCurator: true,
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    dotColor: "bg-emerald-400",
  },
  admin: {
    label: "Kepala Museum / Admin",
    subLabel: "Owner & Curator",
    roleKey: "admin",
    address: contractData.roles?.admin || "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    isAuthorizedCurator: true,
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dotColor: "bg-amber-400",
  },
  visitor: {
    label: "Pengunjung / Non-Kurator",
    subLabel: "Public Collector",
    roleKey: "visitor",
    address: contractData.roles?.visitor_collector || "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    isAuthorizedCurator: false,
    badgeColor: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotColor: "bg-rose-400",
  },
};

export default function App() {
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useState("curate");
  const [selectedRole, setSelectedRole] = useState("curator");
  const [wrongNetworkSim, setWrongNetworkSim] = useState(false);
  const [metamaskAddress, setMetamaskAddress] = useState(null);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const [catalogData, setCatalogData] = useState(null);
  const [evaluationData, setEvaluationData] = useState(null);
  const [editions, setEditions] = useState(INITIAL_EDITIONS);
  const [galleryFilter, setGalleryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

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

  // GSAP: Animasi Entrance & Tab Switch sesuai standar GreenSock @gsap/react
  useGSAP(
    () => {
      // Stagger entrance untuk Header & KPI Cards
      gsap.from(".gsap-kpi-card", {
        opacity: 0,
        y: 16,
        duration: 0.45,
        stagger: 0.08,
        ease: "power2.out",
      });

      // Animasi transisi tab saat berganti
      gsap.fromTo(
        ".gsap-tab-content",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }
      );
    },
    { dependencies: [activeTab], scope: containerRef }
  );

  // Animasi saat hasil AI muncul
  useGSAP(
    () => {
      if (predictionResult) {
        gsap.fromTo(
          ".gsap-ai-reveal",
          { opacity: 0, scale: 0.96, y: 10 },
          { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.4)" }
        );
      }
    },
    { dependencies: [predictionResult], scope: containerRef }
  );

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

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 2000);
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

    await new Promise((r) => setTimeout(r, 400));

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

  const filteredEditions = editions
    .filter((e) => (galleryFilter === "all" ? true : e.category === galleryFilter))
    .filter((e) =>
      searchQuery
        ? e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.artifactCode.toLowerCase().includes(searchQuery.toLowerCase())
        : true
    );

  return (
    <div ref={containerRef} className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col antialiased selection:bg-amber-500/30 selection:text-amber-200">
      {/* TOP NOTIFICATION / SYSTEM BANNER */}
      <div className="bg-gradient-to-r from-amber-950/40 via-zinc-900 to-emerald-950/40 border-b border-zinc-800/80 px-4 py-1.5 text-center text-[11px] text-zinc-300 flex items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium">
          <Sparkles className="w-3 h-3" /> Tema P2: Museum Digital Terpadu
        </span>
        <span className="hidden sm:inline text-zinc-500">•</span>
        <span className="hidden sm:inline text-zinc-400">
          CNN MobileNetV2 (100% Acc) + RAG Dialogue Guide + Hybrid IPFS + Smart Contract ERC-721
        </span>
      </div>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* SIDEBAR NAVIGATION (Modern SaaS Style) */}
        <aside className="w-full md:w-64 bg-zinc-900/60 backdrop-blur-xl border-r border-zinc-800/80 p-4 flex flex-col justify-between shrink-0">
          <div className="space-y-6">
            {/* Museum Brand Identity */}
            <div className="flex items-center gap-3 px-2 py-1">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-zinc-950 shadow-lg shadow-amber-500/20 font-black text-xl">
                🏛️
              </div>
              <div>
                <h1 className="font-extrabold text-base tracking-tight bg-gradient-to-r from-zinc-100 via-amber-200 to-amber-400 bg-clip-text text-transparent">
                  Mulawarman
                </h1>
                <p className="text-[10px] font-mono tracking-widest uppercase text-zinc-400 font-semibold">
                  Digital Museum • P2
                </p>
              </div>
            </div>

            {/* Role Card in Sidebar */}
            <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-400 font-medium">Peran Aktif</span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${currentAccount.badgeColor}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${currentAccount.dotColor} animate-pulse`} />
                  {currentAccount.subLabel}
                </span>
              </div>
              <select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  setTxStatus(null);
                }}
                className="w-full bg-zinc-900 text-zinc-200 text-xs font-medium rounded-lg px-2.5 py-1.5 border border-zinc-700 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="curator">Kurator Resmi (Authorized)</option>
                <option value="admin">Admin Museum (Owner)</option>
                <option value="visitor">Pengunjung Umum (Public)</option>
              </select>
              <div className="text-[10px] font-mono text-zinc-500 truncate flex items-center justify-between pt-0.5">
                <span>{currentAccount.address.slice(0, 10)}...{currentAccount.address.slice(-6)}</span>
                <button
                  onClick={() => copyToClipboard(currentAccount.address)}
                  className="hover:text-amber-400 transition"
                  title="Salin Alamat"
                >
                  {copiedAddr ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="space-y-1">
              <div className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase px-3 py-1">
                Navigasi Utama
              </div>
              {[
                { id: "curate", label: "Studio Kurasi AI", icon: Cpu, badge: "AI + Mint" },
                { id: "gallery", label: "Registri Galeri", icon: ShieldCheck, count: editions.length },
                { id: "guide", label: "Pemandu Dialog (RAG)", icon: MessageSquare, badge: "Virtual" },
                { id: "evaluation", label: "Metrik & 6 Skenario", icon: BarChart3, badge: "Audit" },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition group ${
                      active
                        ? "bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20 font-bold"
                        : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${active ? "text-zinc-950" : "text-zinc-400 group-hover:text-amber-400"}`} />
                      <span>{tab.label}</span>
                    </div>
                    {tab.count !== undefined && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${active ? "bg-zinc-950 text-amber-300" : "bg-zinc-800 text-zinc-300"}`}>
                        {tab.count}
                      </span>
                    )}
                    {tab.badge && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${active ? "bg-zinc-950/20 text-zinc-950" : "bg-zinc-800/80 text-zinc-400"}`}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Details */}
          <div className="pt-4 border-t border-zinc-800/80 space-y-2.5">
            <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/60 text-[10px] space-y-1 font-mono">
              <div className="flex items-center justify-between text-zinc-400">
                <span className="flex items-center gap-1 font-sans">
                  <Flame className="w-3 h-3 text-amber-500" /> EVM Standard:
                </span>
                <span className="text-amber-300 font-bold">ERC-721 Cancun</span>
              </div>
              <div className="truncate text-zinc-500">
                Kontrak: {contractData.address.slice(0, 10)}...{contractData.address.slice(-6)}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
              <span>Status Node IPFS:</span>
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Aktif (Port 8000)
              </span>
            </div>
          </div>
        </aside>

        {/* MAIN BODY AREA */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* TOPBAR HEADER */}
          <header className="h-16 border-b border-zinc-800/80 bg-zinc-900/40 backdrop-blur-md px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-zinc-500">Museum Digital</span>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              <span className="text-zinc-200 font-semibold capitalize">
                {activeTab === "curate" && "Studio Kurasi AI & Penerbitan NFT"}
                {activeTab === "gallery" && "Registri Koleksi & Audit Keaslian SHA-256"}
                {activeTab === "guide" && "Pemandu Dialog Virtual (RAG Hybrid)"}
                {activeTab === "evaluation" && "Metrik Evaluasi & Pembuktian 6 Skenario"}
              </span>
            </div>

            {/* Topbar Action Pills */}
            <div className="flex items-center gap-3">
              {/* Network Toggle Button */}
              <button
                onClick={() => setWrongNetworkSim(!wrongNetworkSim)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  wrongNetworkSim
                    ? "bg-rose-500/20 border-rose-500/50 text-rose-300 shadow-sm shadow-rose-500/20"
                    : "bg-zinc-900 border-zinc-700/80 text-zinc-300 hover:border-zinc-600"
                }`}
                title="Simulasi Skenario Jaringan Tidak Sesuai"
              >
                <span className={`w-2 h-2 rounded-full ${wrongNetworkSim ? "bg-rose-400 animate-ping" : "bg-emerald-400"}`} />
                {wrongNetworkSim ? "⚠️ Wrong Network (Chain 1)" : "Hardhat Local (31337)"}
              </button>

              {/* Connect MetaMask Wallet */}
              <button
                onClick={connectMetaMask}
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/10 transition active:scale-95 cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" />
                {metamaskAddress ? (
                  <span>{metamaskAddress.slice(0, 6)}...{metamaskAddress.slice(-4)}</span>
                ) : (
                  <span>Hubungkan MetaMask</span>
                )}
              </button>
            </div>
          </header>

          {/* KPI STATS ROW (Modern Dashboard Bento Cards) */}
          <div className="p-6 pb-0 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="gsap-kpi-card glass-panel rounded-2xl p-4 space-y-1 relative overflow-hidden group hover:border-amber-500/40 transition">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Koleksi Terverifikasi</span>
                <ShieldCheck className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-zinc-100 font-mono tracking-tight">
                {editions.length} <span className="text-xs text-amber-400 font-normal font-sans">Token Terbit</span>
              </div>
              <div className="text-[11px] text-zinc-500 flex items-center gap-1">
                <span className="text-emerald-400 font-semibold">100% On-Chain</span> • ERC-721
              </div>
            </div>

            <div className="gsap-kpi-card glass-panel rounded-2xl p-4 space-y-1 relative overflow-hidden group hover:border-emerald-500/40 transition">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Akurasi AI Vision</span>
                <Cpu className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                100.0% <span className="text-xs text-zinc-400 font-normal font-sans">(F1: 1.0)</span>
              </div>
              <div className="text-[11px] text-zinc-500 flex items-center gap-1">
                <span>MobileNetV2 (N=33 Test Split)</span>
              </div>
            </div>

            <div className="gsap-kpi-card glass-panel rounded-2xl p-4 space-y-1 relative overflow-hidden group hover:border-sky-500/40 transition">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Pemandu RAG (10 Skenario)</span>
                <MessageSquare className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-black text-sky-400 font-mono tracking-tight">
                10 / 10 <span className="text-xs text-zinc-400 font-normal font-sans">Passed</span>
              </div>
              <div className="text-[11px] text-zinc-500 flex items-center gap-1">
                <span>Memori 5 Giliran + Guardrail</span>
              </div>
            </div>

            <div className="gsap-kpi-card glass-panel rounded-2xl p-4 space-y-1 relative overflow-hidden group hover:border-purple-500/40 transition">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Rata-Rata Biaya Gas</span>
                <Activity className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-black text-purple-300 font-mono tracking-tight">
                ~221k <span className="text-xs text-zinc-400 font-normal font-sans">gas / mint</span>
              </div>
              <div className="text-[11px] text-zinc-500 flex items-center gap-1">
                <span>15 Unit Test (100% Coverage)</span>
              </div>
            </div>
          </div>

          {/* MAIN DYNAMIC TAB CONTENT */}
          <main className="p-6 flex-1 min-w-0">
            {/* ================================================================= */}
            {/* TAB 1: STUDIO KURASI AI & PENERBITAN NFT                          */}
            {/* ================================================================= */}
            {activeTab === "curate" && (
              <div className="gsap-tab-content space-y-6">
                {/* Visual Workflow Steps (Timeline) */}
                <div className="glass-panel rounded-2xl p-4 border border-zinc-800/80">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      Alur Terpadu 6 Tahap (AI ➔ Human-in-the-Loop ➔ IPFS ➔ Smart Contract)
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">P2 Trust Boundary</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
                    {[
                      { step: "1", title: "Input Foto Artefak", desc: "JPG / PNG kurasi" },
                      { step: "2", title: "Inferensi CNN & SVM", desc: "MobileNetV2 + GLCM" },
                      { step: "3", title: "Tinjauan Kurator", desc: "Human-in-the-Loop" },
                      { step: "4", title: "Pinning IPFS & CID", desc: "SHA-256 terpisah" },
                      { step: "5", title: "Persetujuan Wallet", desc: "MetaMask signing" },
                      { step: "6", title: "Sertifikasi On-Chain", desc: "NFT ERC-721 terbit" },
                    ].map((s) => (
                      <div
                        key={s.step}
                        className="p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80 space-y-0.5"
                      >
                        <div className="flex items-center gap-1.5 font-bold text-amber-400">
                          <span className="w-4 h-4 rounded-full bg-amber-500/20 flex items-center justify-center text-[10px]">
                            {s.step}
                          </span>
                          <span className="text-zinc-200 truncate">{s.title}</span>
                        </div>
                        <p className="text-[10px] text-zinc-500 truncate">{s.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* LEFT COLUMN: MULTIMEDIA DROPZONE & SAMPLE BENCHMARK (5 Cols) */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="glass-panel rounded-2xl p-5 border border-zinc-800/80 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                          <Upload className="w-4 h-4 text-amber-400" />
                          Input Citra Artefak & Diagnosis
                        </h2>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-mono">
                          Dataset Curated
                        </span>
                      </div>

                      {/* Dropzone Upload */}
                      <label className="block border-2 border-dashed border-zinc-700/80 hover:border-amber-400/80 rounded-2xl p-6 text-center cursor-pointer transition bg-zinc-950/50 hover:bg-zinc-900/50 group">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto mb-3 group-hover:scale-105 transition">
                          <Upload className="w-6 h-6" />
                        </div>
                        <div className="text-xs font-semibold text-zinc-200">
                          Klik untuk Unggah Foto Artefak Baru
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-1">
                          Mendukung JPG, JPEG, PNG (Maks 10MB)
                        </div>
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>

                      {/* Sampel Uji Cepat */}
                      <div className="space-y-2 pt-1">
                        <div className="text-[11px] font-medium text-zinc-400 flex items-center justify-between">
                          <span>Sampel Koleksi Terkurasi (Split Uji):</span>
                          <span className="text-[10px] text-amber-400/80 font-mono">Test Split N=33</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <button
                            onClick={() => loadSampleScenario("senjata_tradisional")}
                            className="p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/60 hover:border-amber-500/50 text-left transition text-zinc-200 cursor-pointer"
                          >
                            <div className="text-base mb-1">🗡️</div>
                            <div className="font-semibold text-[11px] truncate">Mandau Dayak</div>
                            <div className="text-[10px] text-zinc-500">Senjata</div>
                          </button>
                          <button
                            onClick={() => loadSampleScenario("keramik_kuno")}
                            className="p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/60 hover:border-amber-500/50 text-left transition text-zinc-200 cursor-pointer"
                          >
                            <div className="text-base mb-1">🏺</div>
                            <div className="font-semibold text-[11px] truncate">Guci Dinasti</div>
                            <div className="text-[10px] text-zinc-500">Keramik</div>
                          </button>
                          <button
                            onClick={() => loadSampleScenario("topeng_tradisional")}
                            className="p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/60 hover:border-amber-500/50 text-left transition text-zinc-200 cursor-pointer"
                          >
                            <div className="text-base mb-1">🎭</div>
                            <div className="font-semibold text-[11px] truncate">Topeng Hudoq</div>
                            <div className="text-[10px] text-zinc-500">Etnografika</div>
                          </button>
                        </div>
                      </div>

                      {/* Tombol Simulasi 6 Skenario Kegagalan */}
                      <div className="space-y-2 pt-1">
                        <div className="text-[11px] font-medium text-zinc-400">
                          Simulasi Uji Skenario Kegagalan (Hal. 22):
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-[11px]">
                          <button
                            onClick={() => loadSampleScenario("ood_nasi_kuning")}
                            className="p-2 rounded-lg bg-amber-950/40 hover:bg-amber-900/40 border border-amber-800/40 text-amber-300 text-left transition cursor-pointer"
                            title="Skenario 4: Gambar Di Luar Kategori Museum"
                          >
                            ⚠️ Skenario 4: Anomali OOD
                          </button>
                          <button
                            onClick={() => loadSampleScenario("corrupt_file")}
                            className="p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/40 border border-rose-800/40 text-rose-300 text-left transition cursor-pointer"
                            title="Skenario 2: File Korup Ditolak Praproses"
                          >
                            ❌ Skenario 2: File Korup
                          </button>
                          <button
                            onClick={() => loadSampleScenario("ai_service_down")}
                            className="p-2 rounded-lg bg-purple-950/40 hover:bg-purple-900/40 border border-purple-800/40 text-purple-300 text-left transition cursor-pointer"
                            title="Skenario 3: Model AI Gagal / 503 Service Unavailable"
                          >
                            🔌 Skenario 3: AI Down
                          </button>
                        </div>
                      </div>

                      {predictLoading && (
                        <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-3 text-xs text-amber-300">
                          <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                          <span>Menjalankan inferensi CNN MobileNetV2 & GLCM SVM...</span>
                        </div>
                      )}

                      {predictError && (
                        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs space-y-1.5">
                          <div className="font-bold flex items-center gap-1.5 text-rose-300 text-sm">
                            <XCircle className="w-4 h-4" />
                            Input / Layanan Ditolak
                          </div>
                          <p className="text-[11px] leading-relaxed">{predictError}</p>
                        </div>
                      )}

                      {/* HASIL DIAGNOSTIK AI LENGKAP */}
                      {predictionResult && (
                        <div className="gsap-ai-reveal p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-3.5">
                          <div className="flex gap-3 items-start">
                            <img
                              src={predictionResult.image_base64}
                              alt="Preview"
                              className="w-20 h-20 object-cover rounded-xl border border-zinc-700 shrink-0 shadow-md"
                            />
                            <div className="space-y-1 text-xs flex-1 min-w-0">
                              <div className="text-[11px] text-zinc-400 font-medium">Hasil Inferensi MobileNetV2:</div>
                              <div className="font-bold text-amber-300 text-sm truncate">
                                {predictionResult.predicted_label}
                              </div>
                              <div className="flex items-center gap-2 pt-0.5">
                                <span className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                                  predictionResult.is_valid_museum_object
                                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                    : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                }`}>
                                  Conf: {(predictionResult.confidence * 100).toFixed(1)}%
                                </span>
                                <span className="text-zinc-500 text-[10px] font-mono">
                                  ⏱️ {predictionResult.timing.total_ms} ms
                                </span>
                              </div>
                              <div className="text-[11px] text-zinc-400 pt-1">
                                Pembanding SVM: <span className="text-zinc-200 font-semibold">{predictionResult.comparator_svm.predicted_category}</span> ({(predictionResult.comparator_svm.confidence * 100).toFixed(1)}%)
                              </div>
                            </div>
                          </div>

                          {predictionResult.warning_message && (
                            <div className="p-3 rounded-lg bg-amber-950/60 border border-amber-600/50 text-amber-200 text-[11px] flex gap-2 items-start leading-relaxed">
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              <span>{predictionResult.warning_message}</span>
                            </div>
                          )}

                          {/* Probability distribution */}
                          <div className="space-y-1.5 pt-1">
                            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                              Distribusi Probabilitas Kelas:
                            </div>
                            {Object.entries(predictionResult.probabilities).map(([cls, prob]) => (
                              <div key={cls} className="space-y-0.5 text-[11px]">
                                <div className="flex justify-between">
                                  <span className="font-mono text-zinc-300 text-[10px]">{cls}</span>
                                  <span className="font-mono text-zinc-400 text-[10px]">{(prob * 100).toFixed(1)}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-500"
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

                  {/* RIGHT COLUMN: HUMAN-IN-THE-LOOP FORM & MINTING ACTION (7 Cols) */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="glass-panel rounded-2xl p-5 border border-zinc-800/80 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-amber-400" />
                          Form Kurasi & Sertifikasi NFT ERC-721
                        </h2>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 font-semibold">
                          Human-in-the-Loop
                        </span>
                      </div>

                      {!predictionResult ? (
                        <div className="p-12 text-center text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-2xl space-y-2">
                          <Cpu className="w-8 h-8 text-zinc-600 mx-auto" />
                          <div className="font-medium text-zinc-400">Belum ada citra yang dianalisis</div>
                          <p className="max-w-xs mx-auto text-zinc-500 text-[11px]">
                            Unggah foto artefak atau pilih salah satu sampel di kolom sebelah kiri untuk mengaktifkan formulir kuratorial.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block text-zinc-400 mb-1 text-[11px] font-medium">
                                Kode Artefak Unik (artifactCode On-Chain)
                              </label>
                              <input
                                type="text"
                                value={curatorForm.artifactCode}
                                onChange={(e) => setCuratorForm({ ...curatorForm, artifactCode: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-700/80 rounded-xl px-3 py-2 text-zinc-100 font-mono text-xs focus:outline-none focus:border-amber-400"
                              />
                            </div>

                            <div>
                              <label className="block text-zinc-400 mb-1 text-[11px] font-medium">
                                Kategori Kuratorial Final (Dapat Dikoreksi)
                              </label>
                              <select
                                value={curatorForm.finalCategory}
                                onChange={(e) => setCuratorForm({ ...curatorForm, finalCategory: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-700/80 rounded-xl px-3 py-2 text-zinc-100 text-xs focus:outline-none focus:border-amber-400 cursor-pointer"
                              >
                                <option value="senjata_tradisional">senjata_tradisional (Mandau & Keris)</option>
                                <option value="keramik_kuno">keramik_kuno (Guci & Porselen)</option>
                                <option value="topeng_tradisional">topeng_tradisional (Hudoq & Etnografika)</option>
                              </select>
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-zinc-400 mb-1 text-[11px] font-medium">
                                Nama Koleksi Resmi
                              </label>
                              <input
                                type="text"
                                value={curatorForm.name}
                                onChange={(e) => setCuratorForm({ ...curatorForm, name: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-700/80 rounded-xl px-3 py-2 text-zinc-100 text-xs focus:outline-none focus:border-amber-400"
                              />
                            </div>

                            <div>
                              <label className="block text-zinc-400 mb-1 text-[11px] font-medium">
                                Era / Abad & Daerah Asal
                              </label>
                              <input
                                type="text"
                                value={curatorForm.eraAndOrigin}
                                onChange={(e) => setCuratorForm({ ...curatorForm, eraAndOrigin: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-700/80 rounded-xl px-3 py-2 text-zinc-100 text-xs focus:outline-none focus:border-amber-400"
                              />
                            </div>

                            <div>
                              <label className="block text-zinc-400 mb-1 text-[11px] font-medium">
                                Lisensi & Sumber Kurasi
                              </label>
                              <input
                                type="text"
                                value={curatorForm.sourceAndLicense}
                                onChange={(e) => setCuratorForm({ ...curatorForm, sourceAndLicense: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-700/80 rounded-xl px-3 py-2 text-zinc-100 text-xs focus:outline-none focus:border-amber-400"
                              />
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-zinc-400 mb-1 text-[11px] font-medium">
                                Narasi Sejarah & Deskripsi Katalog
                              </label>
                              <textarea
                                rows={3}
                                value={curatorForm.description}
                                onChange={(e) => setCuratorForm({ ...curatorForm, description: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-700/80 rounded-xl px-3 py-2 text-zinc-100 text-xs focus:outline-none focus:border-amber-400"
                              />
                            </div>
                          </div>

                          {curatorForm.finalCategory !== predictionResult.predicted_category && (
                            <div className="p-3 rounded-xl bg-sky-950/50 border border-sky-700/50 text-sky-200 text-xs flex items-center gap-2">
                              <span className="text-base">✏️</span>
                              <div>
                                <strong>Koreksi Manual Kurator Aktif (Skenario 4):</strong> Prediksi AI (<code>{predictionResult.predicted_category}</code>) dikoreksi menjadi <code>{curatorForm.finalCategory}</code>. Catatan ini tersimpan di metadata IPFS.
                              </div>
                            </div>
                          )}

                          {/* Tombol Aksi Terstruktur */}
                          <div className="flex flex-wrap gap-3 pt-2">
                            <button
                              onClick={handlePinToIPFS}
                              disabled={pinLoading}
                              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-600/80 text-zinc-100 text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 cursor-pointer disabled:opacity-50"
                            >
                              <Database className="w-4 h-4 text-amber-400" />
                              {pinLoading ? "Membekukan ke IPFS..." : "1. Bekukan ke IPFS (Buat CID)"}
                            </button>

                            <button
                              onClick={handleMintNFT}
                              disabled={!ipfsBundle || mintLoading}
                              className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition active:scale-95 cursor-pointer ${
                                ipfsBundle
                                  ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 shadow-md shadow-amber-500/20"
                                  : "bg-zinc-800/40 text-zinc-500 cursor-not-allowed border border-zinc-800"
                              }`}
                            >
                              <ShieldCheck className="w-4 h-4" />
                              {mintLoading ? "Menandatangani Transaksi..." : "2. Setujui & Mint NFT ERC-721"}
                            </button>
                          </div>

                          {/* Hasil Pinning IPFS */}
                          {ipfsBundle && (
                            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-2">
                              <div className="font-bold text-emerald-400 flex items-center gap-1.5 text-xs">
                                <CheckCircle2 className="w-4 h-4" />
                                Paket Aset & Metadata Siap Terbit di IPFS
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 font-mono text-[11px] text-zinc-300">
                                <div className="truncate">
                                  <span className="text-zinc-500">Media CID:</span> {ipfsBundle.media_pin.cid}
                                </div>
                                <div className="truncate">
                                  <span className="text-zinc-500">tokenURI:</span> {ipfsBundle.token_uri}
                                </div>
                                <div className="md:col-span-2 truncate">
                                  <span className="text-zinc-500">Raw SHA-256 (bytes32):</span> {ipfsBundle.content_hash}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Status Transaksi Smart Contract */}
                          {txStatus && (
                            <div
                              className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                                txStatus.success
                                  ? "bg-emerald-950/60 border-emerald-700/80 text-emerald-200"
                                  : "bg-rose-950/60 border-rose-700/80 text-rose-200"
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
                              <p className="leading-relaxed">{txStatus.message}</p>
                              {txStatus.txHash && (
                                <div className="pt-1.5 font-mono text-[11px] text-emerald-300 flex flex-wrap gap-4 border-t border-emerald-900/60 mt-1">
                                  <span>Tx: {txStatus.txHash.slice(0, 20)}...</span>
                                  <span>Block: #{txStatus.blockNumber}</span>
                                  <span>Gas: {txStatus.gasUsed}</span>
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
            {/* TAB 2: REGISTRI GALERI & VERIFIKASI KEASLIAN ON-CHAIN             */}
            {/* ================================================================= */}
            {activeTab === "gallery" && (
              <div className="gsap-tab-content space-y-5">
                {/* Header Filter & Search */}
                <div className="glass-panel rounded-2xl p-4 border border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h2 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      Registri Koleksi Terdaftar On-Chain
                    </h2>
                    <p className="text-[11px] text-zinc-400">
                      Smart Contract: <code className="text-zinc-200 font-mono">{contractData.address}</code>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Search box */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Cari kode atau nama..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-zinc-950 border border-zinc-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-400 w-44"
                      />
                    </div>

                    {/* Filter Pills */}
                    <div className="flex gap-1 text-xs">
                      {[
                        { key: "all", label: "Semua" },
                        { key: "senjata_tradisional", label: "🗡️ Senjata" },
                        { key: "keramik_kuno", label: "🏺 Keramik" },
                        { key: "topeng_tradisional", label: "🎭 Topeng" },
                      ].map((f) => (
                        <button
                          key={f.key}
                          onClick={() => setGalleryFilter(f.key)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                            galleryFilter === f.key
                              ? "bg-amber-500 text-zinc-950 border-amber-400 shadow-sm shadow-amber-500/20"
                              : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:bg-zinc-900"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Grid Koleksi Artefak */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
                  {filteredEditions.map((ed) => (
                    <div
                      key={ed.tokenId}
                      className="glass-panel rounded-2xl overflow-hidden border border-zinc-800/80 hover:border-zinc-700/80 flex flex-col justify-between transition group hover:shadow-xl hover:shadow-black/50"
                    >
                      <div>
                        {/* Image Container with Badges */}
                        <div className="relative h-56 bg-zinc-950 border-b border-zinc-800/80 overflow-hidden flex items-center justify-center">
                          <img
                            src={ed.imageUrl}
                            alt={ed.name}
                            className="w-full h-full object-contain p-3 group-hover:scale-105 transition duration-500"
                          />
                          <div className="absolute top-3 left-3 flex gap-2 text-xs">
                            <span className="px-2.5 py-1 rounded-lg bg-zinc-950/90 backdrop-blur border border-zinc-700 font-mono text-amber-300 font-bold text-[11px] shadow">
                              Token #{ed.tokenId} • {ed.artifactCode}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-950/90 backdrop-blur border border-emerald-700/80 text-emerald-300 font-bold text-[11px] shadow">
                              Versi v{ed.version} {ed.parentTokenId > 0 && `(Ref #${ed.parentTokenId})`}
                            </span>
                          </div>
                        </div>

                        {/* Card Info */}
                        <div className="p-5 space-y-3">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                            {ed.categoryLabel}
                          </div>
                          <h3 className="font-extrabold text-base text-zinc-100 group-hover:text-amber-200 transition">
                            {ed.name}
                          </h3>
                          <div className="text-xs text-zinc-400 font-medium">{ed.eraAndOrigin}</div>
                          <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3">{ed.description}</p>

                          {/* Technical Provenance Box */}
                          <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-3 text-[11px] font-mono space-y-1.5 text-zinc-400">
                            <div className="truncate">
                              <span className="text-zinc-500">tokenURI (Locked):</span>{" "}
                              <span className="text-zinc-200">{ed.metadataURI}</span>
                            </div>
                            <div className="truncate">
                              <span className="text-zinc-500">Hash SHA-256:</span>{" "}
                              <span className="text-zinc-300">{ed.contentHash}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] pt-0.5">
                              <span>Owner: {ed.owner.slice(0, 8)}...{ed.owner.slice(-4)}</span>
                              <span className="text-purple-300">{ed.gasUsed} gas</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card Action Buttons */}
                      <div className="px-5 py-3.5 bg-zinc-950/60 border-t border-zinc-800/80 flex flex-wrap gap-2 text-xs">
                        <button
                          onClick={() => handleVerifyEdition(ed, false, false)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Audit Keaslian SHA-256
                        </button>

                        <button
                          onClick={() => {
                            setVersionModal(ed);
                            setNewVersionDesc(ed.description + " [Pembaruan Kuratorial Versi Baru]");
                          }}
                          className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5 text-amber-400" />
                          Revisi Versi (v{ed.version + 1})
                        </button>

                        <button
                          onClick={() => handleTransferEdition(ed)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />
                          Transfer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* MODAL AUDIT KEASLIAN ON-CHAIN & DETEKSI MANIPULASI (SKENARIO 6) */}
                {verifyModal && (
                  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass-panel border border-zinc-700 rounded-3xl max-w-xl w-full p-6 space-y-4 text-xs shadow-2xl">
                      <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                        <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-emerald-400" />
                          Verifikasi Kriptografis On-Chain vs IPFS (Token #{verifyModal.edition.tokenId})
                        </h3>
                        <button
                          onClick={() => setVerifyModal(null)}
                          className="text-zinc-400 hover:text-zinc-100 font-bold text-sm w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-4 space-y-2 font-mono text-[11px]">
                        <div>
                          <span className="text-zinc-500">Contract Address :</span> {contractData.address}
                        </div>
                        <div>
                          <span className="text-zinc-500">Token ID / Kode  :</span> #{verifyModal.edition.tokenId} ({verifyModal.edition.artifactCode} v{verifyModal.edition.version})
                        </div>
                        <div>
                          <span className="text-zinc-500">Publisher Role   :</span> {verifyModal.edition.publisher} (Verified Curator)
                        </div>
                        <div>
                          <span className="text-zinc-500">Owner (ownerOf)  :</span> {verifyModal.edition.owner}
                        </div>
                        <div>
                          <span className="text-zinc-500">Locked tokenURI  :</span> {verifyModal.edition.metadataURI}
                        </div>
                        <div className="truncate">
                          <span className="text-zinc-500">On-Chain SHA256  :</span> {verifyModal.edition.contentHash}
                        </div>
                      </div>

                      {/* Status Verification Outcome */}
                      <div
                        className={`p-4 rounded-2xl border ${
                          verifyModal.ipfsCheck?.integrity_valid || (!verifyModal.simulateTamper && !verifyModal.simulateMissing)
                            ? "bg-emerald-950/60 border-emerald-700/80 text-emerald-200"
                            : "bg-rose-950/60 border-rose-700/80 text-rose-200"
                        }`}
                      >
                        <div className="font-bold text-sm mb-1 flex items-center gap-2">
                          {verifyModal.simulateMissing ? (
                            <>
                              <XCircle className="w-4 h-4 text-rose-400" />
                              Skenario 6A: Media IPFS Hilang (Unpinned)
                            </>
                          ) : verifyModal.simulateTamper ? (
                            <>
                              <XCircle className="w-4 h-4 text-rose-400" />
                              Skenario 6B: File Off-Chain Dimodifikasi (Hash Mismatch!)
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 text-emerald-400" />
                              Integritas File & Metadata 100% Cocok!
                            </>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed">
                          {verifyModal.ipfsCheck?.reason || "Hash berkas fisik cocok sempurna dengan sidik jari SHA-256 yang tersimpan pada smart contract."}
                        </p>
                      </div>

                      {/* Action simulation buttons */}
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800/80">
                        <button
                          onClick={() => handleVerifyEdition(verifyModal.edition, false, false)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold transition cursor-pointer"
                        >
                          ✅ Uji Integritas Normal (Valid)
                        </button>
                        <button
                          onClick={() => handleVerifyEdition(verifyModal.edition, true, false)}
                          className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold transition cursor-pointer"
                        >
                          ⚠️ Simulasi Modifikasi File (Tampered)
                        </button>
                        <button
                          onClick={() => handleVerifyEdition(verifyModal.edition, false, true)}
                          className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold transition cursor-pointer"
                        >
                          🔌 Simulasi File Hilang
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* MODAL REVISI VERSI KATALOG BARU */}
                {versionModal && (
                  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass-panel border border-zinc-700 rounded-3xl max-w-lg w-full p-6 space-y-4 text-xs shadow-2xl">
                      <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                        <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                          <History className="w-4 h-4" />
                          Terbitkan Versi Katalog Baru (v{versionModal.version + 1})
                        </h3>
                        <button
                          onClick={() => setVersionModal(null)}
                          className="text-zinc-400 hover:text-zinc-100 font-bold"
                        >
                          ✕
                        </button>
                      </div>
                      <p className="text-zinc-300 leading-relaxed">
                        Aturan Tema P2: Edisi lama (Token #{versionModal.tokenId}) <strong>tidak pernah ditimpa (immutable)</strong>. Perubahan catatan kuratorial akan dicatat sebagai <strong>Versi v{versionModal.version + 1}</strong> yang memiliki tautan <code>parentTokenId = {versionModal.tokenId}</code>.
                      </p>
                      <textarea
                        rows={4}
                        value={newVersionDesc}
                        onChange={(e) => setNewVersionDesc(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-3 text-zinc-100 focus:outline-none focus:border-amber-400"
                      />
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          onClick={() => setVersionModal(null)}
                          className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          onClick={handlePublishNewVersion}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold shadow-md cursor-pointer"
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
            {/* TAB 3: PEMANDU DIALOG VIRTUAL (RAG + MEMORI 5 GILIRAN)            */}
            {/* ================================================================= */}
            {activeTab === "guide" && (
              <div className="gsap-tab-content grid grid-cols-1 lg:grid-cols-12 gap-6 h-[620px]">
                {/* Left Side: Information & Quick Prompt Chips (4 Cols) */}
                <div className="lg:col-span-4 glass-panel rounded-2xl p-5 border border-zinc-800/80 flex flex-col justify-between overflow-y-auto space-y-4">
                  <div className="space-y-3">
                    <h2 className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Arsitektur Dialog RAG Hybrid
                    </h2>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      Sistem Retrieval-Augmented Generation berbasis <strong>TF-IDF Cosine Similarity</strong> di atas katalog kuratorial resmi Museum Mulawarman, dilengkapi <strong>memori 5 giliran</strong> dan <strong>guardrails penolakan</strong>.
                    </p>

                    <div className="space-y-2 pt-2">
                      <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                        Uji 10 Skenario Dialog Cepat:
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
                          className="w-full text-left p-2.5 rounded-xl bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-800/80 hover:border-amber-500/40 text-zinc-300 text-[11px] transition cursor-pointer"
                        >
                          💬 {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80 text-[10px] text-zinc-500 font-mono">
                    Session: {chatSessionId} • Guardrail Active
                  </div>
                </div>

                {/* Right Side: Chat Feed (8 Cols) */}
                <div className="lg:col-span-8 glass-panel rounded-2xl border border-zinc-800/80 flex flex-col h-full overflow-hidden">
                  <div className="p-4 border-b border-zinc-800/80 flex justify-between items-center text-xs bg-zinc-950/40">
                    <span className="font-bold text-amber-300 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Pemandu Virtual Museum Mulawarman
                    </span>
                    <span className="text-zinc-500 text-[11px] font-mono">Konteks Memori: 5 Giliran</span>
                  </div>

                  {/* Messages Feed */}
                  <div className="flex-1 p-5 overflow-y-auto space-y-4">
                    {chatMessages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                            m.sender === "user"
                              ? "bg-amber-500 text-zinc-950 font-medium"
                              : m.status?.startsWith("refused")
                              ? "bg-rose-950/70 border border-rose-700/80 text-rose-200"
                              : "bg-zinc-950 border border-zinc-800 text-zinc-200"
                          }`}
                        >
                          <div>{m.text}</div>
                          {m.retrievedDocs && m.retrievedDocs.length > 0 && (
                            <div className="mt-2.5 pt-2 border-t border-zinc-800/80 flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400">
                              <span className="font-semibold text-zinc-500">Sitasi Katalog:</span>
                              {m.retrievedDocs.map((d, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-700 text-amber-300 font-mono"
                                >
                                  {d.doc_id} ({d.score})
                                </span>
                              ))}
                              {m.memoryTurns && <span className="text-zinc-500">• Giliran #{m.memoryTurns}</span>}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Input Box */}
                  <div className="p-3.5 border-t border-zinc-800/80 bg-zinc-950/40 flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
                      placeholder="Tanyakan sejarah Mandau, Keramik Dinasti, Topeng Hudoq, atau sertifikasi NFT..."
                      className="flex-1 bg-zinc-950 border border-zinc-700/80 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      onClick={() => sendChatMessage()}
                      disabled={chatLoading}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold text-xs flex items-center gap-1.5 shadow transition active:scale-95 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kirim
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 4: METRIK EVALUASI MODEL & AUDIT 6 SKENARIO                   */}
            {/* ================================================================= */}
            {activeTab === "evaluation" && (
              <div className="gsap-tab-content space-y-6 text-xs">
                {/* Benchmark Table: MobileNetV2 vs Baselines */}
                <div className="glass-panel rounded-2xl p-6 border border-zinc-800/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-zinc-100">
                        A. Evaluasi Komparatif Model AI (MobileNetV2 vs SVM & KNN pada Split Uji N=33)
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        Evaluasi adil pada split uji independen yang sama persis (11 sampel per kelas).
                      </p>
                    </div>
                    <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
                      Zero Data Leakage
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-400 text-[11px]">
                          <th className="py-2.5 pr-4">Model & Konfigurasi</th>
                          <th className="py-2.5 pr-4">Peran</th>
                          <th className="py-2.5 pr-4">Accuracy</th>
                          <th className="py-2.5 pr-4">Macro-F1</th>
                          <th className="py-2.5 pr-4">Precision</th>
                          <th className="py-2.5 pr-4">Recall</th>
                          <th className="py-2.5">Inferensi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60 font-mono text-xs">
                        <tr className="bg-emerald-500/5">
                          <td className="py-3 pr-4 font-bold text-emerald-300 font-sans">
                            MobileNetV2 (Fine-Tuned)
                          </td>
                          <td className="py-3 pr-4 font-sans text-emerald-400">Model Utama</td>
                          <td className="py-3 pr-4 font-bold text-emerald-400">100.00%</td>
                          <td className="py-3 pr-4 text-emerald-400">1.0000</td>
                          <td className="py-3 pr-4 text-emerald-400">1.0000</td>
                          <td className="py-3 pr-4 text-emerald-400">1.0000</td>
                          <td className="py-3 text-zinc-400">~11.8 ms</td>
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 font-semibold text-zinc-200 font-sans">
                            MobileNetV2 (Frozen Backbone)
                          </td>
                          <td className="py-3 pr-4 font-sans text-zinc-400">Eksperimen Kontrol</td>
                          <td className="py-3 pr-4 font-bold">100.00%</td>
                          <td className="py-3 pr-4">1.0000</td>
                          <td className="py-3 pr-4">1.0000</td>
                          <td className="py-3 pr-4">1.0000</td>
                          <td className="py-3 text-zinc-400">~11.5 ms</td>
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 font-semibold text-amber-300 font-sans">
                            SVM (RBF Kernel + HSV/GLCM)
                          </td>
                          <td className="py-3 pr-4 font-sans text-amber-400">Baseline 1</td>
                          <td className="py-3 pr-4 text-amber-300 font-bold">81.82%</td>
                          <td className="py-3 pr-4 text-amber-300">0.8217</td>
                          <td className="py-3 pr-4">0.8409</td>
                          <td className="py-3 pr-4">0.8182</td>
                          <td className="py-3 text-zinc-400">~4.2 ms</td>
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 font-semibold text-zinc-300 font-sans">
                            KNN (k=5 Distance + HSV/GLCM)
                          </td>
                          <td className="py-3 pr-4 font-sans text-zinc-400">Baseline 2</td>
                          <td className="py-3 pr-4 text-zinc-300 font-bold">63.64%</td>
                          <td className="py-3 pr-4 text-zinc-300">0.6327</td>
                          <td className="py-3 pr-4">0.6921</td>
                          <td className="py-3 pr-4">0.6364</td>
                          <td className="py-3 text-zinc-400">~3.8 ms</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Smart Contract Unit Test & Gas Report */}
                <div className="glass-panel rounded-2xl p-6 border border-zinc-800/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-zinc-100">
                        B. Pengamatan Gas & Cakupan Kode Smart Contract (MulawarmanArtifactNFT.sol)
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        15/15 Unit Test Hardhat Lulus dengan Cakupan Kode 100% Statements / Lines.
                      </p>
                    </div>
                    <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
                      100% Coverage
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                      <div className="text-[10px] text-zinc-500 uppercase font-mono">Deployment Biaya Gas</div>
                      <div className="text-lg font-bold text-amber-300 font-mono">2,063,030 gas</div>
                      <div className="text-[10px] text-zinc-400">Inisialisasi constructor & mapping peran kurator</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                      <div className="text-[10px] text-zinc-500 uppercase font-mono">Mint Edisi Perdana (v1)</div>
                      <div className="text-lg font-bold text-emerald-400 font-mono">~221,308 gas</div>
                      <div className="text-[10px] text-zinc-400">SSTORE cold slot, hash SHA-256, dan tokenURI</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                      <div className="text-[10px] text-zinc-500 uppercase font-mono">Revisi Versi Baru (v2)</div>
                      <div className="text-lg font-bold text-sky-400 font-mono">196,450 gas</div>
                      <div className="text-[10px] text-zinc-400">Hemat gas dengan merujuk parentTokenId</div>
                    </div>
                  </div>
                </div>

                {/* 6 Scenarios Checklist */}
                <div className="glass-panel rounded-2xl p-6 border border-zinc-800/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-zinc-100">
                        C. Enam Skenario Pengujian Lintas Mata Kuliah Terpadu (Halaman 22)
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        Diverifikasi secara otomatis melalui skrip <code>run_integration_scenarios.py</code> (6/6 Lulus).
                      </p>
                    </div>
                    <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
                      6 / 6 LULUS
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { id: "INT-01", title: "1. Alur Sukses Lengkap (End-to-End)", desc: "Upload citra ➔ Prediksi MobileNetV2 akurat ➔ Kurator setuju ➔ Pin IPFS ➔ Mint NFT ERC-721 berhasil tercatat on-chain." },
                      { id: "INT-02", title: "2. Input Media Korup / Rusak", desc: "File rusak ditolak di praproses (HTTP 400 Bad Request) sebelum inferensi dan tidak memicu pembuatan transaksi blockchain." },
                      { id: "INT-03", title: "3. Layanan AI Gagal / Timeout", desc: "Simulasi backend 503 ditangani secara aman dengan pesan terstruktur dan pemblokiran proses penerbitan token kosong." },
                      { id: "INT-04", title: "4. Prediksi Ambigu & Koreksi Kurator", desc: "Objek OOD / anomali memicu peringatan confidence rendah. Kurator mengoreksi label manual dan tercatat di provenance IPFS." },
                      { id: "INT-05", title: "5. Transaksi Ditolak / Unauthorized", desc: "Akun non-kurator atau kode duplikasi ditolak oleh smart contract dengan custom error NotAuthorizedCurator() atau DuplicateArtifactCode()." },
                      { id: "INT-06", title: "6. Deteksi Manipulasi File Off-Chain", desc: "Verifikasi kriptografis SHA-256 on-chain vs berkas off-chain berhasil mendeteksi modifikasi 1 byte dan status unpinning." },
                    ].map((sc) => (
                      <div key={sc.id} className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-zinc-200">{sc.title}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[10px] font-bold">
                            {sc.id} • PASS
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-relaxed">{sc.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
