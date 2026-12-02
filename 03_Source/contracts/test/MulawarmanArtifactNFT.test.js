const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MulawarmanArtifactNFT (Tema P2: Museum Digital Terpadu)", function () {
  let nftContract;
  let admin, curator, visitor, collector, attacker;

  const SAMPLE_CODE = "MND-001";
  const SAMPLE_CATEGORY = "senjata_tradisional";
  const SAMPLE_URI_V1 = "ipfs://QmMandauV1MetadataCID1234567890";
  const SAMPLE_HASH_V1 = "0x9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08";
  const SAMPLE_URI_V2 = "ipfs://QmMandauV2RevisedCatalogCID098765";
  const SAMPLE_HASH_V2 = "0x11223344556677889900aabbccddeeff0011223344556677889900aabbccddee";

  beforeEach(async function () {
    [admin, curator, visitor, collector, attacker] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("MulawarmanArtifactNFT");
    nftContract = await Factory.connect(admin).deploy(curator.address);
    await nftContract.waitForDeployment();
  });

  it("Test 01: Harus menginisialisasi nama, simbol, admin, dan kurator awal dengan benar", async function () {
    expect(await nftContract.name()).to.equal("MulawarmanHeritage Digital Catalog");
    expect(await nftContract.symbol()).to.equal("MHDC");
    expect(await nftContract.admin()).to.equal(admin.address);
    expect(await nftContract.authorizedCurators(admin.address)).to.equal(true);
    expect(await nftContract.authorizedCurators(curator.address)).to.equal(true);
    expect(await nftContract.authorizedCurators(visitor.address)).to.equal(false);
    expect(await nftContract.totalSupply()).to.equal(0n);
  });

  it("Test 02: Admin dapat mengangkat dan mencabut peran kurator serta memancarkan event CuratorStatusUpdated", async function () {
    await expect(nftContract.connect(admin).setCurator(visitor.address, true))
      .to.emit(nftContract, "CuratorStatusUpdated")
      .withArgs(visitor.address, true, admin.address);
    expect(await nftContract.authorizedCurators(visitor.address)).to.equal(true);

    await expect(nftContract.connect(admin).setCurator(visitor.address, false))
      .to.emit(nftContract, "CuratorStatusUpdated")
      .withArgs(visitor.address, false, admin.address);
    expect(await nftContract.authorizedCurators(visitor.address)).to.equal(false);
  });

  it("Test 03: Harus menolak pengaturan kurator oleh akun non-admin, alamat nol, atau pencabutan diri sendiri oleh admin", async function () {
    await expect(
      nftContract.connect(attacker).setCurator(attacker.address, true)
    ).to.be.revertedWithCustomError(nftContract, "NotAdmin");

    await expect(
      nftContract.connect(admin).setCurator(ethers.ZeroAddress, true)
    ).to.be.revertedWithCustomError(nftContract, "InvalidRecipientAddress");

    await expect(
      nftContract.connect(admin).setCurator(admin.address, false)
    ).to.be.revertedWithCustomError(nftContract, "CannotRevokeAdmin");
  });

  it("Test 04: Penerbitan sah (mintArtifactEdition) oleh kurator resmi berhasil dan mencatat pemilik serta saldo", async function () {
    await expect(
      nftContract
        .connect(curator)
        .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1)
    )
      .to.emit(nftContract, "ArtifactEditionMinted")
      .withArgs(1n, SAMPLE_CODE, SAMPLE_CATEGORY, 1n, curator.address, collector.address, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    expect(await nftContract.totalSupply()).to.equal(1n);
    expect(await nftContract.ownerOf(1n)).to.equal(collector.address);
    expect(await nftContract.balanceOf(collector.address)).to.equal(1n);
  });

  it("Test 05: Harus menolak penerbitan (mint) oleh pengguna biasa tanpa peran kurator dan menjaga state tetap bersih", async function () {
    await expect(
      nftContract
        .connect(attacker)
        .mintArtifactEdition(attacker.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1)
    ).to.be.revertedWithCustomError(nftContract, "NotAuthorizedCurator");

    expect(await nftContract.totalSupply()).to.equal(0n);
    expect(await nftContract.balanceOf(attacker.address)).to.equal(0n);
  });

  it("Test 06: Harus menolak penerbitan ke alamat penerima nol (address(0))", async function () {
    await expect(
      nftContract
        .connect(curator)
        .mintArtifactEdition(ethers.ZeroAddress, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1)
    ).to.be.revertedWithCustomError(nftContract, "InvalidRecipientAddress");
  });

  it("Test 07: Harus menolak penerbitan apabila parameter input kosong/tidak valid", async function () {
    await expect(
      nftContract.connect(curator).mintArtifactEdition(collector.address, "", SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1)
    ).to.be.revertedWithCustomError(nftContract, "InvalidParameter");

    await expect(
      nftContract.connect(curator).mintArtifactEdition(collector.address, SAMPLE_CODE, "", SAMPLE_URI_V1, SAMPLE_HASH_V1)
    ).to.be.revertedWithCustomError(nftContract, "InvalidParameter");

    await expect(
      nftContract.connect(curator).mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, "", SAMPLE_HASH_V1)
    ).to.be.revertedWithCustomError(nftContract, "InvalidParameter");

    await expect(
      nftContract.connect(curator).mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, "")
    ).to.be.revertedWithCustomError(nftContract, "InvalidParameter");
  });

  it("Test 08: Aturan Tema P2 - Harus menolak penerbitan edisi perdana dengan kode artefak ganda (DuplicateArtifactCode)", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    await expect(
      nftContract
        .connect(admin)
        .mintArtifactEdition(visitor.address, SAMPLE_CODE, SAMPLE_CATEGORY, "ipfs://QmOtherURI", SAMPLE_HASH_V1)
    )
      .to.be.revertedWithCustomError(nftContract, "DuplicateArtifactCode")
      .withArgs(SAMPLE_CODE);

    expect(await nftContract.totalSupply()).to.equal(1n);
  });

  it("Test 09: Pembacaan metadata (tokenURI) dan struct getArtifactEdition harus sesuai spesifikasi dan menolak tokenId tidak valid", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    expect(await nftContract.tokenURI(1n)).to.equal(SAMPLE_URI_V1);

    const edition = await nftContract.getArtifactEdition(1n);
    expect(edition.tokenId).to.equal(1n);
    expect(edition.artifactCode).to.equal(SAMPLE_CODE);
    expect(edition.category).to.equal(SAMPLE_CATEGORY);
    expect(edition.version).to.equal(1n);
    expect(edition.parentTokenId).to.equal(0n);
    expect(edition.publisher).to.equal(curator.address);
    expect(edition.metadataURI).to.equal(SAMPLE_URI_V1);
    expect(edition.contentHash).to.equal(SAMPLE_HASH_V1);

    await expect(nftContract.getArtifactEdition(99n)).to.be.revertedWithCustomError(
      nftContract,
      "NonExistentToken"
    );
  });

  it("Test 10: Aturan Tema P2 - Perubahan katalog diterbitkan sebagai versi baru yang merujuk versi asal tanpa mengubah URI versi lama", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    await expect(
      nftContract
        .connect(curator)
        .publishNewCatalogVersion(1n, collector.address, SAMPLE_URI_V2, SAMPLE_HASH_V2)
    )
      .to.emit(nftContract, "CatalogVersionPublished")
      .withArgs(2n, 1n, SAMPLE_CODE, 2n, curator.address, SAMPLE_URI_V2, SAMPLE_HASH_V2);

    // Versi 1 tetap utuh dan URI-nya tidak berubah (dibekukan)
    const ed1 = await nftContract.getArtifactEdition(1n);
    expect(ed1.version).to.equal(1n);
    expect(ed1.metadataURI).to.equal(SAMPLE_URI_V1);
    expect(await nftContract.tokenURI(1n)).to.equal(SAMPLE_URI_V1);

    // Versi 2 merujuk parentTokenId = 1 dengan versi = 2
    const ed2 = await nftContract.getArtifactEdition(2n);
    expect(ed2.version).to.equal(2n);
    expect(ed2.parentTokenId).to.equal(1n);
    expect(ed2.artifactCode).to.equal(SAMPLE_CODE);
    expect(ed2.metadataURI).to.equal(SAMPLE_URI_V2);

    expect(await nftContract.initialTokenByArtifactCode(SAMPLE_CODE)).to.equal(1n);
    expect(await nftContract.latestTokenByArtifactCode(SAMPLE_CODE)).to.equal(2n);
  });

  it("Test 11: Harus menolak penerbitan versi katalog baru jika parentTokenId tidak ada, bukan kurator, atau parameter kosong", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    await expect(
      nftContract.connect(attacker).publishNewCatalogVersion(1n, collector.address, SAMPLE_URI_V2, SAMPLE_HASH_V2)
    ).to.be.revertedWithCustomError(nftContract, "NotAuthorizedCurator");

    await expect(
      nftContract.connect(curator).publishNewCatalogVersion(999n, collector.address, SAMPLE_URI_V2, SAMPLE_HASH_V2)
    ).to.be.revertedWithCustomError(nftContract, "NonExistentToken");

    await expect(
      nftContract.connect(curator).publishNewCatalogVersion(1n, ethers.ZeroAddress, SAMPLE_URI_V2, SAMPLE_HASH_V2)
    ).to.be.revertedWithCustomError(nftContract, "InvalidRecipientAddress");

    await expect(
      nftContract.connect(curator).publishNewCatalogVersion(1n, collector.address, "", SAMPLE_HASH_V2)
    ).to.be.revertedWithCustomError(nftContract, "InvalidParameter");

    await expect(
      nftContract.connect(curator).publishNewCatalogVersion(1n, collector.address, SAMPLE_URI_V2, "")
    ).to.be.revertedWithCustomError(nftContract, "InvalidParameter");

    // Setelah v2 (Token #2) terbit, percabangan ulang dari v1 (Token #1) harus ditolak dengan InvalidParentVersion
    await nftContract
      .connect(curator)
      .publishNewCatalogVersion(1n, collector.address, SAMPLE_URI_V2, SAMPLE_HASH_V2);

    await expect(
      nftContract.connect(curator).publishNewCatalogVersion(1n, collector.address, "ipfs://QmDuplicateV2", SAMPLE_HASH_V2)
    )
      .to.be.revertedWithCustomError(nftContract, "InvalidParentVersion")
      .withArgs(1n, 2n);
  });

  it("Test 12: Pemilik sah dapat melakukan transfer token dan mengubah ownerOf serta balanceOf dengan benar", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    await expect(
      nftContract.connect(collector).transferFrom(collector.address, visitor.address, 1n)
    )
      .to.emit(nftContract, "Transfer")
      .withArgs(collector.address, visitor.address, 1n);

    expect(await nftContract.ownerOf(1n)).to.equal(visitor.address);
    expect(await nftContract.balanceOf(collector.address)).to.equal(0n);
    expect(await nftContract.balanceOf(visitor.address)).to.equal(1n);
  });

  it("Test 13: Harus menolak transfer token oleh pihak yang tidak berhak (unauthorized transfer) dan menjaga kepemilikan", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    await expect(
      nftContract.connect(attacker).transferFrom(collector.address, attacker.address, 1n)
    ).to.be.reverted;

    expect(await nftContract.ownerOf(1n)).to.equal(collector.address);
  });

  it("Test 14: Harus menolak transfer token ke alamat nol (ZeroAddress)", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    await expect(
      nftContract.connect(collector).transferFrom(collector.address, ethers.ZeroAddress, 1n)
    ).to.be.reverted;

    expect(await nftContract.ownerOf(1n)).to.equal(collector.address);
  });

  it("Test 15: Operator yang telah diberi approval oleh pemilik dapat melakukan transfer sesuai standar ERC-721", async function () {
    await nftContract
      .connect(curator)
      .mintArtifactEdition(collector.address, SAMPLE_CODE, SAMPLE_CATEGORY, SAMPLE_URI_V1, SAMPLE_HASH_V1);

    await nftContract.connect(collector).approve(visitor.address, 1n);
    expect(await nftContract.getApproved(1n)).to.equal(visitor.address);

    await nftContract.connect(visitor).transferFrom(collector.address, visitor.address, 1n);
    expect(await nftContract.ownerOf(1n)).to.equal(visitor.address);
  });
});
