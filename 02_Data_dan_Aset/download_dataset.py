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

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_DIR = os.path.join(BASE_DIR, "raw")
MANIFEST_PATH = os.path.join(BASE_DIR, "manifest_dataset.json")

CATEGORIES = {
    "senjata_tradisional": [
        "mandau dayak kalimantan",
        "senjata tradisional mandau",
        "keris kutai kalimantan",
        "antique mandau borneo",
        "dayak sword mandau",
        "senjata tradisional kalimantan timur",
        "traditional borneo weapon museum",
        "pedang mandau suku dayak"
    ],
    "keramik_kuno": [
        "guci keramik kuno",
        "antique chinese ceramic jar",
        "piring porselen dinasti ming",
        "keramik peninggalan kerajaan kutai",
        "ancient ceramic vase museum",
        "guci antik dinasti qing",
        "ancient asian ceramic collection museum",
        "keramik kuno koleksi museum"
    ],
    "ukiran_patung": [
        "topeng hudoq dayak",
        "patung hampatong dayak",
        "ukiran kayu suku dayak",
        "patung lembu swana kutai",
        "dayak wooden statue borneo",
        "patung kayu kalimantan timur",
        "arca batu kuno museum nusantara",
        "ancient wood sculpture indonesia museum",
        "topeng kayu tradisional dayak"
    ]
}

TARGET_PER_CLASS = 300

def get_image_urls(query, max_urls=80):
    urls = set()
    for first in range(0, 350, 35):
        url = f"https://www.bing.com/images/async?q={quote(query)}&first={first}&count=35"
        try:
            resp = requests.get(url, headers=HEADERS, timeout=6)
            if resp.status_code == 200:
                matches = re.findall(r'murl&quot;:&quot;(http[^&]+)&quot;', resp.text)
                for m in matches:
                    urls.add(m)
                if len(matches) == 0:
                    break
        except Exception:
            pass
        if len(urls) >= max_urls:
            break
        time.sleep(0.15)
    return list(urls)

def download_and_validate_image(url, timeout=7):
    try:
        resp = requests.get(url, headers=HEADERS, timeout=timeout)
        if resp.status_code != 200:
            return None
        data = resp.content
        if len(data) < 4096: # Minimal 4 KB
            return None
        
        md5_hash = hashlib.md5(data).hexdigest()
        
        with Image.open(io.BytesIO(data)) as img:
            img.verify()
        
        with Image.open(io.BytesIO(data)) as img:
            img = img.convert('RGB')
            w, h = img.size
            if w < 100 or h < 100:
                return None
            
            buf = io.BytesIO()
            img.save(buf, format='JPEG', quality=90)
            return {
                "hash": md5_hash,
                "bytes": buf.getvalue(),
                "width": w,
                "height": h,
                "url": url
            }
    except Exception:
        return None

def process_category(cat_name, queries, target=TARGET_PER_CLASS):
    cat_dir = os.path.join(RAW_DIR, cat_name)
    os.makedirs(cat_dir, exist_ok=True)
    
    print(f"\n==================================================")
    print(f"[*] Memproses kategori: {cat_name} (Target: {target})")
    print(f"==================================================")
    
    # 1. Kumpulkan daftar URL kandidat
    all_candidate_urls = []
    seen_urls = set()
    for q in queries:
        urls = get_image_urls(q, max_urls=75)
        for u in urls:
            if u not in seen_urls:
                seen_urls.add(u)
                all_candidate_urls.append(u)
        print(f"  - Query: '{q}' -> total kandidat unik terkumpul: {len(all_candidate_urls)}")
        if len(all_candidate_urls) >= target * 1.5:
            break
    
    print(f"[*] Mulai mengunduh dan memvalidasi {len(all_candidate_urls)} kandidat gambar...")
    
    valid_records = []
    seen_hashes = set()
    saved_count = 0
    
    with ThreadPoolExecutor(max_workers=10) as executor:
        future_to_url = {executor.submit(download_and_validate_image, u): u for u in all_candidate_urls}
        
        for future in as_completed(future_to_url):
            res = future.result()
            if res and res["hash"] not in seen_hashes:
                seen_hashes.add(res["hash"])
                saved_count += 1
                
                filename = f"{cat_name}_{saved_count:03d}.jpg"
                file_path = os.path.join(cat_dir, filename)
                
                with open(file_path, "wb") as f:
                    f.write(res["bytes"])
                
                valid_records.append({
                    "id": f"{cat_name}_{saved_count:03d}",
                    "category": cat_name,
                    "filename": filename,
                    "rel_path": f"raw/{cat_name}/{filename}",
                    "width": res["width"],
                    "height": res["height"],
                    "md5": res["hash"],
                    "source_url": res["url"]
                })
                
                if saved_count % 50 == 0 or saved_count == target:
                    print(f"  [+] {cat_name}: {saved_count}/{target} gambar valid berhasil disimpan.")
                
                if saved_count >= target:
                    break
                    
    print(f"[V] Selesai kategori '{cat_name}': Berhasil menyimpan {saved_count} gambar valid!")
    return valid_records

def main():
    start_time = time.time()
    manifest_data = {
        "dataset_name": "MulawarmanHeritage Dataset",
        "description": "Dataset koleksi museum digital untuk DApp Terpadu AI & Blockchain",
        "categories": list(CATEGORIES.keys()),
        "target_per_class": TARGET_PER_CLASS,
        "items": []
    }
    
    for cat_name, queries in CATEGORIES.items():
        records = process_category(cat_name, queries, target=TARGET_PER_CLASS)
        manifest_data["items"].extend(records)
    
    # Simpan manifest
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest_data, f, indent=2)
    
    elapsed = time.time() - start_time
    total_downloaded = len(manifest_data["items"])
    
    print("\n" + "="*50)
    print(f"SEMUA PROSES SELESAI DALAM {elapsed:.1f} DETIK!")
    print(f"Total gambar valid tersimpan: {total_downloaded} gambar.")
    print(f"Manifest tersimpan di: {MANIFEST_PATH}")
    print("="*50)

if __name__ == "__main__":
    main()
