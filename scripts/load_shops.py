#!/usr/bin/env python3
"""تحميل دفعات محلات جديدة على merchant_stores بنفس شكل ملف الـ٥١ محل.

الشكل المتوقع (CSV أو JSON بنفس الأعمدة):
  name, category, area, address, phone, official_site, image_url, image_source,
  logo_file, image_note, maps_url, verified_from

القواعد:
- المفتاح هو external_ref (اسم المحل بعد التنضيف) — محل موجود بيتحدّث بس في
  الحقول الفاضية عنده، ومفيش كتابة فوق قيمة موجودة أبدًا.
- اللوجو مبيتمسحش لو الدفعة الجديدة من غير لوجو.
- مفيش صف بيتشال، ومفيش محل بيتحذف.
- أي صورة محلية (logo_file) بتترفع على التخزين العام وبعدين يتحفظ رابطها.

الاستخدام:
  python3 scripts/load_shops.py --file batch.csv [--logos-dir /downloads] [--dry-run]
"""

import argparse
import csv
import json
import mimetypes
import os
import re
import sys
import unicodedata
import urllib.error
import urllib.request

REF = "lvljbyyrkhczevxkebsm"
BASE = f"https://{REF}.supabase.co"
TOKEN_PATH = os.path.expanduser("~/.vault/supabase-management-token-tavila-2dd498/password")

AREA = {
    "sharq": "الشرق",
    "arab": "العرب",
    "portfouad": "بورفؤاد",
    "manakh": "المناخ",
    "zohour": "الزهور",
    "dawahi": "الضواحي",
    "gharb": "الغرب",
    "ganoub": "الجنوب",
    "": "غير محدد",
}

FIELDS = ["name", "category", "area", "address", "phone", "official_site",
          "image_url", "image_source", "logo_file", "image_note", "maps_url",
          "verified_from"]


def token():
    with open(TOKEN_PATH, encoding="utf-8") as handle:
        return handle.read().strip()


def sql(query):
    req = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{REF}/database/query",
        data=json.dumps({"query": query}).encode("utf-8"),
        method="POST",
        headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            body = resp.read().decode("utf-8")
            return json.loads(body) if body.strip() else []
    except urllib.error.HTTPError as err:
        raise SystemExit("SQL error %s: %s" % (err.code, err.read().decode("utf-8")[:400]))


def service_key():
    req = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{REF}/api-keys?reveal=true",
        headers={"Authorization": "Bearer " + token()},
    )
    keys = json.loads(urllib.request.urlopen(req, timeout=60).read().decode("utf-8"))
    return [k for k in keys if k["name"] == "service_role"][0]["api_key"]


def slug(name):
    text = unicodedata.normalize("NFKC", name or "").strip().lower()
    text = re.sub(r"\s+", " ", text)
    return text


def q(value):
    if value is None or str(value).strip() == "":
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def load_rows(path):
    if path.lower().endswith(".json"):
        with open(path, encoding="utf-8") as handle:
            data = json.load(handle)
        if isinstance(data, dict):
            data = data.get("shops") or data.get("rows") or []
        return [{k: (row.get(k) or "") for k in FIELDS} for row in data]
    with open(path, encoding="utf-8-sig") as handle:
        return [{k: (row.get(k) or "") for k in FIELDS} for row in csv.DictReader(handle)]


def upload_bytes(store_key, payload, ext, key):
    dest = f"shops/{store_key}-logo.{ext}"
    mime = mimetypes.guess_type("x." + ext)[0] or "image/jpeg"
    req = urllib.request.Request(
        f"{BASE}/storage/v1/object/product-images/{dest}",
        data=payload,
        method="POST",
        headers={"apikey": key, "Authorization": "Bearer " + key,
                 "Content-Type": mime, "x-upsert": "true"},
    )
    urllib.request.urlopen(req, timeout=180).read()
    return f"{BASE}/storage/v1/object/public/product-images/{dest}"


def download_image(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 TAVILA"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        ctype = (resp.headers.get("Content-Type") or "").split(";")[0].strip().lower()
        payload = resp.read()
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}.get(ctype, "")
    if not ext:
        guess = url.rsplit(".", 1)[-1].lower()
        ext = guess if guess in ("jpg", "jpeg", "png", "webp") else "jpg"
    return payload, ext


