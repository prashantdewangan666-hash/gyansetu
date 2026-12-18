#!/usr/bin/env python3
"""Build a clean feed of currently open, manually verified GYANSETU vacancies.

Do not treat search-engine RSS headlines as proof that an application is still open.
Add a vacancy here only after checking its official notice and closing date.
The scheduled workflow refreshes the feed timestamp and automatically expires entries.
"""
import json
from datetime import datetime, timezone, date

TODAY = date.today()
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
]
items = []
for job in VERIFIED:
    deadline = date.fromisoformat(job["deadline"])
    if TODAY <= deadline:
        items.append({k: v for k, v in job.items() if k != "deadline"})

payload = {
    "updatedAt": datetime.now(timezone.utc).isoformat(),
    "count": len(items),
    "items": items,
    "notice": "केवल आधिकारिक नोटिस से जाँची गई और अभी खुली आवेदन अवधि वाली भर्तियाँ। आवेदन से पहले आधिकारिक विज्ञापन में पात्रता और अंतिम तिथि जाँचें।",
}
with open("job-alerts.json", "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)
print(f"Wrote {len(items)} verified open vacancies")
