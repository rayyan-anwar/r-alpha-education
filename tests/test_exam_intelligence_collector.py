import importlib.util
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "exam_intelligence_collector.py"
SPEC = importlib.util.spec_from_file_location("exam_intelligence_collector", MODULE_PATH)
collector = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(collector)


class ExamCollectorTests(unittest.TestCase):
    def test_redirect_to_external_host_is_rejected_before_following(self):
        class Response:
            status_code = 302
            url = "https://upsc.gov.in/start"
            headers = {"location": "https://attacker.example/collect"}
            def close(self):
                pass

        class Session:
            calls = []
            def get(self, url, **kwargs):
                self.calls.append(url)
                return Response()

        session = Session()
        with self.assertRaises(ValueError):
            collector.get_within_authority(
                session, "https://upsc.gov.in/start", "upsc.gov.in", (1, 1)
            )
        self.assertEqual(session.calls, ["https://upsc.gov.in/start"])

    def test_redirect_within_authority_is_followed(self):
        class Response:
            def __init__(self, status_code, url, headers=None):
                self.status_code = status_code
                self.url = url
                self.headers = headers or {}
            @property
            def is_redirect(self):
                return self.status_code in (301, 302, 303, 307, 308) and "location" in self.headers
            def close(self):
                pass

        class Session:
            def __init__(self):
                self.calls = []
            def get(self, url, **kwargs):
                self.calls.append(url)
                if len(self.calls) == 1:
                    return Response(301, url, {"location": "/calendar"})
                return Response(200, url)

        session = Session()
        response = collector.get_within_authority(
            session, "https://upsc.gov.in/start", "upsc.gov.in", (1, 1)
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(session.calls, [
            "https://upsc.gov.in/start",
            "https://upsc.gov.in/calendar",
        ])

    def test_host_allowlist_accepts_authority_subdomains(self):
        self.assertTrue(collector.host_allowed("https://www.upsc.gov.in/exam", "upsc.gov.in"))
        self.assertTrue(collector.host_allowed("https://opportunities.rbi.org.in/", "rbi.org.in"))

    def test_host_allowlist_rejects_lookalike_domains_and_http(self):
        self.assertFalse(collector.host_allowed("https://upsc.gov.in.attacker.example/", "upsc.gov.in"))
        self.assertFalse(collector.host_allowed("http://upsc.gov.in/", "upsc.gov.in"))
        self.assertFalse(collector.host_allowed("https://upsc.gov.in:8443/", "upsc.gov.in"))

    def test_safe_link_rejects_external_and_non_web_links(self):
        self.assertIsNone(collector.safe_link("https://upsc.gov.in/", "https://evil.example/exam", "upsc.gov.in"))
        self.assertIsNone(collector.safe_link("https://upsc.gov.in/", "javascript:alert(1)", "upsc.gov.in"))
        self.assertIsNone(collector.safe_link("https://upsc.gov.in/", "/files/notice.xlsx", "upsc.gov.in"))

    def test_safe_link_keeps_official_pdf(self):
        self.assertEqual(
            collector.safe_link("https://upsc.gov.in/notices/", "../files/exam-notice.pdf", "upsc.gov.in"),
            "https://upsc.gov.in/files/exam-notice.pdf",
        )

    def test_link_discovery_reads_html_not_plain_text(self):
        html = """
        <html><body>
          <a href="/notice/exam-calendar-2027.pdf">Examination Calendar 2027</a>
          <a href="https://other.example/result">Official Result</a>
          <a href="/about">About</a>
        </body></html>
        """
        links = collector.discover_links(html, "https://upsc.gov.in/", "upsc.gov.in")
        self.assertEqual(list(links), ["https://upsc.gov.in/notice/exam-calendar-2027.pdf"])

    def test_dates_are_explicitly_unverified(self):
        dates = collector.dates_in("The examination is on 15 January 2027 and the notice was issued 02/12/2026.")
        self.assertGreaterEqual(len(dates), 2)
        self.assertTrue(all(item["status"] == "unverified" for item in dates))

    def test_notice_classification(self):
        self.assertEqual(collector.classify("SSC admit card download", ""), "admit_card")
        self.assertEqual(collector.classify("Provisional answer key", ""), "answer_key")
        self.assertEqual(collector.classify("Final result", ""), "result")

    def test_aggregator_categories_are_classified(self):
        self.assertEqual(collector.classify("National Scholarship application", ""), "scholarship")
        self.assertEqual(collector.classify("University admission counselling", ""), "admission")
        self.assertEqual(collector.classify("SSC exam syllabus", ""), "syllabus")
        self.assertEqual(collector.classify("NEET UG examination", ""), "entrance_exam")
        self.assertEqual(collector.classify("UP Board Class 12 timetable", ""), "board_exam")

    def test_aggregator_official_links_are_preserved_as_references(self):
        html = """<a href="https://upsc.gov.in/exam">UPSC</a>
        <a href="https://nta.ac.in/">NTA</a>
        <a href="https://fake.gov.in.attacker.example/">Fake</a>
        <a href="http://ssc.gov.in/">Insecure</a>
        <a href="https://example.com/">External</a>"""
        links = collector.extract_official_reference_links(html, "https://www.sarkariresult.com/notice")
        self.assertEqual(links, ["https://upsc.gov.in/exam", "https://nta.ac.in/"])


if __name__ == "__main__":
    unittest.main()
