"""
Upload endpoint tests:
  POST /api/upload  (multipart zip)
"""
import sys, os, time
sys.path.insert(0, os.path.dirname(__file__))
from shared import *

# The zip is one level up from qa-tests/
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR   = os.path.dirname(SCRIPT_DIR)
ZIP_PATH   = os.path.join(ROOT_DIR, "Simple-ToDo-master.zip")

EMAIL = "qa_upload_test@example.com"
PASS  = "TestPass123!"
NAME  = "QA Upload User"


def test_upload_unauthenticated():
    section("POST /api/upload — no auth")
    s, b = upload_zip(ZIP_PATH, token="")
    assert_true("no token → 401", s == 401, f"got {s}: {b}")


def test_upload_valid(token):
    section("POST /api/upload — valid zip")
    if not os.path.exists(ZIP_PATH):
        fail(f"Zip file missing: {ZIP_PATH}")
        return None

    info(f"Uploading {os.path.basename(ZIP_PATH)} ({os.path.getsize(ZIP_PATH)//1024} KB) ...")
    t0 = time.time()
    s, b = upload_zip(ZIP_PATH, token)
    elapsed = time.time() - t0

    assert_status("upload", s, 200)
    assert_true("success=true", b.get("success") is True, str(b))
    assert_key("upload body", b, "uploadId")
    assert_key("upload body", b, "projectName")
    assert_key("upload body", b, "kotlinFiles")
    assert_key("upload body", b, "kotlinCount")
    assert_key("upload body", b, "totalFiles")

    if b.get("kotlinCount") is not None:
        assert_true("kotlinCount > 0", b["kotlinCount"] > 0, f"{b['kotlinCount']} kotlin files")
    if b.get("totalFiles") is not None:
        assert_true("totalFiles > 0", b["totalFiles"] > 0, f"{b['totalFiles']} total files")

    info(f"Completed in {elapsed:.2f}s — {b.get('kotlinCount',0)} Kotlin / {b.get('totalFiles',0)} total")
    return b


def upload_with_mime(file_path, token, mime_type):
    """Like upload_zip but with a custom content-type so we can send non-zip files."""
    boundary = "----QATestBoundary9999"
    filename = os.path.basename(file_path)
    with open(file_path, "rb") as f:
        file_data = f.read()
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="zipFile"; filename="{filename}"\r\n'
        f"Content-Type: {mime_type}\r\n\r\n"
    ).encode() + file_data + f"\r\n--{boundary}--\r\n".encode()
    import urllib.request, urllib.error, json as _json
    url = BASE + "/upload"
    headers = {
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "Authorization": f"Bearer {token}",
    }
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status, _json.loads(resp.read())
    except urllib.error.HTTPError as e:
        try:
            return e.code, _json.loads(e.read())
        except Exception:
            return e.code, {"error": str(e)}


def test_upload_non_zip(token):
    section("POST /api/upload — non-zip file rejected")
    fake_path = os.path.join(SCRIPT_DIR, "_fake_test.txt")
    with open(fake_path, "w") as f:
        f.write("this is definitely not a zip file")
    try:
        # Send as text/plain — multer fileFilter should reject it (415)
        s1, b1 = upload_with_mime(fake_path, token, "text/plain")
        assert_true("text/plain → rejected (415 or 400)", s1 in (400, 415), f"got {s1}: {b1}")

        # Rename to .zip name but keep text content — backend magic-byte check should catch it (400)
        fake_zip = os.path.join(SCRIPT_DIR, "_fake_test.zip")
        with open(fake_zip, "w") as f:
            f.write("this is definitely not a zip file")
        try:
            s2, b2 = upload_with_mime(fake_zip, token, "application/zip")
            assert_true("fake zip content → 400", s2 == 400, f"got {s2}: {b2}")
        finally:
            if os.path.exists(fake_zip):
                os.remove(fake_zip)
    finally:
        if os.path.exists(fake_path):
            os.remove(fake_path)


if __name__ == "__main__":
    print(f"{BOLD}{'='*55}")
    print(" UPLOAD TESTS")
    print(f"{'='*55}{RESET}")

    test_upload_unauthenticated()
    token = ensure_user(NAME, EMAIL, PASS)
    info(f"Authenticated as {EMAIL}")
    result = test_upload_valid(token)
    test_upload_non_zip(token)

    passed = summary()
    # Export upload result for analysis tests
    if result:
        print(f"\n{CYAN}uploadId:{RESET} {result.get('uploadId')}")
        print(f"{CYAN}projectName:{RESET} {result.get('projectName')}")
    sys.exit(0 if passed else 1)
