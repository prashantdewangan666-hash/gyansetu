#!/usr/bin/env python3
"""Discover possible recruitment notices from official exam portals.

This creates a review queue only. A notice is NEVER shown as an open vacancy
until its application dates and official application link are independently verified.
"""
import json
import re
import time
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

SOURCES = [
    {"board": "SSC", "region": "केंद्र", "url": "https://ssc.gov.in/home/notice-board"},
    {"board": "Railway", "region": "केंद्र", "url": "https://rrb.indianrailways.gov.in/"},
    {"board": "CGPSC", "region": "छत्तीसगढ़", "url": "https://psc.cg.gov.in/"},
    {"board": "CGSSB", "region": "छत्तीसगढ़", "url": "https://cgssb.cgstate.gov.in/"},
]
ALLOWLIST = {"ssc.gov.in", "rrb.indianrailways.gov.in", "psc.cg.gov.in", "cgssb.cgstate.gov.in"}
POSITIVE = re.compile(r"recruit|vacan|advertisement|notification|online application|apply online|भर्ती|विज्ञापन|आवेदन|नियुक्ति", re.I)
NEGATIVE = re.compile(r"result|answer key|admit card|response sheet|score card|रिजल्ट|परिणाम|उत्तर कुंजी|प्रवेश पत्र", re.I)

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items, self.href, self.parts = [], None, []
    def handle_starttag(self, tag, attrs):
        if tag.lower() == "a":
            self.href = dict(attrs).get("href")
            self.parts = []
    def handle_data(self, data):
        if self.href is not None:
            self.parts.append(data.strip())
    def handle_endtag(self, tag):
        if tag.lower() == "a" and self.href is not None:
            title = re.sub(r"\s+", " ", " ".join(x for x in self.parts if x)).strip()
            if title:
                self.items.append((title, self.href))
            self.href, self.parts = None, []

candidates, checks = [], []
for source in SOURCES:
    entry = {"board": source["board"], "url": source["url"], "status": "error"}
    try:
        req = Request(source["url"], headers={"User-Agent": "GYANSETU-OfficialNoticeMonitor/1.0"})
        with urlopen(req, timeout=18) as response:
            final_url = response.geturl()
            host = (urlparse(final_url).hostname or "").lower()
            if not any(host == d or host.endswith("." + d) for d in ALLOWLIST):
                raise ValueError("redirected outside official-domain allowlist")
            html = response.read(2_500_000).decode("utf-8", "replace")
        parser = Links()
        parser.feed(html)
        entry["status"] = "ok"
        entry["finalUrl"] = final_url
        found = 0
        for title, href in parser.items:
            if not POSITIVE.search(title) or NEGATIVE.search(title):
                continue
            link = urljoin(final_url, href)
            link_host = (urlparse(link).hostname or "").lower()
            if not (link_host in ALLOWLIST or any(link_host.endswith("." + d) for d in ALLOWLIST)):
                continue
            candidates.append({
                "board": source["board"], "region": source["region"],
                "title": title[:240], "url": link, "sourceUrl": source["url"],
                "discoveredAt": datetime.now(timezone.utc).isoformat(),
                "verification": "pending_official_date_check"
            })
            found += 1
        entry["candidateLinks"] = found
    except Exception as exc:
        entry["error"] = str(exc)[:240]
    checks.append(entry)
    time.sleep(1)

unique, seen = [], set()
for item in candidates:
    key = (item["board"], item["url"])
    if key not in seen:
        seen.add(key)
        unique.append(item)

payload = {
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "description": "स्वचालित रूप से मिले आधिकारिक नोटिस के संभावित लिंक। ये खुले आवेदन की पुष्टि नहीं हैं।",
    "sources": checks,
    "candidates": unique[:120]
}
with open("job-alert-candidates.json", "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)
print("Official source checks:", checks)
print("Candidate notice links:", len(unique))
