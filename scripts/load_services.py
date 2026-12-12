#!/usr/bin/env python3
"""تحميل مزوّدي الخدمات (سباك، كهربائي، حلاق، صيانة سيارات…) في service_providers.

الخدمات مش محلات بضاعة، فمكانها service_providers مش merchant_stores.
المفتاح: الاسم + المنطقة + التليفون. التليفون هو القيمة الأساسية هنا.
"""
import argparse, csv, json, os, re, urllib.request

REF = "lvljbyyrkhczevxkebsm"
GOV = "gov-portsaid"
TOKEN_PATH = os.path.expanduser("~/.vault/supabase-management-token-tavila-2dd498/password")


def token():
    with open(TOKEN_PATH, encoding="utf-8") as handle:
        return handle.read().strip()


def sql(query):
    req = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{REF}/database/query",
        data=json.dumps({"query": query}).encode("utf-8"), method="POST",
        headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    body = urllib.request.urlopen(req, timeout=120).read().decode("utf-8")
    return json.loads(body) if body.strip() else []


def q(value):
    if value is None or str(value).strip() == "":
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def norm(value):
    return re.sub(r"\s+", " ", (value or "").strip().lower())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--files", nargs="+", required=True)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    rows = []
    for path in args.files:
        with open(path, encoding="utf-8-sig") as handle:
            rows.extend(csv.DictReader(handle))

    existing = sql("select id, name, coalesce(phone,'') as phone, coalesce(area,'') as area"
                   " from public.service_providers;")
    seen = {(norm(r["name"]), norm(r["area"]), norm(r["phone"])) for r in existing}

    inserted, dupes, missing_phone = [], [], []
    values = []
    for row in rows:
        name = (row.get("name") or "").strip()
        if not name:
            continue
        phone = (row.get("phone") or "").strip()
        area = (row.get("area") or "").strip() or "غير محدد"
        key = (norm(name), norm(area), norm(phone))
        if key in seen:
            dupes.append(name)
            continue
        seen.add(key)
        trade = (row.get("category") or "").strip() or None
        notes = " · ".join(x for x in [
            (row.get("address") or "").strip(),
            (row.get("maps_url") or "").strip(),
            ("المصدر: " + (row.get("verified_from") or "").strip()) if row.get("verified_from") else "",
        ] if x)
        if not phone:
            missing_phone.append(name)
        values.append("(" + ",".join([
            q(name), q(trade), q(phone), q(GOV), q(area), q(notes), "true",
        ]) + ")")
        inserted.append(name)

    if values and not args.dry_run:
        sql("insert into public.service_providers (name, trade, phone, governorate_id, area, notes, active)"
            " values " + ",".join(values) + ";")

    total = sql("select count(*) as c, count(*) filter (where coalesce(phone,'') <> '') as with_phone"
                " from public.service_providers;")[0]
    print(json.dumps({
        "rows_in_files": len(rows),
        "inserted": len(inserted),
        "duplicates_skipped": len(dupes),
        "without_phone": missing_phone,
        "total_providers": total["c"],
        "with_phone": total["with_phone"],
        "dry_run": args.dry_run,
    }, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
