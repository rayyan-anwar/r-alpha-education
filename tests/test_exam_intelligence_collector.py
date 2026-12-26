import importlib.util
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "exam_intelligence_collector.py"
SPEC = importlib.util.spec_from_file_location("exam_intelligence_collector", MODULE_PATH)
collector = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(collector)


class ExamCollectorTests(unittest.TestCase):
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


if __name__ == "__main__":
    unittest.main()
