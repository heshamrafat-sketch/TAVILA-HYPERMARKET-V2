#!/usr/bin/env python3
"""تحميل عروض المتاجر في store_offers من ملفات الوكلاء.

قاعدة صارمة: أي صف من غير source_url أو captured_at بيترفض، والسعر لازم يكون رقم.
الصفوف بتتحمل على المتجر (store_id) والفرع زي ما هو في الملف.
"""
import argparse, csv, json, os, re, urllib.request

REF = "lvljbyyrkhczevxkebsm"
TOKEN_PATH = os.path.expanduser("~/.vault/supabase-management-token-tavila-2dd498/password")


def token():
    with open(TOKEN_PATH, encoding="utf-8") as handle:
        return handle.read().strip()


def sql(query):
    req = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{REF}/database/query",
        data=json.dumps({"query": query}).encode("utf-8"), method="POST",
        headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    body = urllib.request.urlopen(req, timeout=180).read().decode("utf-8")
    return json.loads(body) if body.strip() else []


def q(value):
    if value is None or str(value).strip() == "":
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def num(value):
    try:
        return float(str(value).replace(",", "").strip())
    except Exception:
        return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--file", required=True)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    with open(args.file, encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))

    shops = sql("select id, store_name from public.merchant_stores;")
    by_name = {re.sub(r"\s+", " ", s["store_name"].strip().lower()): s["id"] for s in shops}

    def resolve(store_name):
        key = re.sub(r"\s+", " ", (store_name or "").strip().lower())
        if key in by_name:
            return by_name[key]
        for name, sid in by_name.items():
            if key and (key in name or name in key):
                return sid
        return None

    accepted, rejected, missing_store = [], [], set()
    values = []
    for row in rows:
        source = (row.get("source_url") or "").strip()
        captured = (row.get("captured_at") or "").strip()
        price = num(row.get("price_current"))
        offer = num(row.get("price_offer"))
        name = (row.get("product_name") or "").strip()
        if not source or not captured or name == "" or (price is None and offer is None):
            rejected.append(name or "(بدون اسم)")
            continue
        store_id = resolve(row.get("store_name"))
        if not store_id:
            missing_store.add((row.get("store_name") or "").strip())
            continue
        expires = (row.get("offer_expires") or "").strip() or None
        values.append("(" + ",".join([
            q(store_id), q(row.get("store_branch")), q(name), q(row.get("brand")), q(row.get("size")),
            q((row.get("barcode") or "").strip() or None),
            "null" if price is None else str(price), "null" if offer is None else str(offer),
            "null" if num(row.get("price_previous")) is None else str(num(row.get("price_previous"))),
            q(expires), q(row.get("image_url")), q(row.get("product_url")), q(row.get("store_page_url")),
            q(source), q(captured), q(row.get("category")),
        ]) + ")")
        accepted.append(name)

    if values and not args.dry_run:
        for i in range(0, len(values), 200):
            chunk = values[i:i + 200]
            sql("insert into public.store_offers (store_id, branch, product_name_raw, brand, size, barcode,"
                " price_current, price_offer, price_previous, offer_expires, image_url, product_url,"
                " store_page_url, source_url, captured_at, category_raw) values " + ",".join(chunk) + ";")

    total = sql("select count(*) as c from public.store_offers;")[0]["c"]
    print(json.dumps({
        "rows_in_file": len(rows),
        "accepted": len(accepted),
        "rejected_no_source_or_price": len(rejected),
        "stores_not_found": sorted(missing_store),
        "total_offers_now": total,
        "dry_run": args.dry_run,
    }, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
