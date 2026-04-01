"""
Analysis endpoint tests:
  POST /api/analyze               (raw code string)
  POST /api/analyze/from-upload   (uploadId from previous upload)
  GET  /api/analyses/me           (list user analyses)
"""
import sys, os, time
sys.path.insert(0, os.path.dirname(__file__))
from shared import *

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR   = os.path.dirname(SCRIPT_DIR)
ZIP_PATH   = os.path.join(ROOT_DIR, "Simple-ToDo-master.zip")

EMAIL = "qa_analysis_test@example.com"
PASS  = "TestPass123!"
NAME  = "QA Analysis User"

# Minimal Kotlin snippet that should trigger at least one finding
SAMPLE_KOTLIN = """
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import java.io.FileInputStream

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val fis = FileInputStream("/sdcard/secret.txt")
        val data = fis.read()
    }
}
""".strip()


def test_analyze_no_auth():
    section("POST /api/analyze — no auth")
    s, b = api("POST", "/analyze", body={"code": SAMPLE_KOTLIN})
    assert_true("no token → 401", s == 401, f"got {s}: {b}")


def test_analyze_missing_code(token):
    section("POST /api/analyze — missing code field")
    s, b = api("POST", "/analyze", body={}, token=token)
    assert_true("missing code → 400", s == 400, f"got {s}: {b}")


def test_analyze_raw_code(token):
    section("POST /api/analyze — raw Kotlin snippet")
    info("Sending sample Kotlin code to AI analysis (may take 10-30s) ...")
    t0 = time.time()
    s, b = api("POST", "/analyze", body={"code": SAMPLE_KOTLIN}, token=token)
    elapsed = time.time() - t0
    info(f"Completed in {elapsed:.1f}s")

    assert_status("analyze", s, 200)
    assert_true("success=true", b.get("success") is True, str(b))
    assert_key("analyze body", b, "analysis_id")
    assert_key("analyze body", b, "count")
    assert_key("analyze body", b, "results")
    assert_true("results is list", isinstance(b.get("results"), list), str(type(b.get("results"))))
    return b.get("analysis_id")


def test_list_analyses(token):
    section("GET /api/analyses/me")
    s, b = api("GET", "/analyses/me", token=token)
    assert_status("/analyses/me", s, 200)
    assert_true("success=true", b.get("success") is True, str(b))
    assert_key("/analyses/me body", b, "analyses")
    assert_true("analyses is list", isinstance(b.get("analyses"), list))
    count = len(b.get("analyses", []))
    info(f"{count} past analysis record(s) found")
    return b.get("analyses", [])


def test_analyze_from_upload(token):
    section("POST /api/analyze/from-upload")

    if not os.path.exists(ZIP_PATH):
        warn(f"Zip file missing, skipping from-upload test: {ZIP_PATH}")
        return None

    # Upload first
    info("Uploading zip for analysis ...")
    s, up = upload_zip(ZIP_PATH, token)
    if s != 200 or not up.get("success"):
        fail(f"Upload failed ({s}): {up}")
        return None

    upload_id    = up["uploadId"]
    project_name = up["projectName"]
    info(f"Uploaded: uploadId={upload_id}, projectName={project_name}")

    # Now analyze
    info("Starting analysis (AI is processing Kotlin files, ~30-120s) ...")
    t0 = time.time()
    s, b = api("POST", "/analyze/from-upload",
               body={"uploadId": upload_id, "projectName": project_name},
               token=token, timeout=300)  # 5 min — AI analysis of full project
    elapsed = time.time() - t0
    info(f"Analysis completed in {elapsed:.1f}s")

    assert_status("analyzeFromUpload", s, 200)
    assert_true("success=true", b.get("success") is True, str(b))
    assert_key("analyzeFromUpload body", b, "analysis_id")
    assert_key("analyzeFromUpload body", b, "count")
    assert_key("analyzeFromUpload body", b, "results")
    assert_true("results is list", isinstance(b.get("results"), list))

    count = b.get("count", 0)
    info(f"Found {count} risk(s) in {project_name}")

    # Spot-check first finding shape if any
    results = b.get("results", [])
    if results:
        first = results[0]
        assert_key("finding[0]", first, "keyword")
        assert_key("finding[0]", first, "category")
        assert_key("finding[0]", first, "hierarchy")
        assert_key("finding[0]", first, "report_structured")
        if first.get("report_structured"):
            rs = first["report_structured"]
            assert_key("report_structured", rs, "severity")
            assert_key("report_structured", rs, "detection")

    return b.get("analysis_id")


def test_analyses_no_auth():
    section("GET /api/analyses/me — no auth")
    s, _ = api("GET", "/analyses/me")
    assert_true("no token → 401", s == 401, f"got {s}")


if __name__ == "__main__":
    print(f"{BOLD}{'='*55}")
    print(" ANALYSIS TESTS")
    print(f"{'='*55}{RESET}")

    test_analyze_no_auth()
    test_analyses_no_auth()
    token = ensure_user(NAME, EMAIL, PASS)
    info(f"Authenticated as {EMAIL}")
    test_analyze_missing_code(token)
    test_analyze_raw_code(token)
    test_list_analyses(token)
    test_analyze_from_upload(token)

    sys.exit(0 if summary() else 1)
