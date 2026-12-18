#!/usr/bin/env python3
"""Build the public feed from vacancies whose official application windows are verified.

The separate monitor_official_notices.py script discovers new notice links for review.
Discovery is deliberately not treated as proof that an application is open.
"""
import json
from datetime import datetime, timezone, date
from zoneinfo import ZoneInfo

TODAY = datetime.now(ZoneInfo("Asia/Kolkata")).date()
VERIFIED = [
    {
        "board": "CGSSB",
        "region": "छत्तीसगढ़",
        "title": "उप अभियंता भर्ती 2026 — Civil / Electrical / Electrical-Mechanical",
        "status": "open",
        "vacancies": "215 पद",
        "lastDate": "8 जनवरी 2027, शाम 5 बजे",
        "deadline": "2027-01-08",
        "link": "https://cgssb.cgstate.gov.in/",
        "verifiedOn": "2026-12-18",
    },
    {
        "board": "CGPSC",
        "region": "छत्तीसगढ़",
        "title": "सूबेदार / उप निरीक्षक / प्लाटून कमांडर मुख्य परीक्षा 2024 — केवल पहले से चयनित छूटे अभ्यर्थियों के लिए",
        "status": "open",
        "vacancies": "341 पद (केवल प्रीलिम्स में चयनित अभ्यर्थी)",
        "lastDate": "26 दिसंबर 2026, रात 11:59 बजे",
        "startsAt": "2026-12-21",
        "deadline": "2026-12-26",
        "link": "https://psc.cg.gov.in/PDFs/Notifications/SUBEDAR,_SUB_INSPECTOR_CADRE_&_PLATOON_COMMANDER_RECRUITMENT-2024_MAINS_ONLINE_APPLICATION_DATE_EXTEND_NOTIFICATION%20%20(16-12-2026).pdf",
        "verifiedOn": "2026-12-18",
    },
]
items = []
for job in VERIFIED:
    deadline = date.fromisoformat(job["deadline"])
    start = date.fromisoformat(job.get("startsAt", "2000-01-01"))
    if start <= TODAY <= deadline:
        items.append({k: v for k, v in job.items() if k not in ("deadline", "startsAt")})

payload = {
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "count": len(items),
    "items": items,
    "notice": "केवल आधिकारिक नोटिस से जाँची गई और अभी खुली आवेदन अवधि वाली भर्तियाँ। आवेदन से पहले आधिकारिक विज्ञापन में पात्रता और अंतिम तिथि जाँचें।",
}
with open("job-alerts.json", "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)
print(f"Wrote {len(items)} verified open vacancies for India date {TODAY.isoformat()}")
