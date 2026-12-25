#!/usr/bin/env python3
"""Discover official exam notices and queue evidence for editorial verification.

This collector never publishes exam dates. It only stores source-linked candidates
with extracted date mentions and a content hash for change detection.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import sys
import time
from urllib.robotparser import RobotFileParser
from urllib.parse import quote
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse, urldefrag

import requests
from bs4 import BeautifulSoup
from pypdf import PdfReader
from io import BytesIO

API = os.environ["SUPABASE_URL"].rstrip("/") + "/rest/v1"
KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
HEADERS = {
    "apikey": KEY,
    "Authorization": f"Bearer {KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates,return=minimal",
}
SESSION = requests.Session()
SESSION.headers.update({
    "User-Agent": "RAlphaExamIntelligence/1.0 (+https://r-alpha-education.vercel.app; official-notice-monitor)",
    "Accept": "text/html,application/pdf,application/rss+xml,application/xml;q=0.9,*/*;q=0.8",
})
KEYWORDS = re.compile(
    r"(exam|examination|recruitment|notification|calendar|admit.?card|answer.?key|"
    r"result|application|registration|corrigendum|postpon|schedule|vacan|"
    r"jee|neet|cuet|ugc.?net|ctet|nda|cds|cgl|chsl|rrb|ibps|po/mt|"
    r"preliminary|mains|civil services)", re.I
)
DATE_PATTERNS = [
    re.compile(r"\b(?:0?[1-9]|[12]\d|3[01])[-/.](?:0?[1-9]|1[0-2])[-/.](?:20)?\d{2}\b"),
    re.compile(r"\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+20\d{2}\b", re.I),
    re.compile(r"\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+20\d{2}\b", re.I),
]
TYPE_RULES = [
    ("admit_card", r"admit.?card|hall.?ticket"),
    ("answer_key", r"answer.?key|response.?sheet"),
    ("result", r"\bresult\b|merit.?list|score.?card"),
    ("application", r"application|registration|apply.?online|last.?date"),
    ("exam_schedule", r"exam|examination|calendar|schedule|postpon"),
    ("recruitment", r"recruitment|vacan|selection|advertisement"),
]

def rest(method: str, path: str, **kwargs):
    response = SESSION.request(method, API + path, headers=HEADERS, timeout=35, **kwargs)
    response.raise_for_status()
    return response

def classify(title: str, text: str) -> str:
    value = title + " " + text[:3000]
    for kind, pattern in TYPE_RULES:
        if re.search(pattern, value, re.I):
            return kind
    return "other"

def dates_in(text: str):
    found = []
    for pattern in DATE_PATTERNS:
        for match in pattern.finditer(text):
            value = match.group(0).strip()
            if value not in found:
                found.append(value)
    return [{"mention": value, "status": "unverified"} for value in found[:40]]

def safe_link(base: str, href: str, allowed_host: str):
    url = urldefrag(urljoin(base, href))[0]
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if parsed.scheme not in ("http", "https"):
        return None
    if not (host == allowed_host or host.endswith("." + allowed_host)):
        return None
    if parsed.path.lower().endswith((".jpg", ".jpeg", ".png", ".gif", ".zip", ".xlsx", ".docx")):
        return None
    return url

def fetch_text(url: str, allowed_host: str):
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if not (host == allowed_host or host.endswith("." + allowed_host)):
        raise ValueError(f"URL outside approved authority domain: {url}")
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    robots_response = SESSION.get(robots_url, timeout=15)
    if robots_response.status_code not in (404, 410):
        robots_response.raise_for_status()
        parser = RobotFileParser()
        parser.set_url(robots_url)
        parser.parse(robots_response.text.splitlines())
        if not parser.can_fetch(SESSION.headers["User-Agent"], url):
            raise PermissionError(f"robots.txt disallows this URL: {url}")
    response = SESSION.get(url, timeout=45, allow_redirects=True)
    response.raise_for_status()
    final_host = (urlparse(response.url).hostname or "").lower()
    if not (final_host == allowed_host or final_host.endswith("." + allowed_host)):
        raise ValueError(f"Redirect left approved authority domain: {response.url}")
    content_type = response.headers.get("content-type", "").lower()
    if "pdf" in content_type or response.content[:4] == b"%PDF":
        reader = PdfReader(BytesIO(response.content))
        text = "\n".join((page.extract_text() or "") for page in reader.pages[:30])
        return text[:120000], response.url, response.status_code
    soup = BeautifulSoup(response.text, "html.parser")
    for node in soup(["script", "style", "noscript", "nav", "footer"]):
        node.decompose()
    return soup.get_text(" ", strip=True)[:120000], response.url, response.status_code

def main():
    config_path = os.path.join(os.path.dirname(__file__), "..", "config", "exam-sources.json")
    with open(config_path, encoding="utf-8") as handle:
        config = json.load(handle)
    db_sources = rest("GET", "/exam_source_registry?select=id,source_key,listing_url,allowed_host,enabled").json()
    by_key = {item["source_key"]: item for item in db_sources}
    run_summary = []
    for source in config["sources"]:
        db = by_key.get(source["key"])
        if not db or not db["enabled"]:
            continue
        source_id = db["id"]
        started = datetime.now(timezone.utc).isoformat()
        seen = 0
        try:
            listing_text, final_url, status = fetch_text(source["url"], source["host"])
            # Parse the listing separately to discover notice/document links.
            listing_response = SESSION.get(source["url"], timeout=45)
            listing_response.raise_for_status()
            soup = BeautifulSoup(listing_response.text, "html.parser")
            candidates = {}
            for anchor in soup.find_all("a", href=True):
                title = anchor.get_text(" ", strip=True)
                url = safe_link(source["url"], anchor["href"], source["host"])
                if not url or not title or not KEYWORDS.search(title + " " + url):
                    continue
                candidates[url] = title[:500]
            # If the landing page itself is a calendar or notice document, include it.
            if KEYWORDS.search(source["url"]):
                candidates.setdefault(source["url"], source["name"] + " official exam calendar/notices")
            for url, title in list(candidates.items())[:80]:
                try:
                    body, canonical, item_status = fetch_text(url, source["host"])
                    if not KEYWORDS.search(title + " " + body[:5000]):
                        continue
                    combined = (title + "\n" + body).strip()
                    digest = hashlib.sha256(combined.encode("utf-8", "ignore")).hexdigest()
                    existing = rest(
                        "GET",
                        "/exam_notice_candidates?select=id,content_hash,verification_status,publication_status"
                        f"&source_id=eq.{source_id}&canonical_url=eq.{quote(canonical, safe='')}"
                    ).json()
                    payload = {
                        "source_id": source_id,
                        "canonical_url": canonical,
                        "title": title,
                        "notice_type": classify(title, body),
                        "exam_name": source["name"],
                        "extracted_dates": dates_in(body),
                        "source_excerpt": body[:6000],
                        "content_hash": digest,
                        "confidence": 0.0,
                        "last_seen_at": datetime.now(timezone.utc).isoformat(),
                    }
                    if existing and existing[0]["content_hash"] != digest:
                        # Changed source content must be re-reviewed before it can be trusted.
                        payload["verification_status"] = "pending_review"
                    rest("POST", "/exam_notice_candidates?on_conflict=source_id,canonical_url", json=payload)
                    seen += 1
                    time.sleep(0.25)
                except Exception as item_error:
                    print(f"NOTICE_ERROR {source['key']} {url}: {item_error}", file=sys.stderr)
            rest("PATCH", f"/exam_source_registry?id=eq.{source_id}", json={
                "last_checked_at": datetime.now(timezone.utc).isoformat(),
                "last_success_at": datetime.now(timezone.utc).isoformat(),
                "last_http_status": status,
                "last_error": None,
            })
            rest("POST", "/collector_runs", json={
                "source_name": source["name"], "authority_type": "official",
                "status": "success", "items_seen": seen,
                "started_at": started, "finished_at": datetime.now(timezone.utc).isoformat()
            })
            run_summary.append({"source": source["key"], "status": "success", "items_seen": seen})
        except Exception as error:
            message = str(error)[:1500]
            rest("PATCH", f"/exam_source_registry?id=eq.{source_id}", json={
                "last_checked_at": datetime.now(timezone.utc).isoformat(),
                "last_error": message,
            })
            rest("POST", "/collector_runs", json={
                "source_name": source["name"], "authority_type": "official",
                "status": "failed", "items_seen": seen, "error_message": message,
                "started_at": started, "finished_at": datetime.now(timezone.utc).isoformat()
            })
            run_summary.append({"source": source["key"], "status": "failed", "error": message})
    print(json.dumps({"sources": run_summary}, indent=2))
    if not run_summary or all(item["status"] == "failed" for item in run_summary):
        raise SystemExit("No source completed successfully")

if __name__ == "__main__":
    main()
