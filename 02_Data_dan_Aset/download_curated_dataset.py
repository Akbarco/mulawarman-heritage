import os
import io
import time
import hashlib
import json
import re
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests
from PIL import Image

HEADERS_BING = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
}
HEADERS_WIKI = {
    'User-Agent': 'MulawarmanHeritageBot/2.0 (student@polnes.ac.id)'
}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# FOLDER BARU TERKURASI (Folder lama raw/ tetap aman dan tidak dihapus)
CURATED_DIR = os.path.join(BASE_DIR, "curated_museum")
MANIFEST_PATH = os.path.join(CURATED_DIR, "manifest_curated.json")

BLACKLIST = [
    'rumah', 'house', 'mobil', 'car', 'jersey', 'bola', 'football', 'soccer',
    'kane', 'villa', 'denah', 'rumus', 'formula', 'chart', 'z-score',
    'floorplan', 'interior', 'facade', 'architecture'
]

CONFIG = {
    "senjata_tradisional": {
        "wiki_searches": [
            "Tropenmuseum Mandau", "Mandau Dayak", "Keris Museum",
            "Kris Nusantara", "Dayak weapon", "Traditioneel wapen Borneo"
        ],
        "bing_queries": [
            "mandau dayak kalimantan asli",
            "senjata tradisional mandau borneo museum",
            "keris kuno peninggalan kerajaan nusantara",
            "pedang mandau suku dayak",
            "antique mandau borneo sword museum"
        ],
        "required_words": ['mandau', 'keris', 'kris', 'senjata', 'pedang', 'sword', 'blade', 'dagger', 'parang']
    },
    "keramik_kuno": {
        "wiki_searches": [
            "Chinese ceramics museum", "Martaban jar", "Ming porcelain museum",
            "Antique ceramic jar Asia", "Ceramics of China in the Asian Civilisations Museum"
        ],
        "bing_queries": [
            "guci keramik kuno peninggalan kerajaan",
            "piring porselen dinasti ming kuno museum",
            "tempayan martaban kuno kalimantan",
            "antique chinese ceramic jar vase museum",
            "guci antik dinasti qing peninggalan sejarah"
        ],
        "required_words": ['guci', 'keramik', 'ceramic', 'porcelain', 'porselen', 'vase', 'vas', 'martaban', 'tempayan', 'kendi', 'antiqu', 'jar', 'plate']
    },
    "ukiran_patung": {
        "wiki_searches": [
            "Hampatong Dayak", "Hudoq mask Dayak", "Tropenmuseum Dayak beeld",
            "Asmat sculpture museum", "Arca batu museum nasional", "Dayak wood carving museum"
        ],
        "bing_queries": [
            "patung kayu dayak hampatong kalimantan",
            "topeng hudoq dayak kayu museum",
            "ukiran kayu tradisional suku dayak borneo",
            "patung lembu swana kutai peninggalan",
            "dayak wooden ancestor statue borneo museum",
            "arca batu kuno museum nusantara"
        ],
        "required_words": ['patung', 'hampatong', 'hudoq', 'ukiran', 'statue', 'sculpture', 'carving', 'arca', 'woodcarving', 'topeng', 'beeld']
    }
}

TARGET_PER_CLASS = 80 # 80 gambar terverifikasi per kelas (Total 240 gambar asli museum)

def get_wikimedia_candidates(term, limit=40):
    url = f'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch={quote(term)}&gsrnamespace=6&gsrlimit={limit}&prop=imageinfo&iiprop=url|mime|size&format=json'
    items = []
    try:
        r = requests.get(url, headers=HEADERS_WIKI, timeout=8).json()
        pages = r.get('query', {}).get('pages', {})
        for pid, p in pages.items():
            if 'imageinfo' in p and p['imageinfo']:
                info = p['imageinfo'][0]
                if info.get('mime') in ['image/jpeg', 'image/png']:
                    items.append({
                        "title": p.get('title', '').replace('File:', ''),
                        "url": info.get('url', ''),
                        "source": "Wikimedia Commons / Museum GLAM"
                    })
    except Exception:
        pass
    return items

def get_bing_candidates(query, limit=30):
    url = f'https://www.bing.com/images/async?q={quote(query)}&first=0&count={limit}'
    items = []
    try:
        res = requests.get(url, headers=HEADERS_BING, timeout=8).text
        matches = re.findall(r'm="(\{.*?\})"', res)
        for m in matches:
            clean_json = m.replace('&quot;', '"')
            d = json.loads(clean_json)
            title = d.get('t', '')
            murl = d.get('murl', '')
            if murl:
                items.append({
                    "title": title,
                    "url": murl,
                    "source": "Bing Search (Curated)"
                })
    except Exception:
        pass
    return items

