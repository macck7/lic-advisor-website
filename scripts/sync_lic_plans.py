#!/usr/bin/env python3
"""Sync active LIC plans from licindia.in into data/plans.json."""

from datetime import datetime, timezone
import html
import json
from pathlib import Path
import re
import sys
import urllib.parse
import urllib.request

BASE_URL = "https://licindia.in"

CATEGORY_SOURCES = [
    ("term", f"{BASE_URL}/web/guest/term-assurance-plans"),
    ("endowment", f"{BASE_URL}/web/guest/endowment-plans"),
    ("whole_life", f"{BASE_URL}/web/guest/whole-life-plans"),
    ("money_back", f"{BASE_URL}/web/guest/money-back-plans"),
    ("pension", f"{BASE_URL}/web/guest/pension-plan"),
    ("ulip", f"{BASE_URL}/web/guest/unit-linked-plans"),
]

# Child-focused plans hosted under Endowment / Money Back tables on licindia.in
CHILD_PLAN_NOS = {"732", "734", "774"}


def clean_text(raw_html: str) -> str:
    text = re.sub(r"<[^>]+>", " ", raw_html)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def map_group(source_category: str, plan_no: str, name: str) -> str:
    lower_name = name.lower()
    if plan_no in CHILD_PLAN_NOS or any(k in lower_name for k in ("amritbaal", "tarun", "child")):
        return "child"
    if source_category == "term":
        return "protection"
    if source_category in ("endowment", "whole_life"):
        return "endowment"
    if source_category == "money_back":
        return "money_back"
    if source_category == "pension":
        return "retirement"
    if source_category == "ulip":
        return "ulip"
    return "endowment"


def fetch_category_plans(source_category: str, url: str) -> list[dict]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (compatible; LICAdvisorSync/1.0)"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        page = resp.read().decode("utf-8", "ignore")

    plans = []
    rows = re.findall(r"<tr[^>]*>(.*?)</tr>", page, re.S | re.I)
    for row in rows:
        cols = [clean_text(c) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", row, re.S | re.I)]
        if len(cols) < 4 or not cols[0].isdigit():
            continue

        links = re.findall(r'href=["\']([^"\']+)["\']', row, re.I)
        plan_url = url
        if links:
            href = html.unescape(links[0]).strip()
            plan_url = urllib.parse.urljoin(BASE_URL, href)

        name = cols[1]
        plan_no = cols[2]
        uin = cols[3]
        group = map_group(source_category, plan_no, name)

        plans.append(
            {
                "name": name,
                "planNo": plan_no,
                "uin": uin,
                "group": group,
                "sourceCategory": source_category,
                "url": plan_url,
            }
        )

    return plans


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    out_path = root / "data" / "plans.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)

    all_plans: list[dict] = []
    seen: set[tuple[str, str]] = set()

    for source_category, url in CATEGORY_SOURCES:
        try:
            items = fetch_category_plans(source_category, url)
        except Exception as exc:
            print(f"Warning: failed fetching {url}: {exc}", file=sys.stderr)
            continue

        for item in items:
            key = (item["planNo"], item["uin"])
            if key not in seen:
                seen.add(key)
                all_plans.append(item)

    if len(all_plans) < 10:
        print("Error: too few plans fetched; keeping existing data/plans.json.", file=sys.stderr)
        return 1

    grouped: dict[str, list[dict]] = {
        "protection": [],
        "child": [],
        "endowment": [],
        "money_back": [],
        "retirement": [],
        "ulip": [],
    }
    for plan in all_plans:
        grouped.setdefault(plan["group"], []).append(plan)

    payload = {
        "source": BASE_URL,
        "lastSynced": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "totalPlans": len(all_plans),
        "groups": grouped,
    }

    tmp_path = out_path.with_suffix(".json.tmp")
    tmp_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp_path.replace(out_path)
    print(f"Synced {len(all_plans)} active LIC plans to {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
