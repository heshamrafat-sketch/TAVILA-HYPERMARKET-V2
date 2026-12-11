#!/usr/bin/env python3
"""
رفع دفعة صور منتجات محايدة (PNG ١٢٥٤×١٢٥٤) على مخزن الموقع وتحديث الكتالوج.

الاستخدام:
    python3 scripts/ingest-product-images.py --zip batch2.zip --csv batch2.csv [--dry-run]

اللي بيعمله لكل صف:
  ١. يقرا الصورة من الـzip.
  ٢. يحوّلها ٨٠٠×٨٠٠ JPEG جودة ٨٢ على خلفية بيضا (نفس ١:١، من غير قص للمنتج).
  ٣. يرفعها على bucket «product-images» باسم الملف اللي في CSV.
  ٤. يكتب الاسم ده في catalog_products.image للصف بنفس الـid.

التقرير في الآخر: اترفع / اتحدّث / id مش موجود / اتخطى + عدد المنتجات الظاهرة قبل وبعد.
المفاتيح بتتقرا وقت التشغيل ومش بتتطبع ومش بتتكتب في أي ملف.
"""
import argparse, csv, io, json, os, urllib.parse, urllib.request, zipfile

PROJECT = 'lvljbyyrkhczevxkebsm'
MGMT_TOKEN_FILE = os.path.expanduser('~/.vault/supabase-management-token-tavila-2dd498/password')
BUCKET = 'product-images'
TARGET = 800
QUALITY = 82


def mgmt_token():
    with open(MGMT_TOKEN_FILE) as f:
        return f.read().strip()


def api(path, token, method='GET', body=None):
    req = urllib.request.Request(
        f'https://api.supabase.com{path}', method=method,
        headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'},
        data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode() or 'null')


def sql(token, query):
    return api(f'/v1/projects/{PROJECT}/database/query', token, 'POST', {'query': query})


def service_key(token):
    for row in api(f'/v1/projects/{PROJECT}/api-keys?reveal=true', token):
        if row.get('name') == 'service_role':
            return row['api_key']
    raise SystemExit('مفتاح service_role مش موجود')


def square_white(im):
    from PIL import Image
    im = im.convert('RGB')
    w, h = im.size
    scale = TARGET / max(w, h)
    if scale < 1:
        im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    canvas = Image.new('RGB', (TARGET, TARGET), (255, 255, 255))
    canvas.paste(im, ((TARGET - im.size[0]) // 2, (TARGET - im.size[1]) // 2))
    return canvas


def upload(key, name, blob):
    req = urllib.request.Request(
        f'https://{PROJECT}.supabase.co/storage/v1/object/{BUCKET}/{urllib.parse.quote(name)}',
        method='POST', data=blob,
        headers={'Authorization': f'Bearer {key}', 'x-upsert': 'true', 'Content-Type': 'image/jpeg'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.status


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--zip', required=True)
    ap.add_argument('--csv', required=True)
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    from PIL import Image

    rows = []
    with open(args.csv, encoding='utf-8-sig') as f:
        for row in csv.DictReader(f):
            pid = (row.get('id') or '').strip()
            img = (row.get('image_file') or '').strip()
            if pid and img:
                rows.append((pid, img))

    token = mgmt_token()
    known = {r['id']: r for r in sql(token, 'select id, section, price, image from catalog_products')}
    before = {}
    for r in known.values():
        if r['price'] and float(r['price']) > 0 and (r['image'] or '').strip():
            before[r['section']] = before.get(r['section'], 0) + 1

    uploaded, missing, skipped, failed = [], [], [], []
    prepared = {}
    with zipfile.ZipFile(args.zip) as z:
        names = {os.path.basename(n): n for n in z.namelist() if not n.endswith('/')}
        for pid, img in rows:
            if pid not in known:
                missing.append(pid)
                continue
            if img not in names:
                skipped.append((pid, img, 'الملف مش في الـzip'))
                continue
            try:
                im = Image.open(io.BytesIO(z.read(names[img])))
                out = io.BytesIO()
                square_white(im).save(out, 'JPEG', quality=QUALITY, optimize=True, progressive=True)
                blob = out.getvalue()
            except Exception as e:
                failed.append((pid, img, f'قراءة الصورة: {e}'))
                continue
            prepared[pid] = (img, blob)

    if not args.dry_run and prepared:
        key = service_key(token)
        for pid, (img, blob) in prepared.items():
            try:
                upload(key, img, blob)
                uploaded.append((pid, img, len(blob)))
            except Exception as e:
                failed.append((pid, img, f'الرفع: {e}'))

    updated = 0
    if not args.dry_run and uploaded:
        pairs = [(pid, img) for pid, img, _ in uploaded]
        values = ','.join("('%s','%s')" % (p.replace("'", "''"), i.replace("'", "''")) for p, i in pairs)
        res = sql(token, f"update catalog_products c set image = v.img, image_neutral = true from (values {values}) as v(id,img) where c.id = v.id returning c.id")
        updated = len(res or [])

    after = {}
    if not args.dry_run and updated:
        for r in sql(token, 'select section, count(*) n from catalog_products where price>0 and coalesce(image,\'\')<>\'\' group by section'):
            after[r['section']] = r['n']

    print(json.dumps({
        'rows_in_csv': len(rows),
        'uploaded': len(uploaded),
        'updated_rows': updated,
        'missing_ids': missing,
        'skipped': skipped,
        'failed': failed,
        'avg_kb': round(sum(u[2] for u in uploaded) / len(uploaded) / 1024) if uploaded else 0,
        'visible_before': before,
        'visible_after': after,
    }, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
