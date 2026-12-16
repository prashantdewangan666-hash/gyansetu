#!/usr/bin/env python3
"""Build and publish GYANSETU daily Hindi current affairs from trusted news RSS feeds."""
import json
import os
import re
import sys
import uuid
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from urllib.parse import quote_plus
from zoneinfo import ZoneInfo

import feedparser
import requests

IST = ZoneInfo("Asia/Kolkata")
UTC = timezone.utc
MODEL = "gemini-3.5-flash-lite"
# PIB's own RSS sometimes blocks hosted runners (HTTP 403). Keep it first,
# then use Google News RSS queries restricted to PIB and public broadcaster sources.
RSS_FEEDS = [
    "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Reg=3",
    "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Reg=3",
    "https://news.google.com/rss/search?q=" + quote_plus("site:pib.gov.in India") + "&hl=hi&gl=IN&ceid=IN:hi",
    "https://news.google.com/rss/search?q=" + quote_plus("site:newsonair.gov.in India") + "&hl=hi&gl=IN&ceid=IN:hi",
    "https://news.google.com/rss/search?q=" + quote_plus("India government schemes science economy national news") + "&hl=hi&gl=IN&ceid=IN:hi",
]
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; GYANSETU-DailyCurrentAffairs/1.1; +https://prashantdewangan666-hash.github.io/gyansetu/)"}


def clean_text(value):
    value = re.sub(r"<[^>]+>", " ", str(value or ""))
    return re.sub(r"\s+", " ", unescape(value)).strip()


def entry_datetime(entry):
    for key in ("published_parsed", "updated_parsed"):
        parsed = entry.get(key)
        if parsed:
            return datetime(*parsed[:6], tzinfo=UTC)
    for key in ("published", "updated"):
        raw = entry.get(key)
        if raw:
            try:
                dt = parsedate_to_datetime(raw)
                return dt.replace(tzinfo=UTC) if dt.tzinfo is None else dt.astimezone(UTC)
            except (TypeError, ValueError, OverflowError):
                pass
    return None


def fetch_recent_news():
    now = datetime.now(UTC)
    cutoff = now - timedelta(hours=24)
    collected = {}
    for feed_url in RSS_FEEDS:
        try:
            response = requests.get(feed_url, headers=HEADERS, timeout=25)
            response.raise_for_status()
            feed = feedparser.parse(response.content)
            for entry in feed.entries:
                published = entry_datetime(entry)
                title = clean_text(entry.get("title"))
                summary = clean_text(entry.get("summary") or entry.get("description"))
                link = str(entry.get("link") or "").strip()
                if not published or published < cutoff or published > now + timedelta(minutes=10):
                    continue
                if not title or not link.startswith("https://"):
                    continue
                key = link.split("#", 1)[0]
                collected[key] = {
                    "title": title[:300],
                    "summary": summary[:1400],
                    "url": link,
                    "published_at": published.isoformat(),
                }
        except (requests.RequestException, Exception) as exc:
            print(f"RSS fetch warning for {feed_url}: {exc}", file=sys.stderr)
    items = sorted(collected.values(), key=lambda x: x["published_at"], reverse=True)
    if len(items) < 5:
        raise RuntimeError(f"Only {len(items)} recent stories found across PIB and fallback RSS feeds in the last 24 hours; refusing to publish thin/old content.")
    return items[:35]


