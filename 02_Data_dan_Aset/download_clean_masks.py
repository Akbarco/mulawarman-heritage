import os, io, json, hashlib, requests
from PIL import Image
from urllib.parse import quote

headers_wiki = {'User-Agent': 'MulawarmanAcademic/1.0 (academic@polnes.ac.id)'}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CURATED_DIR = os.path.join(BASE_DIR, "curated_museum")
MANIFEST_PATH = os.path.join(CURATED_DIR, "manifest_curated.json")

# Hapus folder ukiran_patung yang acak dari curated_museum saja (raw tetap aman)
old_patung_dir = os.path.join(CURATED_DIR, "ukiran_patung")
if os.path.exists(old_patung_dir):
    import shutil
    shutil.rmtree(old_patung_dir)
    print("Folder lama ukiran_patung di curated_museum berhasil dibersihkan.")

target_dir = os.path.join(CURATED_DIR, "topeng_tradisional")
os.makedirs(target_dir, exist_ok=True)

# Baca manifest yang ada
with open(MANIFEST_PATH, 'r', encoding='utf-8') as f:
    manifest = json.load(f)

# Buang entri ukiran_patung dari manifest
manifest['items'] = [x for x in manifest['items'] if x['category'] != 'ukiran_patung']
manifest['categories'] = ['senjata_tradisional', 'keramik_kuno', 'topeng_tradisional']

existing_hashes = {x['md5'] for x in manifest['items']}
existing_urls = {x['source_url'] for x in manifest['items']}

# Ambil foto Hudoq dan Topeng Kayu Tropenmuseum
queries = [
    "Hudoq mask",
    "Tropenmuseum masker houten",
    "Tropenmuseum topeng",
    "Dayak mask museum",
    "COLLECTIE TROPENMUSEUM Houten masker"
]

candidates = []
for q in queries:
    url = f'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': q,
        'gsrnamespace': 6,
        'gsrlimit': 30,
        'prop': 'imageinfo',
        'iiprop': 'url|mime|size',
        'format': 'json'
    }
    try:
        r = requests.get(url, params=params, headers=headers_wiki, timeout=8).json()
        for pid, p in r.get('query', {}).get('pages', {}).items():
            if 'imageinfo' in p and p['imageinfo']:
                info = p['imageinfo'][0]
                if info.get('mime') in ['image/jpeg', 'image/png']:
                    title = p.get('title', '').replace('File:', '')
                    candidates.append({
                        "title": title,
                        "url": info.get('url', ''),
                        "source": "Tropenmuseum & Museum GLAM"
                    })
    except Exception:
        pass

print(f"Total kandidat topeng tradisional terkumpul: {len(candidates)}")

saved = 0
for item in candidates:
    if saved >= 68: # Target seimbang dengan senjata (65) dan keramik (68)
        break
    u = item['url']
    if u in existing_urls:
        continue
    try:
        r = requests.get(u, headers=headers_wiki, timeout=7)
        if r.status_code != 200 or len(r.content) < 5120:
            continue
        h = hashlib.md5(r.content).hexdigest()
        if h in existing_hashes:
            continue
        with Image.open(io.BytesIO(r.content)) as img:
            img = img.convert('RGB')
            w, h_px = img.size
            if w < 120 or h_px < 120:
                continue
            saved += 1
            filename = f"topeng_tradisional_{saved:03d}.jpg"
            file_path = os.path.join(target_dir, filename)
            img.save(file_path, 'JPEG', quality=92)
            existing_hashes.add(h)
            existing_urls.add(u)
            manifest['items'].append({
                "id": f"topeng_tradisional_{saved:03d}",
                "category": "topeng_tradisional",
                "filename": filename,
                "rel_path": f"curated_museum/topeng_tradisional/{filename}",
                "title": item["title"],
                "source": item["source"],
                "width": w,
                "height": h_px,
                "md5": h,
                "source_url": u
            })
            print(f"Saved [{saved}/68]: {filename} -> {item['title'][:55]}")
    except Exception:
        pass

with open(MANIFEST_PATH, 'w', encoding='utf-8') as f:
    json.dump(manifest, f, indent=2)

print(f"\nFinal topeng_tradisional count: {saved}")