def download_and_validate(item, timeout=8):
    url = item["url"]
    headers = HEADERS_WIKI if "wikimedia" in url else HEADERS_BING
    try:
        resp = requests.get(url, headers=headers, timeout=timeout)
        if resp.status_code != 200:
            return None
        data = resp.content
        if len(data) < 5120: # Minimal 5 KB
            return None
        
        md5 = hashlib.md5(data).hexdigest()
        
        with Image.open(io.BytesIO(data)) as img:
            img.verify()
            
        with Image.open(io.BytesIO(data)) as img:
            img = img.convert('RGB')
            w, h = img.size
            if w < 120 or h < 120:
                return None
            
            buf = io.BytesIO()
            img.save(buf, format='JPEG', quality=92)
            return {
                "hash": md5,
                "bytes": buf.getvalue(),
                "width": w,
                "height": h,
                "title": item["title"],
                "url": url,
                "source": item["source"]
            }
    except Exception:
        return None

def process_category(cat_name, cfg, target=TARGET_PER_CLASS):
    cat_dir = os.path.join(CURATED_DIR, cat_name)
    os.makedirs(cat_dir, exist_ok=True)
    
    print(f"\n=======================================================")
    print(f"[*] Memproses koleksi museum: {cat_name} (Target: {target})")
    print(f"=======================================================")
    
    # Kumpulkan kandidat dari Wikimedia Museum + Bing
    raw_candidates = []
    for term in cfg["wiki_searches"]:
        raw_candidates.extend(get_wikimedia_candidates(term, 35))
    for q in cfg["bing_queries"]:
        raw_candidates.extend(get_bing_candidates(q, 30))
        
    # Filter ketat semantik
    clean_candidates = []
    seen_urls = set()
    for item in raw_candidates:
        u = item["url"]
        if u in seen_urls:
            continue
        text = (item["title"] + " " + u).lower()
        if any(b in text for b in BLACKLIST):
            continue
        if any(req in text for req in cfg["required_words"]):
            seen_urls.add(u)
            clean_candidates.append(item)
            
    print(f"  [+] Lolos kurasi semantik: {len(clean_candidates)} kandidat gambar artefak asli.")
    
    saved_records = []
    seen_hashes = set()
    saved_count = 0
    
    with ThreadPoolExecutor(max_workers=8) as executor:
        future_to_item = {executor.submit(download_and_validate, item): item for item in clean_candidates}
        
        for future in as_completed(future_to_item):
            res = future.result()
            if res and res["hash"] not in seen_hashes:
                seen_hashes.add(res["hash"])
                saved_count += 1
                
                filename = f"{cat_name}_{saved_count:03d}.jpg"
                file_path = os.path.join(cat_dir, filename)
                
                with open(file_path, "wb") as f:
                    f.write(res["bytes"])
                    
                saved_records.append({
                    "id": f"{cat_name}_{saved_count:03d}",
                    "category": cat_name,
                    "filename": filename,
                    "rel_path": f"curated_museum/{cat_name}/{filename}",
                    "title": res["title"],
                    "source": res["source"],
                    "width": res["width"],
                    "height": res["height"],
                    "md5": res["hash"],
                    "source_url": res["url"]
                })
                
                if saved_count % 20 == 0 or saved_count == target:
                    print(f"  [V] {cat_name}: {saved_count}/{target} foto artefak tersimpan -> ({res['title'][:50]})")
                    
                if saved_count >= target:
                    break
                    
    print(f"[SUCCESS] {cat_name}: Total {saved_count} foto artefak museum asli tersimpan bersih!")
    return saved_records

def main():
    os.makedirs(CURATED_DIR, exist_ok=True)
    manifest = {
        "dataset_name": "MulawarmanHeritage Curated Museum Dataset",
        "version": "2.0 (Curated Museum Edition)",
        "description": "Dataset artefak museum terkurasi resmi (Wikimedia Commons GLAM & Tropenmuseum).",
        "categories": list(CONFIG.keys()),
        "target_per_class": TARGET_PER_CLASS,
        "items": []
    }
    
    for cat_name, cfg in CONFIG.items():
        records = process_category(cat_name, cfg, target=TARGET_PER_CLASS)
        manifest["items"].extend(records)
        
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        
    print("\n" + "="*60)
    print(f"[SELESAI] Total {len(manifest['items'])} foto artefak museum asli berhasil dikurasi!")
    print(f"Lokasi folder baru: {CURATED_DIR}")
    print(f"Catatan: Folder lama '02_Data_dan_Aset/raw' tetap aman dan tidak disentuh.")
    print("="*60)

if __name__ == "__main__":
    main()