def generate_study_pack(news):
    api_key = os.environ["GEMINI_API_KEY"]
    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
    schema = {
        "type": "OBJECT",
        "properties": {
            "one_liners": {"type": "ARRAY", "minItems": 5, "maxItems": 7, "items": {"type": "OBJECT", "properties": {"title": {"type": "STRING"}, "category": {"type": "STRING", "enum": ["राष्ट्रीय", "अंतरराष्ट्रीय", "खेल", "सरकारी योजना", "विज्ञान", "अर्थव्यवस्था", "नियुक्ति", "पुरस्कार", "पर्यावरण"]}, "description": {"type": "STRING"}}, "required": ["title", "category", "description"]}},
            "quiz": {"type": "ARRAY", "minItems": 5, "maxItems": 5, "items": {"type": "OBJECT", "properties": {"question": {"type": "STRING"}, "options": {"type": "ARRAY", "items": {"type": "STRING"}, "minItems": 4, "maxItems": 4}, "answer": {"type": "INTEGER", "minimum": 0, "maximum": 3}, "explanation": {"type": "STRING"}}, "required": ["question", "options", "answer", "explanation"]}}
        },
        "required": ["one_liners", "quiz"]
    }
    prompt = (
        "आप GYANSETU के SSC, Railway और CGPSC परीक्षा संपादक हैं। नीचे दिए गए समाचार स्रोतों से "
        "पिछले 24 घंटे के सत्यापित तथ्यों पर सरल, शुद्ध और स्पष्ट हिंदी में सामग्री बनाएँ। "
        "5 से 7 परीक्षा-उपयोगी one-liners चुनें; राष्ट्रीय, अंतरराष्ट्रीय, खेल और सरकारी योजनाओं को प्राथमिकता दें। "
        "हर शीर्षक छोटा हो और विवरण में महत्वपूर्ण नाम, स्थान, तारीख/संख्या सही रखें। कोई तथ्य न गढ़ें। "
        "इन्हीं खबरों पर आधारित ठीक 5 MCQ बनाएं। हर प्रश्न में 4 अलग विकल्प हों; answer शून्य-आधारित index 0-3 हो; "
        "explanation में सही उत्तर का छोटा कारण दें। केवल schema के अनुरूप JSON दें।\n\nNEWS SOURCES:\n"
        + json.dumps(news, ensure_ascii=False)
    )
    payload = {"contents": [{"role": "user", "parts": [{"text": prompt}]}], "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json", "responseSchema": schema}}
    # Gemini can return temporary 429/5xx responses during demand spikes.
    # Retry transient failures with exponential backoff before failing the workflow.
    response = None
    for attempt in range(4):
        try:
            response = requests.post(endpoint, headers={"x-goog-api-key": api_key}, json=payload, timeout=120)
        except requests.RequestException as exc:
            if attempt == 3:
                raise RuntimeError(f"Gemini network error after 4 attempts: {exc}") from exc
            wait_seconds = 15 * (2 ** attempt)
            print(f"Gemini network issue; retrying in {wait_seconds}s (attempt {attempt + 2}/4)...", file=sys.stderr)
            import time
            time.sleep(wait_seconds)
            continue
        if response.ok:
            break
        if response.status_code not in (429, 500, 502, 503, 504) or attempt == 3:
            raise RuntimeError(f"Gemini API error {response.status_code}: {response.text[:1200]}")
        retry_after = response.headers.get("Retry-After")
        try:
            wait_seconds = max(5, min(90, int(retry_after))) if retry_after else 15 * (2 ** attempt)
        except ValueError:
            wait_seconds = 15 * (2 ** attempt)
        print(f"Gemini temporarily unavailable (HTTP {response.status_code}); retrying in {wait_seconds}s (attempt {attempt + 2}/4)...", file=sys.stderr)
        import time
        time.sleep(wait_seconds)
    body = response.json()
    try:
        result = json.loads(body["candidates"][0]["content"]["parts"][0]["text"])
    except (KeyError, IndexError, TypeError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"Gemini returned an invalid JSON response: {body}") from exc
    one_liners, quiz = result.get("one_liners", []), result.get("quiz", [])
    if not 5 <= len(one_liners) <= 7 or len(quiz) != 5:
        raise ValueError("Gemini output must contain 5-7 one-liners and exactly 5 quiz questions.")
    for question in quiz:
        if len(question.get("options", [])) != 4 or question.get("answer") not in range(4):
            raise ValueError("Invalid MCQ: expected four options and answer index 0-3.")
    return one_liners, quiz


def publish_to_supabase(one_liners, quiz, news, today):
    base_url = os.environ["SUPABASE_URL"].rstrip("/")
    service_key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    lines = [f"{i}. [{item['category']}] {item['title']} — {item['description']}" for i, item in enumerate(one_liners, 1)]
    source_links = list(dict.fromkeys(item["url"] for item in news[:12]))
    content = "\n\n".join(lines) + "\n\nस्रोत: " + " | ".join(source_links[:8])
    row_id = str(uuid.uuid5(uuid.NAMESPACE_URL, f"gyansetu-daily-ca:{today.isoformat()}"))
    row = {"id": row_id, "title": f"Daily Current Affairs — {today.strftime('%d-%m-%Y')}", "content": content, "category": "Daily Current Affairs", "article_date": today.isoformat(), "is_published": True, "quiz": quiz, "source_url": source_links[0] if source_links else "https://pib.gov.in/"}
    url = f"{base_url}/rest/v1/current_affairs?on_conflict=id"
    headers = {"apikey": service_key, "Authorization": f"Bearer {service_key}", "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates,return=minimal"}
    response = requests.post(url, headers=headers, json=row, timeout=40)
    if not response.ok:
        raise RuntimeError(f"Supabase insert failed {response.status_code}: {response.text[:1500]}")
    print(f"Published {len(one_liners)} one-liners and {len(quiz)} quiz questions for {today.isoformat()} (HTTP {response.status_code}).")


def main():
    for name in ("GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"):
        if not os.environ.get(name):
            raise RuntimeError(f"Missing required environment variable: {name}")
    today = datetime.now(IST).date()
    news = fetch_recent_news()
    print(f"Fetched {len(news)} recent news items from PIB and fallback feeds.")
    one_liners, quiz = generate_study_pack(news)
    publish_to_supabase(one_liners, quiz, news, today)


if __name__ == "__main__":
    main()
