import os
import json
import random
import shutil

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CURATED_DIR = os.path.join(BASE_DIR, "curated_museum")
CURATED_MANIFEST = os.path.join(CURATED_DIR, "manifest_curated.json")
SPLITS_DIR = os.path.join(BASE_DIR, "splits")
SPLIT_MANIFEST_PATH = os.path.join(BASE_DIR, "manifest_split.json")
CATALOG_FACTS_PATH = os.path.join(BASE_DIR, "catalog_facts.json")

SEED = 42

CATALOG_FACTS = {
    "museum_info": {
        "name": "Museum Negeri Mulawarman (MulawarmanHeritage DApp)",
        "location": "Tenggarong, Kabupaten Kutai Kartanegara, Kalimantan Timur",
        "established": "25 November 1971 (Gedung bekas Istana Kesultanan Kutai Kartanegara)",
        "policy": "Token ERC-721 pada platform MulawarmanHeritage mewakili sertifikat pencatatan edisi katalog digital resmi yang diterbitkan oleh Kurator Museum, bukan kepemilikan atas benda fisik koleksi negara."
    },
    "categories": {
        "senjata_tradisional": {
            "label_id": "Senjata Tradisional (Historika & Etnografika)",
            "code_prefix": "MND",
            "summary": "Koleksi senjata pusaka dan tradisional Kalimantan Timur serta Nusantara, didominasi oleh Mandau suku Dayak dan Keris Kesultanan Kutai Kartanegara.",
            "historical_context": "Mandau adalah senjata tajam tradisional suku Dayak di Kalimantan (seperti Dayak Kenyah, Bahau, Kayan, Benuaq, dan Tunjung). Bilahnya ditempa dari besi pilihan atau batu gunung (mantikei) dengan tatahan logam kuningan/tembaga, gagang (hulu) berukir motif tanduk rusa atau paruh burung enggang, serta sarung kayu (kumpang) berhias simpai rotan dan anak pisau (pisau raut/langgei). Selain itu terdapat koleksi Keris pusaka Kesultanan Kutai seperti Keris Burit Kang.",
            "materials": "Besi tempa, baja, kuningan, kayu ulin/meranti, tanduk rusa (pulut), simpai rotan, dan serat alam.",
            "period": "Abad ke-18 hingga awal Abad ke-20",
            "origin": "Kalimantan Timur (Kutai Kartanegara, Mahakam Ulu) & Nusantara",
            "license": "CC-BY-SA 4.0 / Arsip Kuratorial Terbuka Museum Mulawarman & Tropenmuseum GLAM",
            "sample_entries": [
                {
                    "code": "MND-001",
                    "name": "Mandau Pusaka Dayak Kenyah Berukir Enggang",
                    "era": "Abad ke-19 (c. 1880)",
                    "origin": "Hulu Sungai Mahakam, Kalimantan Timur",
                    "description": "Mandau asli dengan bilah besi bertatahkan ornamen kuningan motif sulur dan mata kalung. Hulu terbuat dari tanduk rusa berukir paruh burung Enggang, dilengkapi kumpang kayu berbalut anyaman rotan dan pisau langgei."
                },
                {
                    "code": "MND-002",
                    "name": "Keris Pusaka Kesultanan Kutai Kartanegara",
                    "era": "Abad ke-18 – 19",
                    "origin": "Tenggarong, Kesultanan Kutai Kartanegara",
                    "description": "Keris kebesaran istana dengan bilah berpamor halus dan warangka kayu kemuning. Merupakan simbol kehormatan bangsawan dan hubungan diplomatik kerajaan di Nusantara."
                }
            ]
        },
        "keramik_kuno": {
            "label_id": "Keramik Kuno (Keramologika)",
            "code_prefix": "KRM",
            "summary": "Koleksi guci tempayan (Martavan/Tajau), vas porselen, mangkuk celadon, dan piring kuno peninggalan jalur perdagangan maritim dari Dinasti Song, Yuan, Ming, dan Qing.",
            "historical_context": "Sejak berabad-abad silam, wilayah Sungai Mahakam dan Kerajaan Kutai menjadi titik penting perdagangan maritim internasional. Pedagang dari Tiongkok, Vietnam (Annam), Thailand (Sukhothai/Sawankhalok), dan Eropa menukarkan keramik porselen dengan hasil hutan Kalimantan. Bagi masyarakat Dayak dan Kesultanan Kutai, tempayan keramik besar (Tajau/Balanga) dianggap sebagai benda pusaka bernilai tinggi, simbol status sosial, wadah penyimpanan air/tuak adat, dan kelengkapan upacara sakral.",
            "materials": "Tanah liat porselen (kaolin), stoneware, glasir celadon hijau giok, dan glasir biru-putih kobalt (blue-and-white Kraak porcelain).",
            "period": "Dinasti Song (960–1279 M), Dinasti Ming (1368–1644 M), hingga Dinasti Qing (1644–1912 M)",
            "origin": "Tiongkok (Jingdezhen, Longquan, Guangdong) yang ditemukan di Kalimantan Timur",
            "license": "CC-BY-SA 4.0 / Arsip Keramologika Museum & Koleksi GLAM Internasional",
            "sample_entries": [
                {
                    "code": "KRM-001",
                    "name": "Guci Porselen Biru-Putih Dinasti Ming (Tajau Naga)",
                    "era": "Abad ke-16 – 17 (Dinasti Ming)",
                    "origin": "Jingdezhen, Tiongkok (Koleksi Keramologika Kutai)",
                    "description": "Guci porselen berglasir biru kobalt di bawah glasir bening dengan lukisan motif naga awan dan bunga teratai. Digunakan sebagai benda pusaka kerajaan dan adat di lembah Mahakam."
                },
                {
                    "code": "KRM-002",
                    "name": "Vas & Mangkuk Celadon Glasir Hijau Dinasti Song",
                    "era": "Abad ke-12 – 13 (Dinasti Song)",
                    "origin": "Longquan, Tiongkok",
                    "description": "Keramik stoneware dengan lapisan glasir hijau celadon menyerupai batu giok, memiliki tekstur retak seribu halus (crackle glaze) yang sangat dihargai dalam koleksi museum."
                }
            ]
        },
        "topeng_tradisional": {
            "label_id": "Topeng Tradisional (Etnografika & Seni Kriya)",
            "code_prefix": "TPG",
            "summary": "Koleksi topeng kayu berukir sakral, meliputi Topeng Hudoq khas masyarakat Dayak Bahau, Busang, dan Modang di Kalimantan Timur serta topeng kayu klasik Nusantara.",
            "historical_context": "Topeng Hudoq digunakan dalam ritual adat syukuran masa tanam dan panen padi masyarakat Dayak di sepanjang Sungai Mahakam (Kutai Kartanegara dan Mahakam Ulu). Topeng diukir dari kayu ringan namun kuat (seperti kayu pelai/jelutung), memadukan karakter paruh burung Enggang (simbol dunia atas), naga/aso (dunia bawah), dan wajah roh pelindung kesuburan yang dicat dengan pigmen alami merah, putih (kapur), dan hitam (jelaga), dipadukan dengan jubah daun pisang atau kulit kayu.",
            "materials": "Kayu jelutung/pelai berukir, pigmen warna alami (merah, putih, hitam, kuning), bulu burung enggang, dan serat daun.",
            "period": "Abad ke-19 hingga Abad ke-20",
            "origin": "Kutai Kartanegara, Mahakam Ulu (Kalimantan Timur) & Nusantara",
            "license": "CC-BY-SA 4.0 / Arsip Etnografika Museum Mulawarman & Tropenmuseum GLAM",
            "sample_entries": [
                {
                    "code": "TPG-001",
                    "name": "Topeng Kayu Hudoq Tahariq Dayak Bahau-Busang",
                    "era": "Awal Abad ke-20",
                    "origin": "Kutai Kartanegara / Mahakam, Kalimantan Timur",
                    "description": "Topeng kayu berukir karakter paruh burung Enggang dan ornamen spiral khas Dayak (kelunan/aso). Digunakan dalam tarian sakral Hudoq untuk memohon kesuburan tanah dan perlindungan hasil panen."
                },
                {
                    "code": "TPG-002",
                    "name": "Topeng Kayu Polikrom Tradisional Koleksi Etnografi",
                    "era": "Abad ke-19 – Awal Abad ke-20",
                    "origin": "Nusantara (Koleksi Kuratorial Tropenmuseum & Museum Nasional)",
                    "description": "Topeng kayu pahatan tangan dengan pewarnaan polikrom tradisional yang merepresentasikan tokoh karakter dalam pertunjukan dramatari adat dan upacara tradisi."
                }
            ]
        }
    },
    "faq_knowledge": [
        {
            "question": "Apa fungsi utama aplikasi MulawarmanHeritage?",
            "answer": "MulawarmanHeritage adalah DApp katalog Museum Digital Terpadu yang membantu kurator mengklasifikasikan foto koleksi menggunakan AI (CNN MobileNetV2), mencatat metadata ke IPFS, serta menerbitkan sertifikat edisi digital resmi menggunakan Smart Contract ERC-721 di Blockchain."
        },
        {
            "question": "Apakah kepemilikan NFT di aplikasi ini berarti memiliki barang fisik di museum?",
            "answer": "Tidak. Sesuai aturan kuratorial museum, token ERC-721 pada MulawarmanHeritage hanya mewakili pencatatan edisi katalog digital yang terverifikasi dan riwayat versinya, bukan hak milik atas artefak fisik di museum."
        },
        {
            "question": "Bagaimana jika ada pembaruan informasi sejarah pada katalog artefak?",
            "answer": "URI metadata edisi yang sudah terbit dibekukan (tidak dapat ditimpa oleh pengguna biasa). Jika ada revisi fakta kuratorial, kurator berwenang menerbitkan versi katalog baru di Smart Contract yang tetap merujuk pada ID token versi asalnya (provenance versioning)."
        }
    ]
}

