#!/usr/bin/env python3
"""Discover official exam notices and queue evidence for editorial verification.

This collector never publishes exam dates. It stores source-linked candidates,
unverified date mentions and hashes for change detection.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin, urlparse, urldefrag
from urllib.robotparser import RobotFileParser

import requests
from bs4 import BeautifulSoup
from pypdf import PdfReader
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

ROOT = Path(__file__).resolve().parents[1]
CONFIG_PATH = ROOT / "config" / "exam-sources.json"
USER_AGENT = "RAlphaExamIntelligence/1.1 (+https://r-alpha-education.vercel.app; official-notice-monitor)"
REQUEST_TIMEOUT = (8, 22)
ROBOTS_TIMEOUT = (6, 10)
MAX_DOCUMENT_BYTES = 15 * 1024 * 1024
MAX_TEXT_CHARS = 120_000
MAX_PDF_PAGES = 30
MAX_LINKS_PER_SOURCE = 100
MAX_DOCUMENTS_PER_SOURCE = 12
RUN_BUDGET_SECONDS = 24 * 60
KEYWORDS = re.compile(
    r"(exam|examination|recruitment|notification|calendar|admit.?card|answer.?key|"
    r"result|application|registration|corrigendum|postpon|schedule|vacan|scholarship|"
    r"admission|university|syllabus|counselling|counseling|merit.?list|board.?exam|jobs?|forms?|"
    r"jee|neet|cuet|ugc.?net|ctet|nda|cds|cgl|chsl|rrb|ibps|po/mt|"
    r"preliminary|mains|civil services|notice board)", re.I
)
DATE_PATTERNS = [
    re.compile(r"\b(?:0?[1-9]|[12]\d|3[01])[-/.](?:0?[1-9]|1[0-2])[-/.](?:20)?\d{2}\b"),
    re.compile(r"\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+20\d{2}\b", re.I),
    re.compile(r"\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+20\d{2}\b", re.I),
]
TYPE_RULES = [
    ("admit_card", r"admit.?card|hall.?ticket|call.?letter"),
    ("answer_key", r"answer.?key|response.?sheet"),
    ("result", r"\bresult\b|merit.?list|score.?card"),
    ("scholarship", r"scholarship|fellowship|stipend"),
    ("admission", r"admission|counselling|counseling|seat.?allotment|university.?entrance"),
    ("entrance_exam", r"jee|neet|cuet|ugc.?net|ctet|nda|cds|gate|clat|cat"),
    ("syllabus", r"syllabus|exam.?pattern|scheme.?of.?exam"),
    ("board_exam", r"board.?exam|high.?school|intermediate|class.?10|class.?12"),
    ("application", r"application|registration|apply.?online|online.?form|last.?date"),
    ("exam_schedule", r"exam|examination|calendar|schedule|postpon"),
    ("recruitment", r"recruitment|jobs?|vacan|selection|advertisement"),
]
ROBOTS_CACHE: dict[str, RobotFileParser | None] = {}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def make_session() -> requests.Session:
    session = requests.Session()
    retry = Retry(
        total=3,
        connect=3,
        read=2,
        status=3,
        backoff_factor=0.7,
        status_forcelist=(429, 500, 502, 503, 504),
        allowed_methods=frozenset({"GET", "HEAD"}),
        respect_retry_after_header=True,
    )
    adapter = HTTPAdapter(max_retries=retry, pool_connections=10, pool_maxsize=10)
    session.mount("https://", adapter)
    session.mount("http://", adapter)
    session.headers.update({
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/pdf,application/rss+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-IN,en;q=0.9",
    })
    return session


def rest(session: requests.Session, api: str, key: str, method: str, path: str, **kwargs):
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
    }
    if method.upper() == "POST":
        headers["Prefer"] = "resolution=merge-duplicates,return=minimal"
    response = session.request(method, api + path, headers=headers, timeout=REQUEST_TIMEOUT, **kwargs)
    response.raise_for_status()
    return response


def host_allowed(url: str, allowed_host: str) -> bool:
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower().rstrip(".")
    allowed = allowed_host.lower().rstrip(".")
    return (
        parsed.scheme == "https"
        and bool(host)
        and parsed.username is None
        and parsed.password is None
        and (parsed.port is None or parsed.port == 443)
        and (host == allowed or host.endswith("." + allowed))
    )


def classify(title: str, text: str) -> str:
    value = title + " " + text[:3000]
    for kind, pattern in TYPE_RULES:
        if re.search(pattern, value, re.I):
            return kind
    return "other"


def dates_in(text: str) -> list[dict[str, str]]:
    found: list[str] = []
    for pattern in DATE_PATTERNS:
        for match in pattern.finditer(text):
            value = match.group(0).strip()
            if value not in found:
                found.append(value)
    return [{"mention": value, "status": "unverified"} for value in found[:40]]


def safe_link(base: str, href: str, allowed_host: str) -> str | None:
    url = urldefrag(urljoin(base, href))[0]
    if not host_allowed(url, allowed_host):
        return None
    path = urlparse(url).path.lower()
    if path.endswith((".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".zip",
                      ".xlsx", ".xls", ".docx", ".doc", ".pptx", ".ppt")):
        return None
    return url


def get_within_authority(
    session: requests.Session,
    url: str,
    allowed_host: str,
    timeout: tuple[int, int],
    *,
    stream: bool = False,
) -> requests.Response:
    """Follow only redirects that remain inside the approved HTTPS authority."""
    current = url
    for _ in range(6):
        if not host_allowed(current, allowed_host):
            raise ValueError(f"Request URL outside approved HTTPS authority: {current}")
        response = session.get(
            current, timeout=timeout, allow_redirects=False, stream=stream
        )
        if response.status_code in (301, 302, 303, 307, 308):
            location = response.headers.get("location")
            response.close()
            if not location:
                raise requests.TooManyRedirects(f"Redirect without Location header: {current}")
            next_url = urljoin(current, location)
            if not host_allowed(next_url, allowed_host):
                raise ValueError(f"Redirect left approved authority domain: {next_url}")
            current = next_url
            continue
        if 300 <= response.status_code < 400:
            response.close()
            raise requests.TooManyRedirects(f"Unsupported redirect status {response.status_code}: {current}")
        if not host_allowed(response.url, allowed_host):
            response.close()
            raise ValueError(f"Response URL outside approved authority domain: {response.url}")
        return response
    raise requests.TooManyRedirects(f"Too many redirects while fetching {url}")


def robots_allowed(session: requests.Session, url: str, allowed_host: str) -> bool:
    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    if origin not in ROBOTS_CACHE:
        robots_url = origin + "/robots.txt"
        response = get_within_authority(session, robots_url, allowed_host, ROBOTS_TIMEOUT)
        if response.status_code in (404, 410):
            ROBOTS_CACHE[origin] = None
        elif response.status_code in (401, 403):
            raise PermissionError(f"robots.txt denies automated access for {origin}")
        else:
            response.raise_for_status()
            parser = RobotFileParser()
            parser.set_url(robots_url)
            parser.parse(response.text.splitlines())
            ROBOTS_CACHE[origin] = parser
    parser = ROBOTS_CACHE[origin]
    return parser is None or parser.can_fetch(USER_AGENT, url)


def fetch_document(session: requests.Session, url: str, allowed_host: str) -> tuple[str, str, str, int, str]:
    if not host_allowed(url, allowed_host):
        raise ValueError(f"URL outside approved HTTPS authority domain: {url}")
    if not robots_allowed(session, url, allowed_host):
        raise PermissionError(f"robots.txt disallows this URL: {url}")

    response = get_within_authority(session, url, allowed_host, REQUEST_TIMEOUT, stream=True)
    response.raise_for_status()

    length = response.headers.get("content-length")
    if length and int(length) > MAX_DOCUMENT_BYTES:
        raise ValueError(f"Document exceeds {MAX_DOCUMENT_BYTES // (1024 * 1024)} MB limit")

    chunks = []
    size = 0
    for chunk in response.iter_content(chunk_size=64 * 1024):
        if not chunk:
            continue
        size += len(chunk)
        if size > MAX_DOCUMENT_BYTES:
            response.close()
            raise ValueError(f"Document exceeds {MAX_DOCUMENT_BYTES // (1024 * 1024)} MB limit")
        chunks.append(chunk)
    content = b"".join(chunks)
    content_type = response.headers.get("content-type", "").lower()
    status = response.status_code
    final_url = response.url
    response.close()

    html_source = ""
    if "pdf" in content_type or content.startswith(b"%PDF"):
        reader = PdfReader(BytesIO(content), strict=False)
        pages = reader.pages[:MAX_PDF_PAGES]
        text = "\n".join((page.extract_text() or "") for page in pages)
    else:
        encoding = response.encoding or "utf-8"
        html_source = content.decode(encoding, errors="replace")
        soup = BeautifulSoup(html_source, "html.parser")
        for node in soup(["script", "style", "noscript", "nav", "footer", "header"]):
            node.decompose()
        text = soup.get_text(" ", strip=True)
    return text[:MAX_TEXT_CHARS], final_url, content_type, status, html_source


def extract_official_reference_links(html_source: str, page_url: str) -> list[str]:
    """Keep outbound official-government links as references; never crawl them as aggregator content."""
    if not html_source:
        return []
    soup = BeautifulSoup(html_source, "html.parser")
    official_suffixes = (".gov.in", ".nic.in", ".ac.in", ".edu.in", ".bank.in")
    links: list[str] = []
    for anchor in soup.find_all("a", href=True):
        parsed = urlparse(urljoin(page_url, anchor["href"]))
        host = (parsed.hostname or "").lower().rstrip(".")
        if parsed.scheme != "https" or not any(host.endswith(suffix) for suffix in official_suffixes):
            continue
        if parsed.username or parsed.password or (parsed.port not in (None, 443)):
            continue
        url = urldefrag(parsed.geturl())[0]
        if url not in links:
            links.append(url)
        if len(links) >= 12:
            break
    return links


def discover_links(html_source: str, listing_url: str, allowed_host: str) -> dict[str, str]:
    # The listing text has already been downloaded once and checked against robots.txt.
    soup = BeautifulSoup(html_source, "html.parser")
    candidates: dict[str, str] = {}
    for anchor in soup.find_all("a", href=True):
        title = anchor.get_text(" ", strip=True)
        url = safe_link(listing_url, anchor["href"], allowed_host)
        if not url or not title or not KEYWORDS.search(title + " " + url):
            continue
        candidates[url] = title[:500]
        if len(candidates) >= MAX_LINKS_PER_SOURCE:
            break
    return candidates


def main() -> None:
    supabase_url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not supabase_url or not service_key:
        raise SystemExit(
            "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. "
            "Add both as GitHub Actions repository secrets; never commit them."
        )
    if not supabase_url.startswith("https://"):
        raise SystemExit("SUPABASE_URL must use HTTPS.")

    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    session = make_session()
    api = supabase_url + "/rest/v1"
    db_sources = rest(
        session, api, service_key, "GET",
        "/exam_source_registry",
        params={"select": "id,source_key,listing_url,allowed_host,authority_type,enabled"},
    ).json()
    by_key = {item["source_key"]: item for item in db_sources}
    deadline = time.monotonic() + RUN_BUDGET_SECONDS
    run_summary: list[dict[str, object]] = []

    for source in config.get("sources", []):
        if time.monotonic() >= deadline:
            run_summary.append({"source": source.get("key", "unknown"), "status": "skipped", "error": "run time budget reached"})
            continue
        source_key = source["key"]
        db = by_key.get(source_key)
        if not db or not db["enabled"]:
            run_summary.append({"source": source_key, "status": "skipped", "error": "not registered or disabled in Supabase"})
            continue

        source_id = db["id"]
        started = utc_now()
        seen = 0
        item_errors: list[str] = []
        try:
            configured_host = source["host"].lower().rstrip(".")
            registered_host = db["allowed_host"].lower().rstrip(".")
            configured_type = source.get("authority_type", "official")
            registered_type = db.get("authority_type", "official")
            if configured_type != registered_type:
                raise ValueError(
                    f"Configured source type {configured_type} does not match database registry {registered_type}"
                )
            if configured_host != registered_host:
                raise ValueError(
                    f"Configured host {configured_host} does not match database allowlist {registered_host}"
                )
            if not host_allowed(source["url"], configured_host):
                raise ValueError(f"Source URL is not HTTPS on its approved host: {source['url']}")
            registered_url = db["listing_url"].strip()
            if registered_url.rstrip("/") != source["url"].strip().rstrip("/"):
                raise ValueError(
                    f"Source URL mismatch: config has {source['url']}, "
                    f"Supabase registry has {registered_url}; reconcile before collecting."
                )

            # Fetch once. The same checked response is used for both text and link extraction.
            listing_text, listing_final_url, listing_type, listing_status, listing_html = fetch_document(
                session, source["url"], configured_host
            )
            candidates: dict[str, str] = {}
            if "html" in listing_type or "xml" in listing_type or not listing_type:
                candidates = discover_links(listing_html, listing_final_url, configured_host)
            if not candidates and KEYWORDS.search(listing_text[:6000]):
                # Some official portals expose the notice content directly on the landing page.
                candidates[listing_final_url] = source["name"] + " official notices listing"

            source_document_limit = int(source.get("max_documents_per_run", MAX_DOCUMENTS_PER_SOURCE))
            source_document_limit = max(1, min(source_document_limit, MAX_LINKS_PER_SOURCE))
            for url, title in list(candidates.items())[:source_document_limit]:
                if time.monotonic() >= deadline - 20:
                    item_errors.append("run time budget reached; remaining links deferred")
                    break
                try:
                    body, canonical, _content_type, _status, document_html = fetch_document(
                        session, url, configured_host
                    )
                    if not KEYWORDS.search(title + " " + body[:5000]):
                        continue
                    combined = (title + "\n" + body).strip()
                    digest = hashlib.sha256(combined.encode("utf-8", "ignore")).hexdigest()
                    existing = rest(
                        session, api, service_key, "GET",
                        "/exam_notice_candidates",
                        params={
                            "select": "id,content_hash,verification_status,publication_status",
                            "source_id": f"eq.{source_id}",
                            "canonical_url": f"eq.{canonical}",
                            "limit": "1",
                        },
                    ).json()
                    excerpt = body[:1200] if configured_type == "aggregator" else body[:6000]
                    if configured_type == "aggregator":
                        reference_links = extract_official_reference_links(document_html, canonical)
                        if reference_links:
                            excerpt += "\n\nOfficial destination links (open original notice):\n" + "\n".join(reference_links)
                    payload = {
                        "source_id": source_id,
                        "canonical_url": canonical,
                        "title": title[:500],
                        "notice_type": classify(title, body),
                        "exam_name": source["name"],
                        "extracted_dates": dates_in(body),
                        "source_excerpt": excerpt,
                        "content_hash": digest,
                        "confidence": 0.0,
                        "last_seen_at": utc_now(),
                    }
                    if existing and existing[0]["content_hash"] != digest:
                        # Old review metadata must not make changed content look reviewed.
                        payload["verification_status"] = "pending_review"
                        payload["reviewed_by"] = None
                        payload["reviewed_at"] = None
                        payload["review_note"] = None
                    rest(
                        session, api, service_key, "POST",
                        "/exam_notice_candidates",
                        params={"on_conflict": "source_id,canonical_url"},
                        json=payload,
                    )
                    seen += 1
                    time.sleep(0.2)
                except Exception as item_error:  # one bad notice must not stop its authority
                    item_errors.append(f"{url}: {str(item_error)[:350]}")

            now = utc_now()
            warning = "; ".join(item_errors[:5])[:1500] or None
            rest(
                session, api, service_key, "PATCH",
                "/exam_source_registry",
                params={"id": f"eq.{source_id}"},
                json={
                    "last_checked_at": now,
                    "last_success_at": now,
                    "last_http_status": listing_status,
                    "last_error": warning,
                },
            )
            rest(
                session, api, service_key, "POST", "/collector_runs",
                json={
                    "source_name": source["name"],
                    "authority_type": configured_type,
                    "status": "success" if seen else "empty",
                    "items_seen": seen,
                    "started_at": started,
                    "finished_at": now,
                    "error_message": warning,
                },
            )
            status_label = "partial" if item_errors else ("success" if seen else "empty")
            run_summary.append({
                "source": source_key, "status": status_label,
                "items_seen": seen, "listing_http_status": listing_status,
                "listing_url": listing_final_url, "item_errors": len(item_errors),
            })
        except Exception as error:
            message = str(error)[:1500]
            now = utc_now()
            rest(
                session, api, service_key, "PATCH",
                "/exam_source_registry",
                params={"id": f"eq.{source_id}"},
                json={"last_checked_at": now, "last_error": message},
            )
            rest(
                session, api, service_key, "POST", "/collector_runs",
                json={
                    "source_name": source["name"], "authority_type": configured_type,
                    "status": "failed", "items_seen": seen, "error_message": message,
                    "started_at": started, "finished_at": now,
                },
            )
            run_summary.append({"source": source_key, "status": "failed", "error": message})

    print(json.dumps({"sources": run_summary}, indent=2))
    successful = [item for item in run_summary if item["status"] in ("success", "partial", "empty")]
    if not successful:
        raise SystemExit("No official source completed successfully; inspect the per-source errors above.")


if __name__ == "__main__":
    main()
