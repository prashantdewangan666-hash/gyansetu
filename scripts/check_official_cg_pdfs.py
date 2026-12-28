#!/usr/bin/env python3
"""Daily discovery of PDF links hosted on official Chhattisgarh exam portals.
New links are collected for verification; the public syllabus page is never
auto-populated from unreviewed material.
"""
import json
import os
import re
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse

SOURCES = [
    ("CG Vyapam / Staff Selection Board", "https://vyapamcg.cgstate.gov.in/"),
    ("CG Vyapam recruitment list", "https://vyapamcg.cgstate.gov.in/Post?PostID=Recruitment%20Year%20Wise"),
    ("CG Vyapam eligibility exams", "https://vyapamcg.cgstate.gov.in/Post?PostID=EligibilityExams"),
    ("CG Vyapam entrance exams", "https://vyapamcg.cgstate.gov.in/Post?PostID=EntranceYearWise"),
    ("CGSSB", "https://cgssb.cgstate.gov.in/"),
    ("CGPSC", "https://psc.cg.gov.in/"),
]
ALLOWED = {"vyapamcg.cgstate.gov.in", "cgssb.cgstate.gov.in", "psc.cg.gov.in"}

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items = []
        self.href = None
        self.text = []
    def handle_starttag(self, tag, attrs):
        if tag.lower() == "a":
            self.href = dict(attrs).get("href")
            self.text = []
    def handle_data(self, data):
        if self.href is not None:
            self.text.append(data.strip())
    def handle_endtag(self, tag):
        if tag.lower() == "a" and self.href is not None:
            self.items.append((self.href, " ".join(x for x in self.text if x)))
            self.href = None
            self.text = []

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "CGExamGuru-OfficialPDFMonitor/1.0"})
    with urllib.request.urlopen(req, timeout=25) as response:
        return response.geturl(), response.read(4_000_000).decode("utf-8", "replace")

found = {}
checks = []
for label, page in SOURCES:
    try:
        final_url, html = get(page)
        parser = Links()
        parser.feed(html)
        count = 0
        for href, title in parser.items:
            full = urljoin(final_url, href)
            parsed = urlparse(full)
            host = (parsed.hostname or "").lower()
            if host not in ALLOWED or not re.search(r"\.pdf(?:$|[?#])", full, re.I):
                continue
            found[full] = {"title": title or "PDF दस्तावेज़", "source": label}
            count += 1
        checks.append({"source": label, "url": page, "status": "ok", "official_pdf_links_found": count})
    except Exception as exc:
        checks.append({"source": label, "url": page, "status": "error", "message": str(exc)[:240]})

output = {
    "checked_at_utc": datetime.now(timezone.utc).isoformat(),
    "policy": "Only PDF links hosted on official CG government exam domains are collected. Review exam name, year and syllabus before publishing.",
    "checks": checks,
    "official_pdf_candidates": [{"url": u, **v} for u, v in sorted(found.items())],
}
os.makedirs("cg-exam-guru/data", exist_ok=True)
with open("cg-exam-guru/data/official-pdf-monitor.json", "w", encoding="utf-8") as f:
    json.dump(output, f, ensure_ascii=False, indent=2)
print(f"Checked {len(checks)} official pages; found {len(found)} official-hosted PDF links.")
