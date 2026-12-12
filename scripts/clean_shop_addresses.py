#!/usr/bin/env python3
"""تنضيف عناوين المحلات الجاية من الخرائط (plus codes وكلام إنجليزي مخلوط).

بيتحرك على المحلات اللي في الملف بس، وبيطبع قبل/بعد لكل واحد.
"""
import argparse, csv, json, os, re, urllib.request

REF = "lvljbyyrkhczevxkebsm"
TOKEN_PATH = os.path.expanduser("~/.vault/supabase-management-token-tavila-2dd498/password")
AREA_AR = {
    "el sharq": "الشرق", "al sharq": "الشرق", "hay sharq": "الشرق", "sharq": "الشرق",
    "el arab": "العرب", "al arab": "العرب", "hay el arab": "العرب", "arab": "العرب",
    "el manakh": "المناخ", "al manakh": "المناخ", "manakh": "المناخ",
    "al zohour": "الزهور", "el zohour": "الزهور", "zohour": "الزهور",
    "al dawahi": "الضواحي", "el dawahi": "الضواحي", "dawahi": "الضواحي",
    "port fouad city": "بورفؤاد", "port fouad": "بورفؤاد", "portfouad": "بورفؤاد",
    "port said": "", "port said governorate": "", "egypt": "",
}
PLUS_CODE = re.compile(r"\b[0-9A-Z]{4}\+[0-9A-Z]{2,3}\b")
POSTAL = re.compile(r"\b\d{7}\b")
EN_AREA = re.compile("|".join(sorted((re.escape(k) for k in AREA_AR), key=len, reverse=True)), re.I)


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


def clean(text):
    out = text or ""
    out = PLUS_CODE.sub(" ", out)
    out = POSTAL.sub(" ", out)
    out = EN_AREA.sub(lambda m: AREA_AR[m.group(0).lower()], out)
    out = re.sub(r"\s*[,،]\s*(?=[,،])", "", out)
    out = re.sub(r"[,،]\s*$", "", out.strip())
    out = re.sub(r"\s{2,}", " ", out).strip(" ،,")
    return out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--file")
    parser.add_argument("--all", action="store_true", help="كل المحلات اللي عنوانها فيه إنجليزي أو plus code")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    if not args.file and not args.all:
        raise SystemExit("حدد --file أو --all")

    names = []
    if args.file:
        with open(args.file, encoding="utf-8-sig") as handle:
            names = [(row.get("name") or "").strip() for row in csv.DictReader(handle)]
        names = [n for n in names if n]

    rows = sql("select id, store_name, area, coalesce(address,'') as address from public.merchant_stores;")
    by_name = {row["store_name"]: row for row in rows}
    if args.all:
        names = [row["store_name"] for row in rows if clean(row["address"]) != row["address"]]
    changes, missing, updates = [], [], []
    for name in names:
        row = by_name.get(name)
        if not row:
            missing.append(name)
            continue
        new = clean(row["address"])
        if not new:
            new = (row["area"] or "").strip()
        if new and new != row["address"]:
            changes.append((name, row["address"], new))
            updates.append(f"({q(row['id'])}, {q(new)})")

    if updates and not args.dry_run:
        # إدخال مجمّع: كل العناوين في جملة واحدة بدل صف صف.
        sql("update public.merchant_stores m set address = v.address"
            " from (values " + ",".join(updates) + ") as v(id, address)"
            " where m.id = v.id::uuid;")
        updates.clear()

    print(json.dumps({
        "rows_in_file": len(names),
        "changed": len(changes),
        "missing": missing,
        "sample": [{"name": n, "before": b, "after": a} for n, b, a in changes[:12]],
        "dry_run": args.dry_run,
    }, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
