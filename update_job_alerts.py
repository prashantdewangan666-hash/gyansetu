#!/usr/bin/env python3
"""Discover recruitment-related updates from Google News RSS queries scoped to official domains.
These are leads for users to verify on the linked recruiting body's official portal.
"""
import json, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone

SOURCES = [
 ("SSC","site:ssc.gov.in (recruitment OR vacancy OR notification OR examination OR admit card OR result)","केंद्र"),
 ("Railway RRB","(site:rrbcdg.gov.in OR site:rrbapply.gov.in OR site:indianrailways.gov.in) (recruitment OR vacancy OR notification OR CEN OR result)","केंद्र"),
 ("UPSC","site:upsc.gov.in (recruitment OR examination OR notification OR result)","केंद्र"),
 ("IBPS","site:ibps.in (recruitment OR CRP OR notification OR vacancy OR result)","केंद्र"),
 ("CGPSC","site:psc.cg.gov.in (भर्ती OR विज्ञापन OR recruitment OR notification OR result)","छत्तीसगढ़"),
 ("CGSSB","site:cgssb.cgstate.gov.in (भर्ती OR विज्ञापन OR recruitment OR notification OR result)","छत्तीसगढ़"),
 ("CG Vyapam","(site:vyapamcg.cgstate.gov.in OR site:vyapamprofile.cgstate.gov.in) (भर्ती OR विज्ञापन OR recruitment OR notification OR result)","छत्तीसगढ़"),
 ("CG Police","site:cgpolice.gov.in (भर्ती OR recruitment OR vacancy OR notification)","छत्तीसगढ़"),
 ("CG Forest","site:forest.cg.gov.in (भर्ती OR recruitment OR vacancy OR notification)","छत्तीसगढ़"),
 ("CG High Court","site:highcourt.cg.gov.in (भर्ती OR recruitment OR vacancy OR notification OR result)","छत्तीसगढ़"),
]
KEYWORDS = ("recruit","vacan","भर्ती","विज्ञापन","notification","नोटिफिकेशन","admit card","प्रवेश पत्र","result","परिणाम","cen","exam","परीक्षा","application","आवेदन")
items, seen = [], set()
for board, query, region in SOURCES:
    url = "https://news.google.com/rss/search?q=" + urllib.parse.quote(query) + "&hl=hi&gl=IN&ceid=IN:hi"
    req = urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0 GYANSETU-JobAlerts/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            root = ET.fromstring(response.read())
        for node in root.findall("./channel/item")[:12]:
            title = (node.findtext("title") or "").strip()
            link = (node.findtext("link") or "").strip()
            pub = (node.findtext("pubDate") or "").strip()
            source = node.findtext("source") or board
            key = (title.lower(), link)
            if not title or not link or key in seen or not any(k in title.lower() for k in KEYWORDS):
                continue
            seen.add(key)
            items.append({"board":board,"region":region,"title":title,"link":link,"published":pub,"source":source})
    except Exception as exc:
        print(f"Feed unavailable for {board}: {exc}")

items.sort(key=lambda x: x.get("published",""), reverse=True)
payload = {"updatedAt":datetime.now(timezone.utc).isoformat(),"count":len(items),"items":items[:80],
           "notice":"यह स्वचालित खोज से मिले संभावित अपडेट हैं। आवेदन करने से पहले संबंधित सरकारी वेबसाइट पर मूल नोटिफिकेशन अवश्य सत्यापित करें।"}
with open("job-alerts.json","w",encoding="utf-8") as f:
    json.dump(payload,f,ensure_ascii=False,indent=2)
print(f"Wrote {len(payload['items'])} potential updates")
