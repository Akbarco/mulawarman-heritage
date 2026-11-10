const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const [admin, curator, visitor] = await hre.ethers.getSigners();
  const network = await hre.ethers.provider.getNetwork();

  console.log("=================================================================");
  console.log("DEPLOYMENT MULAWARMAN ARTIFACT NFT (ERC-721) - TEMA P2");
  console.log("=================================================================");
  console.log(`Network Name : ${hre.network.name}`);
  console.log(`Chain ID     : ${network.chainId.toString()}`);
  console.log(`Admin Addr   : ${admin.address}`);
  console.log(`Curator Addr : ${curator ? curator.address : admin.address}`);

  const curatorAddr = curator ? curator.address : admin.address;
  const recipientAddr = visitor ? visitor.address : admin.address;

  const Factory = await hre.ethers.getContractFactory("MulawarmanArtifactNFT");
  const contract = await Factory.connect(admin).deploy(curatorAddr);
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  const deployTx = contract.deploymentTransaction();
  const deployReceipt = await deployTx.wait();

  console.log(`Contract Address : ${contractAddress}`);
  console.log(`Deploy Gas Used  : ${deployReceipt.gasUsed.toString()}`);

  // Jalankan transaksi utama untuk pencatatan gas dan receipt awal
  const signerCurator = curator || admin;

  const tx1 = await contract
    .connect(signerCurator)
    .mintArtifactEdition(
      signerCurator.address,
      "MND-001",
      "senjata_tradisional",
      "ipfs://QmP8nLAmrup1djFL71fbK8qfcMWgS2sEi23id46ipb6of6",
      "0x058fa3259a850e912e8a3daeb968181607b9b19e795e1089f6ed4f8b648cb6ff"
    );
  const rc1 = await tx1.wait();

  const tx2 = await contract
    .connect(signerCurator)
    .mintArtifactEdition(
      signerCurator.address,
      "KRM-001",
      "keramik_kuno",
      "ipfs://QmNoZap8s5dGcBjrim5QGPo1FSJ3dz96agcm2ncEvwv4bP",
      "0x40571674e525f4958667714ba5b35ea2d9b84e6b55bb26f884791fb28ae7d1a1"
    );
  const rc2 = await tx2.wait();

  const tx3 = await contract
    .connect(signerCurator)
    .mintArtifactEdition(
      signerCurator.address,
      "TPG-001",
      "topeng_tradisional",
      "ipfs://QmSmCrkRoawTHuasw7V1skDXprU9ooTtwWx2miwPwsSDuZ",
      "0xa71f828958cee4e5caaa32149c4bfde689a6f7465a0e31815b6d6f4876b399e1"
    );
  const rc3 = await tx3.wait();

  // Revisi Katalog Versi 2 untuk MND-001 (merujuk parentTokenId = 1)
  const txVer = await contract
    .connect(signerCurator)
    .publishNewCatalogVersion(
      1n,
      signerCurator.address,
      "ipfs://QmPNmVCufTX6Wtw24fRwyymXisAGcKzcVHzBm8ErEbfW8N",
      "0x058fa3259a850e912e8a3daeb968181607b9b19e795e1089f6ed4f8b648cb6ff"
    );
  const rcVer = await txVer.wait();

  // Transfer Token #1 ke akun Visitor/Kolektor
  const txTransfer = await contract
    .connect(signerCurator)
    .transferFrom(signerCurator.address, recipientAddr, 1n);
  const rcTransfer = await txTransfer.wait();

  const artifactInfo = await hre.artifacts.readArtifact("MulawarmanArtifactNFT");

  const deploymentReport = {
    project: "MulawarmanHeritage (Tema P2: Museum Digital Terpadu)",
    contractName: "MulawarmanArtifactNFT",
    standard: "ERC-721 (OpenZeppelin v5.0)",
    solidityVersion: "0.8.24",
    networkName: hre.network.name,
    chainId: Number(network.chainId),
    contractAddress: contractAddress,
    roles: {
      admin: admin.address,
      curator: curatorAddr,
      visitor_collector: recipientAddr,
    },
    deploymentReceipt: {
      transactionHash: deployReceipt.hash,
      blockNumber: deployReceipt.blockNumber,
      gasUsed: deployReceipt.gasUsed.toString(),
    },
    gasObservations: {
      mint_edition_1_MND001: {
        txHash: rc1.hash,
        blockNumber: rc1.blockNumber,
        gasUsed: rc1.gasUsed.toString(),
        note: "Mint edisi perdana (inisialisasi storage mapping kode artefak & pemilik)",
      },
      mint_edition_2_KRM001: {
        txHash: rc2.hash,
        blockNumber: rc2.blockNumber,
        gasUsed: rc2.gasUsed.toString(),
        note: "Mint edisi kedua (biaya warm storage counter _nextTokenId lebih rendah)",
      },
      mint_edition_3_TPG001: {
        txHash: rc3.hash,
        blockNumber: rc3.blockNumber,
        gasUsed: rc3.gasUsed.toString(),
        note: "Mint edisi ketiga",
      },
      publish_catalog_version_v2: {
        txHash: rcVer.hash,
        blockNumber: rcVer.blockNumber,
        gasUsed: rcVer.gasUsed.toString(),
        note: "Penerbitan versi katalog baru (v2) merujuk parentTokenId=1 tanpa menimpa versi 1",
      },
      transfer_edition_token_1: {
        txHash: rcTransfer.hash,
        blockNumber: rcTransfer.blockNumber,
        gasUsed: rcTransfer.gasUsed.toString(),
        note: "Transfer kepemilikan token ERC-721 standar tanpa menulis ulang string metadataURI",
      },
    },
    sepoliaTestnetStatus: {
      configured: Boolean(process.env.SEPOLIA_PRIVATE_KEY),
      targetChainId: 11155111,
      note: process.env.SEPOLIA_PRIVATE_KEY
        ? "Telah dideploy ke Sepolia Testnet."
        : "Pengembangan dan verifikasi otomatis dijalankan pada Hardhat Local Network (Chain ID 31337). Siap dideploy ke Sepolia (Chain ID 11155111) dengan mengisi SEPOLIA_PRIVATE_KEY pada .env dan menjalankan 'npm run deploy:sepolia'.",
    },
    deployedAt: new Date().toISOString(),
  };

  const testDeployDir = path.resolve(__dirname, "../../../05_Test_dan_Deployment");
  fs.mkdirSync(testDeployDir, { recursive: true });

  fs.writeFileSync(
    path.join(testDeployDir, "blockchain_deployment_and_gas.json"),
    JSON.stringify(deploymentReport, null, 2)
  );
  fs.writeFileSync(
    path.join(testDeployDir, "MulawarmanArtifactNFT.abi.json"),
    JSON.stringify(artifactInfo.abi, null, 2)
  );

  const frontendContractsDir = path.resolve(__dirname, "../../frontend/src/contracts");
  fs.mkdirSync(frontendContractsDir, { recursive: true });
  fs.writeFileSync(
    path.join(frontendContractsDir, "contractData.json"),
    JSON.stringify(
      {
        address: contractAddress,
        chainId: Number(network.chainId),
        networkName: hre.network.name,
        roles: deploymentReport.roles,
        gasObservations: deploymentReport.gasObservations,
        abi: artifactInfo.abi,
      },
      null,
      2
    )
  );

  console.log(`[SELESAI] Laporan gas & receipt disimpan di: 05_Test_dan_Deployment/blockchain_deployment_and_gas.json`);
  console.log(`[SELESAI] ABI & Konfigurasi Frontend disimpan di: 03_Source/frontend/src/contracts/contractData.json`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