def upload_logo(store_key, local_path, key):
    ext = local_path.rsplit(".", 1)[-1].lower()
    dest = f"shops/{store_key}-logo.{ext}"
    mime = mimetypes.guess_type(local_path)[0] or "image/png"
    with open(local_path, "rb") as handle:
        payload = handle.read()
    req = urllib.request.Request(
        f"{BASE}/storage/v1/object/product-images/{dest}",
        data=payload,
        method="POST",
        headers={"apikey": key, "Authorization": "Bearer " + key,
                 "Content-Type": mime, "x-upsert": "true"},
    )
    urllib.request.urlopen(req, timeout=120).read()
    return f"{BASE}/storage/v1/object/public/product-images/{dest}"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--file", required=True, help="CSV أو JSON بنفس أعمدة ملف المحلات")
    parser.add_argument("--logos-dir", default="", help="فولدر فيه ملفات اللوجو المحلية")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    rows = load_rows(args.file)
    if not rows:
        raise SystemExit("الملف فاضي أو مش مقروء.")

    existing = sql(
        "select id, store_name, coalesce(external_ref,'') as ref, phone, category, area,"
        " address, website, maps_url, logo_url, source_name, source_url"
        " from public.merchant_stores;"
    )
    # المفتاح = الاسم + المنطقة + العنوان. الفرع بيتسجل لوحده، ومحل واحد بنفس
    # الاسم في نفس المنطقة ونفس العنوان هو اللي بيتحدّث.
    # المفتاح: الاسم + المنطقة. العنوان بيتغيّر بعد التنضيف، فلو دخل في المفتاح
    # بيعمل نسخة جديدة لنفس المحل. الفرع بيفرق بالمنطقة.
    def key_of(name, area, address=None):
        return (slug(name), slug(area))

    by_ref = {}
    for row in existing:
        by_ref[key_of(row["store_name"], row["area"] or "")] = row

    key = service_key() if args.logos_dir and not args.dry_run else None

    inserted, updated, unchanged, problems = [], [], [], []
    pending_values = []
    for row in rows:
        name = (row["name"] or "").strip()
        if not name:
            continue
        area = AREA.get((row["area"] or "").strip().lower(), (row["area"] or "").strip() or "غير محدد")
        ref = slug(name)
        match_key = key_of(name, area)

        logo_url = None
        local = None
        if row["logo_file"]:
            candidate = os.path.join(args.logos_dir, os.path.basename(row["logo_file"])) \
                if args.logos_dir else row["logo_file"]
            if candidate and os.path.exists(candidate):
                local = candidate
        remote = (row["image_url"] or "").strip()
        if local:
            if args.dry_run:
                logo_url = "dry-run"
            else:
                logo_url = upload_logo(ref.split(" ")[0][:24] or "shop", local, key)
        elif remote.startswith("http"):
            # مفيش ملف محلي: بنحمّل الصورة من الرابط المصدري ونرفعها عندنا.
            if args.dry_run:
                logo_url = "dry-run"
            else:
                try:
                    payload, ext = download_image(remote)
                    logo_url = upload_bytes(ref.split(" ")[0][:24] or "shop", payload, ext, key)
                except Exception as err:  # noqa: BLE001
                    problems.append(f"{name}: تحميل الصورة فشل ({err})")
        elif row["logo_file"]:
            problems.append(f"{name}: ملف اللوجو مش موجود ({row['logo_file']})")

        if match_key in by_ref:
            current = by_ref[match_key]
            patch = {}
            pairs = [
                ("category", row["category"].strip()),
                ("area", area),
                ("address", row["address"].strip()),
                ("phone", row["phone"].strip()),
                ("website", row["official_site"].strip()),
                ("maps_url", row["maps_url"].strip()),
                ("source_name", row["verified_from"].strip()),
                ("source_url", row["image_source"].strip()),
            ]
            for column, value in pairs:
                if value and not (current.get(column) or "").strip():
                    patch[column] = value
            if logo_url and logo_url != "dry-run" and not current.get("logo_url"):
                patch["logo_url"] = logo_url
            if not patch:
                unchanged.append(name)
                continue
            if not args.dry_run:
                sets = ", ".join(f"{col} = {q(val)}" for col, val in patch.items())
                sql(f"update public.merchant_stores set {sets} where id = {q(current['id'])};")
            updated.append((name, sorted(patch.keys())))
            continue

        if args.dry_run:
            inserted.append(name)
            continue
        pending_values.append("(" + ",".join([
            q(name), q(row["category"]), q(area), q(row["address"]), q(row["phone"]),
            q(row["official_site"]), q(row["maps_url"]), q(row["verified_from"]),
            q(row["image_source"]), q(logo_url), q(ref), "true", "true", "0",
            "true", "'coming'",
        ]) + ")")
        inserted.append(name)
        if len(pending_values) >= 40:
            sql("insert into public.merchant_stores (store_name, category, area, address, phone,"
                " website, maps_url, source_name, source_url, logo_url, external_ref,"
                " is_approved, is_open, commission_percent, is_listed, products_status) values "
                + ",".join(pending_values) + ";")
            pending_values.clear()

    if pending_values and not args.dry_run:
        sql("insert into public.merchant_stores (store_name, category, area, address, phone,"
            " website, maps_url, source_name, source_url, logo_url, external_ref,"
            " is_approved, is_open, commission_percent, is_listed, products_status) values "
            + ",".join(pending_values) + ";")
        pending_values.clear()

    total = sql("select count(*) as c from public.merchant_stores;")[0]["c"]
    print(json.dumps({
        "rows_in_file": len(rows),
        "inserted": len(inserted),
        "updated": len(updated),
        "unchanged": len(unchanged),
        "problems": problems,
        "total_shops_now": total,
        "dry_run": args.dry_run,
        "inserted_names": inserted[:20],
        "updated_detail": updated[:20],
    }, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
