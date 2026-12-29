#!/usr/bin/env python3
"""Generate one shared daily SSC vocabulary set for all five Z2H Vault categories."""
import json, os, re, sys, time
from datetime import datetime, date
from pathlib import Path
from zoneinfo import ZoneInfo
import requests

IST = ZoneInfo("Asia/Kolkata")
MODELS = ("gemini-3.5-flash-lite", "gemini-3.8-flash")
OUTPUT = Path("z2h-english/data/daily-vocabulary.json")
START_DATE = date(2026, 12, 29)
CATEGORIES = {
    "idioms": "Idioms & Phrases",
    "synonyms": "Synonyms & Antonyms",
    "phrasal": "Phrasal Verbs",
    "oneword": "One-Word Substitution",
    "confusing": "Homonyms & Confusing Words",
}

def generate(category, label, used, api_key):
    schema = {"type":"ARRAY","minItems":10,"maxItems":10,"items":{"type":"OBJECT","properties":{
        "word":{"type":"STRING"},"meaning":{"type":"STRING"},"trick":{"type":"STRING"},
        "visual":{"type":"STRING"},"example":{"type":"STRING"},"synonyms":{"type":"STRING"},
        "antonyms":{"type":"STRING"},"photoIndex":{"type":"INTEGER","minimum":0,"maximum":7}
    },"required":["word","meaning","trick","visual","example","synonyms","antonyms","photoIndex"]}}
    prompt = f"""You are an expert Indian competitive-exam English vocabulary editor.
Create exactly 10 high-value, exam-relevant entries for SSC CGL, CHSL, MTS, CPO and GD learners.
Category: {label}. Select established, commonly tested vocabulary patterns and useful high-frequency items;
prioritize words/expressions that recur in standard SSC preparation and previous-paper style collections.
Do not claim a particular year/shift or label anything PYQ. Avoid every used entry below.
Used entries (case-insensitive): {json.dumps(used, ensure_ascii=False)}
For each entry provide: concise Hindi meaning; memorable, accurate Hindi mnemonic; one natural simple English example;
synonyms and antonyms/contrast (for idioms/phrasal verbs give equivalent/opposite expressions where sensible).
For confusing words, make each entry a clear pair and explain the distinction. No invented etymology or misleading tricks.
Use a short relevant emoji in visual. photoIndex integer 0-7. Return only JSON matching the schema."""
    payload = {"contents":[{"role":"user","parts":[{"text":prompt}]}],
               "generationConfig":{"temperature":0.25,"responseMimeType":"application/json","responseSchema":schema}}
    last = None
    r = None
    for model in MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        print(f"Trying Gemini model {model} for {category}...", flush=True)
        for attempt in range(5):
            try:
                r=requests.post(url,headers={"x-goog-api-key":api_key},json=payload,timeout=180)
                if r.ok:
                    break
                last=f"{model} HTTP {r.status_code}: {r.text[:1000]}"
                if r.status_code not in (429,500,502,503,504):
                    raise RuntimeError(last)
            except requests.RequestException as exc:
                last=f"{model}: {exc}"
            if attempt < 4:
                wait = (20, 40, 60, 90)[attempt]
                print(f"Temporary Gemini error; retrying in {wait}s ({attempt+1}/4): {last}", flush=True)
                time.sleep(wait)
        if r is not None and r.ok:
            break
        print(f"{model} unavailable after retries; trying fallback model.", flush=True)
    else:
        raise RuntimeError(f"All Gemini models failed for {category}. Last error: {last}")
    try:
        raw=r.json()["candidates"][0]["content"]["parts"][0]["text"]
        items=json.loads(raw)
    except Exception as exc:
        raise RuntimeError(f"Invalid Gemini JSON for {category}: {exc}; {r.text[:1200]}") from exc
    if not isinstance(items,list) or len(items)!=10: raise RuntimeError(f"{category}: expected exactly 10 entries")
    seen=set(x.casefold() for x in used)
    for item in items:
        word=str(item.get("word","")).strip()
        if not word or word.casefold() in seen: raise RuntimeError(f"{category}: blank or duplicate item: {word}")
        seen.add(word.casefold())
        for field in ("meaning","trick","example"):
            if not str(item.get(field,"")).strip(): raise RuntimeError(f"{category}: missing {field} for {word}")
        item["word"]=word
        item["photoIndex"]=max(0,min(7,int(item.get("photoIndex",0))))
        for field in ("meaning","trick","visual","example","synonyms","antonyms"):
            item[field]=str(item.get(field,"")).strip()
    return items

def main():
    api_key=os.environ.get("GEMINI_API_KEY")
    if not api_key: raise RuntimeError("Missing GitHub secret GEMINI_API_KEY")
    today=datetime.now(IST).date()
    day=(today-START_DATE).days+1
    if day<1: day=1
    OUTPUT.parent.mkdir(parents=True,exist_ok=True)
    previous={}
    if OUTPUT.exists():
        try: previous=json.loads(OUTPUT.read_text(encoding="utf-8"))
        except Exception: previous={}
    old_categories=previous.get("categories",{})
    generated={}
    for key,label in CATEGORIES.items():
        used=[]
        for old_day in previous.get("history",{}).get(key,[]):
            used.append(old_day)
        used += [x.get("word","") for x in old_categories.get(key,[]) if isinstance(x,dict)]
        print(f"Generating {label} ({len(used)} exclusions)...",flush=True)
        generated[key]=generate(key,label,used,api_key)
    history=previous.get("history",{})
    for key in CATEGORIES:
        history[key]=list(dict.fromkeys(list(history.get(key,[]))+[x["word"] for x in generated[key]]))
    payload={"day":day,"date":today.isoformat(),"updated_at":datetime.now(IST).isoformat(),
             "categories":generated,"history":history,
             "note":"Curated SSC-pattern high-frequency vocabulary; not a claim that every item appeared in a specific paper."}
    OUTPUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"Created Day {day}: 50 vocabulary entries across all five categories.")

if __name__=="__main__":
    main()
