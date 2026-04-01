"""
Shared utilities for all QA test scripts.
"""
import json
import os
import sys
import time
import urllib.request
import urllib.error

BASE = "http://localhost:3000/api"

# ── ANSI colours ──────────────────────────────────────────────────────────────
GREEN  = "\033[92m"
RED    = "\033[91m"
YELLOW = "\033[93m"
CYAN   = "\033[96m"
BOLD   = "\033[1m"
RESET  = "\033[0m"

def ok(msg):   print(f"  {GREEN}✓{RESET} {msg}")
def fail(msg): print(f"  {RED}✗{RESET} {msg}")
def info(msg): print(f"  {CYAN}→{RESET} {msg}")
def warn(msg): print(f"  {YELLOW}!{RESET} {msg}")
def section(title): print(f"\n{BOLD}{CYAN}{'─'*55}{RESET}\n{BOLD} {title}{RESET}\n{'─'*55}")

# ── HTTP helpers ──────────────────────────────────────────────────────────────
def api(method, path, body=None, token=None, timeout=30):
    url = BASE + path
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read())
        except Exception:
            return e.code, {"error": str(e)}
    except Exception as e:
        return 0, {"error": str(e)}


def upload_zip(zip_path, token):
    """Multipart POST /api/upload with a zip file. Returns (status, body)."""
    if not os.path.exists(zip_path):
        return 0, {"error": f"Zip file not found: {zip_path}"}

    boundary = "----QATestBoundary7654321"
    filename = os.path.basename(zip_path)
    with open(zip_path, "rb") as f:
        file_data = f.read()

    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="zipFile"; filename="{filename}"\r\n'
        f"Content-Type: application/zip\r\n\r\n"
    ).encode() + file_data + f"\r\n--{boundary}--\r\n".encode()

    url = BASE + "/upload"
    headers = {
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "Authorization": f"Bearer {token}",
    }
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    try:
        t0 = time.time()
        with urllib.request.urlopen(req, timeout=120) as resp:
            elapsed = time.time() - t0
            result = json.loads(resp.read())
            return resp.status, result
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read())
        except Exception:
            return e.code, {"error": str(e)}
    except Exception as e:
        return 0, {"error": str(e)}


# ── Auth helpers ──────────────────────────────────────────────────────────────
def register(name, email, password):
    return api("POST", "/auth/register", {"name": name, "email": email, "password": password})

def login(email, password):
    return api("POST", "/auth/login", {"email": email, "password": password})

def ensure_user(name, email, password):
    """Register or login, returning accessToken. Exits on failure."""
    status, body = register(name, email, password)
    if status in (200, 201) and body.get("success"):
        return body["accessToken"]
    # Already exists — try login
    status, body = login(email, password)
    if status == 200 and body.get("success"):
        return body["accessToken"]
    print(f"{RED}FATAL: Cannot authenticate ({status}): {body}{RESET}")
    sys.exit(1)


# ── Assertion helpers ─────────────────────────────────────────────────────────
_passed = 0
_failed = 0

def assert_eq(label, actual, expected):
    global _passed, _failed
    if actual == expected:
        ok(f"{label}: {actual}")
        _passed += 1
    else:
        fail(f"{label}: expected {expected!r}, got {actual!r}")
        _failed += 1

def assert_status(label, actual_status, expected_status):
    assert_eq(f"[{label}] status", actual_status, expected_status)

def assert_true(label, value, detail=""):
    global _passed, _failed
    if value:
        ok(f"{label}" + (f" ({detail})" if detail else ""))
        _passed += 1
    else:
        fail(f"{label}" + (f" — {detail}" if detail else ""))
        _failed += 1

def assert_key(label, body, key):
    assert_true(f"{label}: has '{key}'", key in body, str(body.get(key, "MISSING")))

def summary():
    total = _passed + _failed
    print(f"\n{'─'*55}")
    if _failed == 0:
        print(f"{GREEN}{BOLD}All {total} checks passed.{RESET}")
    else:
        print(f"{RED}{BOLD}{_failed}/{total} checks FAILED.{RESET}")
    print(f"{'─'*55}")
    return _failed == 0
