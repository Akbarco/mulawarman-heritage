// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

/**
 * @title MulawarmanArtifactNFT
 * @notice Kontrak ERC-721 untuk Tema P2: Museum Digital Terpadu (MulawarmanHeritage).
 * @dev Menegakkan:
 *  1. Tiga peran logis: Admin Museum, Kurator Penerbit Berwenang (authorizedCurators), dan Pemilik/Pengunjung.
 *  2. Pencegahan penerbitan kode artefak awal ganda (duplicate artifactCode check).
 *  3. Pembekuan URI metadata (URI yang telah terbit tidak dapat diganti diam-diam).
 *  4. Pembaruan katalog diterbitkan sebagai versi baru yang merujuk token versi asal (parentTokenId).
 */
contract MulawarmanArtifactNFT is ERC721 {
    error NotAdmin();
    error NotAuthorizedCurator();
    error CannotRevokeAdmin();
    error InvalidRecipientAddress();
    error InvalidParameter(string field);
    error DuplicateArtifactCode(string artifactCode);
    error NonExistentToken(uint256 tokenId);
    error InvalidParentVersion(uint256 parentTokenId, uint256 latestTokenId);

    struct ArtifactEdition {
        uint256 tokenId;
        string artifactCode;
        string category;
        uint256 version;
        uint256 parentTokenId;
        address publisher;
        string metadataURI;
        string contentHash;
        uint256 publishedAt;
    }

    address public admin;
    uint256 private _nextTokenId;

    mapping(address => bool) public authorizedCurators;
    mapping(uint256 => ArtifactEdition) private _editions;
    mapping(string => uint256) public initialTokenByArtifactCode;
    mapping(string => uint256) public latestTokenByArtifactCode;

    event CuratorStatusUpdated(address indexed curator, bool indexed isAuthorized, address indexed updatedBy);
    event ArtifactEditionMinted(
        uint256 indexed tokenId,
        string artifactCode,
        string category,
        uint256 version,
        address indexed publisher,
        address indexed recipient,
        string metadataURI,
        string contentHash
    );
    event CatalogVersionPublished(
        uint256 indexed newTokenId,
        uint256 indexed parentTokenId,
        string artifactCode,
        uint256 newVersion,
        address indexed publisher,
        string newMetadataURI,
        string newContentHash
    );

    modifier onlyAdmin() {
        if (msg.sender != admin) {
            revert NotAdmin();
        }
        _;
    }

    modifier onlyCurator() {
        if (!authorizedCurators[msg.sender] && msg.sender != admin) {
            revert NotAuthorizedCurator();
        }
        _;
    }

    constructor(address initialCurator) ERC721("MulawarmanHeritage Digital Catalog", "MHDC") {
        admin = msg.sender;
        authorizedCurators[msg.sender] = true;
        emit CuratorStatusUpdated(msg.sender, true, msg.sender);

        if (initialCurator != address(0) && initialCurator != msg.sender) {
            authorizedCurators[initialCurator] = true;
            emit CuratorStatusUpdated(initialCurator, true, msg.sender);
        }
    }

    /**
     * @notice Menetapkan atau mencabut hak kurator penerbit resmi museum.
     */
    function setCurator(address curator, bool status) external onlyAdmin {
        if (curator == address(0)) {
            revert InvalidRecipientAddress();
        }
        if (curator == admin && !status) {
            revert CannotRevokeAdmin();
        }
        authorizedCurators[curator] = status;
        emit CuratorStatusUpdated(curator, status, msg.sender);
    }

    /**
     * @notice Menerbitkan edisi perdana (v1) artefak museum yang telah ditinjau Kurator.
     */
    function mintArtifactEdition(
        address recipient,
        string calldata artifactCode,
        string calldata category,
        string calldata metadataURI,
        string calldata contentHash
    ) external onlyCurator returns (uint256) {
        if (recipient == address(0)) {
            revert InvalidRecipientAddress();
        }
        if (bytes(artifactCode).length == 0) {
            revert InvalidParameter("artifactCode");
        }
        if (bytes(category).length == 0) {
            revert InvalidParameter("category");
        }
        if (bytes(metadataURI).length == 0) {
            revert InvalidParameter("metadataURI");
        }
        if (bytes(contentHash).length == 0) {
            revert InvalidParameter("contentHash");
        }
        if (initialTokenByArtifactCode[artifactCode] != 0) {
            revert DuplicateArtifactCode(artifactCode);
        }

        _nextTokenId += 1;
        uint256 newTokenId = _nextTokenId;

        _editions[newTokenId] = ArtifactEdition({
            tokenId: newTokenId,
            artifactCode: artifactCode,
            category: category,
            version: 1,
            parentTokenId: 0,
            publisher: msg.sender,
            metadataURI: metadataURI,
            contentHash: contentHash,
            publishedAt: block.timestamp
        });

        initialTokenByArtifactCode[artifactCode] = newTokenId;
        latestTokenByArtifactCode[artifactCode] = newTokenId;

        _safeMint(recipient, newTokenId);

        emit ArtifactEditionMinted(
            newTokenId,
            artifactCode,
            category,
            1,
            msg.sender,
            recipient,
            metadataURI,
            contentHash
        );

        return newTokenId;
    }

    /**
     * @notice Menerbitkan versi katalog baru yang merujuk pada token edisi sebelumnya
     *         tanpa menimpa URI atau catatan versi asal.
     */
    function publishNewCatalogVersion(
        uint256 parentTokenId,
        address recipient,
        string calldata newMetadataURI,
        string calldata newContentHash
    ) external onlyCurator returns (uint256) {
        if (parentTokenId == 0 || parentTokenId > _nextTokenId) {
            revert NonExistentToken(parentTokenId);
        }
        if (recipient == address(0)) {
            revert InvalidRecipientAddress();
        }
        if (bytes(newMetadataURI).length == 0) {
            revert InvalidParameter("newMetadataURI");
        }
        if (bytes(newContentHash).length == 0) {
            revert InvalidParameter("newContentHash");
        }

        ArtifactEdition storage parentEdition = _editions[parentTokenId];
        uint256 currentLatest = latestTokenByArtifactCode[parentEdition.artifactCode];
        if (currentLatest != parentTokenId) {
            revert InvalidParentVersion(parentTokenId, currentLatest);
        }
        uint256 nextVersion = parentEdition.version + 1;

        _nextTokenId += 1;
        uint256 newTokenId = _nextTokenId;

        _editions[newTokenId] = ArtifactEdition({
            tokenId: newTokenId,
            artifactCode: parentEdition.artifactCode,
            category: parentEdition.category,
            version: nextVersion,
            parentTokenId: parentTokenId,
            publisher: msg.sender,
            metadataURI: newMetadataURI,
            contentHash: newContentHash,
            publishedAt: block.timestamp
        });

        latestTokenByArtifactCode[parentEdition.artifactCode] = newTokenId;

        _safeMint(recipient, newTokenId);

        emit CatalogVersionPublished(
            newTokenId,
            parentTokenId,
            parentEdition.artifactCode,
            nextVersion,
            msg.sender,
            newMetadataURI,
            newContentHash
        );

        return newTokenId;
    }

    /**
     * @notice Mengembalikan URI metadata IPFS yang telah dibekukan saat penerbitan.
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return _editions[tokenId].metadataURI;
    }

    /**
     * @notice Mengambil informasi lengkap edisi artefak berdasarkan tokenId.
     */
    function getArtifactEdition(uint256 tokenId) external view returns (ArtifactEdition memory) {
        if (tokenId == 0 || tokenId > _nextTokenId) {
            revert NonExistentToken(tokenId);
        }
        return _editions[tokenId];
    }

    /**
     * @notice Mengembalikan jumlah total edisi token yang telah diterbitkan.
     */
    function totalSupply() external view returns (uint256) {
        return _nextTokenId;
    }
}
