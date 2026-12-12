#!/usr/bin/env python3
"""تعبئة لوجوهات المحلات من صفحة المصدر (source_url) لما الملف يبقى فيه رابط ناقص.

بعض ملفات المصادر بتحتوي روابط صور مقصوصة (بترجع 403). الصفحة المصدر نفسها
فيها الرابط الكامل، فالاسكريبت بيقراها ويستخرج اللوجو الحقيقي، بينزّله،
بيرفعه على التخزين العام، ويربطه بالمحل — وبس للمحلات اللي لسه من غير لوجو.

الاستخدام:
  python3 scripts/backfill_shop_logos.py --file batch.csv [--dry-run]
"""

import argparse
import csv
import json
import mimetypes
import os
import re
import urllib.error
import urllib.parse
import urllib.request

REF = "lvljbyyrkhczevxkebsm"
BASE = f"https://{REF}.supabase.co"
TOKEN_PATH = os.path.expanduser("~/.vault/supabase-management-token-tavila-2dd498/password")
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120 Safari/537.36")

LOGO_PATTERNS = [
    r'"logo"\s*:\s*"([^"]+)"',
    r'"image"\s*:\s*"([^"]+)"',
    r'property="og:image"[^>]+content="([^"]+)"',
]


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
    with urllib.request.urlopen(req, timeout=120) as resp:
        body = resp.read().decode("utf-8")
        return json.loads(body) if body.strip() else []


def service_key():
    req = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{REF}/api-keys?reveal=true",
        headers={"Authorization": "Bearer " + token()},
    )
    keys = json.loads(urllib.request.urlopen(req, timeout=60).read().decode("utf-8"))
    return [k for k in keys if k["name"] == "service_role"][0]["api_key"]


def safe_url(raw):
    parts = urllib.parse.urlsplit(raw.strip())
    return urllib.parse.urlunsplit(
        (parts.scheme, parts.netloc, urllib.parse.quote(parts.path), parts.query, "")
    )


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ar,en"})
    return urllib.request.urlopen(req, timeout=60).read()


def logo_from_page(page_url):
    html = fetch(safe_url(page_url)).decode("utf-8", "ignore")
    for pattern in LOGO_PATTERNS:
        match = re.search(pattern, html)
        if match:
            candidate = match.group(1)
            if candidate.startswith("http") and "elmenus.png" not in candidate:
                return candidate
    return None


def q(value):
    if value is None or str(value).strip() == "":
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--file", required=True)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    with open(args.file, encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))

    shops = sql(
        "select id, store_name, coalesce(external_ref,'') as ref, coalesce(logo_url,'') as logo_url"
        " from public.merchant_stores;"
    )
    by_name = {shop["store_name"]: shop for shop in shops}

    key = None if args.dry_run else service_key()
    filled, skipped, failed = [], [], []

    for row in rows:
        name = (row.get("name") or "").strip()
        page = (row.get("source_url") or row.get("image_source") or "").strip()
        shop = by_name.get(name)
        if not shop:
            skipped.append(f"{name}: مش موجود في القاعدة")
            continue
        if shop["logo_url"]:
            skipped.append(f"{name}: عنده لوجو")
            continue
        if not page.startswith("http"):
            skipped.append(f"{name}: مفيش صفحة مصدر")
            continue
        try:
            logo = logo_from_page(page)
            if not logo:
                failed.append(f"{name}: مفيش لوجو في الصفحة")
                continue
            if args.dry_run:
                filled.append((name, logo))
                continue
            payload = fetch(logo)
            ext = mimetypes.guess_type(logo)[0] or ""
            ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}.get(ext, "jpg")
            dest = "shops/%s-logo.%s" % (re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:32] or "shop", ext)
            upload = urllib.request.Request(
                f"{BASE}/storage/v1/object/product-images/{dest}",
                data=payload,
                method="POST",
                headers={"apikey": key, "Authorization": "Bearer " + key,
                         "Content-Type": mimetypes.guess_type("x." + ext)[0] or "image/jpeg",
                         "x-upsert": "true"},
            )
            urllib.request.urlopen(upload, timeout=120).read()
            public = f"{BASE}/storage/v1/object/public/product-images/{dest}"
            sql(f"update public.merchant_stores set logo_url = {q(public)} where id = {q(shop['id'])};")
            filled.append((name, public))
        except Exception as err:  # noqa: BLE001
            failed.append(f"{name}: {type(err).__name__} {str(err)[:80]}")

    total = sql("select count(*) as c, count(*) filter (where logo_url is not null) as with_logo"
                " from public.merchant_stores;")[0]
    print(json.dumps({
        "filled": len(filled),
        "skipped": len(skipped),
        "failed": failed,
        "skipped_detail": skipped[:10],
        "filled_names": [name for name, _ in filled][:30],
        "total_shops": total["c"],
        "with_logo": total["with_logo"],
        "dry_run": args.dry_run,
    }, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