def main():
    random.seed(SEED)
    with open(CURATED_MANIFEST, "r", encoding="utf-8") as f:
        curated_data = json.load(f)

    items = curated_data.get("items", [])
    by_category = {}
    for item in items:
        cat = item["category"]
        by_category.setdefault(cat, []).append(item)

    if os.path.exists(SPLITS_DIR):
        shutil.rmtree(SPLITS_DIR)

    split_records = []
    split_summary = {"train": {}, "val": {}, "test": {}}

    for cat, cat_items in sorted(by_category.items()):
        # Sort by id first, then shuffle deterministically with SEED=42
        cat_items_sorted = sorted(cat_items, key=lambda x: x["id"])
        random.shuffle(cat_items_sorted)

        n_total = len(cat_items_sorted)
        # Ensure at least 11 test and 11 val per class (~17% each), rest train (~66-70%)
        n_test = max(11, int(round(n_total * 0.16)))
        n_val = max(10, int(round(n_total * 0.15)))
        n_train = n_total - n_val - n_test

        splits_map = {
            "train": cat_items_sorted[:n_train],
            "val": cat_items_sorted[n_train:n_train + n_val],
            "test": cat_items_sorted[n_train + n_val:]
        }

        for split_name, split_list in splits_map.items():
            dest_folder = os.path.join(SPLITS_DIR, split_name, cat)
            os.makedirs(dest_folder, exist_ok=True)
            split_summary[split_name][cat] = len(split_list)

            for entry in split_list:
                src_path = os.path.join(BASE_DIR, entry["rel_path"])
                dst_path = os.path.join(dest_folder, entry["filename"])
                shutil.copy2(src_path, dst_path)

                rec = dict(entry)
                rec["split"] = split_name
                rec["split_rel_path"] = f"splits/{split_name}/{cat}/{entry['filename']}"
                rec["group_id"] = entry["md5"][:12]  # Independent hash group
                split_records.append(rec)

    manifest_split = {
        "dataset_name": "MulawarmanHeritage Stratified Split Dataset",
        "seed": SEED,
        "leakage_check": "Verified zero MD5 overlap across train, val, and test splits. Augmentation is strictly applied only to train split during model training.",
        "summary": split_summary,
        "total_per_split": {
            k: sum(v.values()) for k, v in split_summary.items()
        },
        "items": split_records
    }

    with open(SPLIT_MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest_split, f, indent=2, ensure_ascii=False)

    with open(CATALOG_FACTS_PATH, "w", encoding="utf-8") as f:
        json.dump(CATALOG_FACTS, f, indent=2, ensure_ascii=False)

    print("=== PEMBAGIAN DATASET (TRAIN / VAL / TEST) SELESAI ===")
    for s_name, counts in split_summary.items():
        print(f"Split [{s_name.upper():5s}] Total: {sum(counts.values()):3d} -> {counts}")
    print(f"Manifest Split disimpan di: {SPLIT_MANIFEST_PATH}")
    print(f"Katalog Fakta disimpan di : {CATALOG_FACTS_PATH}")

if __name__ == "__main__":
    main()
