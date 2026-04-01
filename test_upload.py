"""
End-to-end upload test:
  1. Register (or log in if account already exists)
  2. Upload Simple-ToDo-master.zip
  3. Print the server response
  4. Run tree.py and show the uploads folder
"""

import os
import sys
import json
import time
import subprocess
import urllib.request
import urllib.error

BASE = "http://localhost:3000/api"
ZIP_PATH = os.path.join(os.path.dirname(__file__), "Simple-ToDo-master.zip")

TEST_EMAIL = "testupload@example.com"
TEST_PASS  = "TestPass123!"
TEST_NAME  = "Test Upload"


def api(method, path, body=None, token=None, content_type="application/json"):
    url = BASE + path
    data = json.dumps(body).encode() if body else None
    headers = {"Content-Type": content_type}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())


def get_token():
    print("[1] Registering test user...")
    status, body = api("POST", "/auth/register", {
        "name": TEST_NAME, "email": TEST_EMAIL, "password": TEST_PASS
    })
    if status in (200, 201) and body.get("success"):
        print(f"    Registered OK. Token acquired.")
        return body["accessToken"]

    print(f"    Register returned {status}: {body.get('error','?')} — trying login...")
    status, body = api("POST", "/auth/login", {
        "email": TEST_EMAIL, "password": TEST_PASS
    })
    if status == 200 and body.get("success"):
        print(f"    Login OK. Token acquired.")
        return body["accessToken"]

    print(f"    Login also failed ({status}): {body}")
    sys.exit(1)


def upload_zip(token):
    print(f"\n[2] Uploading {ZIP_PATH} ...")
    if not os.path.exists(ZIP_PATH):
        print("    ERROR: zip file not found at", ZIP_PATH)
        sys.exit(1)

    boundary = "----PythonBoundary1234567890"
    filename = os.path.basename(ZIP_PATH)

    with open(ZIP_PATH, "rb") as f:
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
        start = time.time()
        with urllib.request.urlopen(req, timeout=120) as resp:
            elapsed = time.time() - start
            result = json.loads(resp.read())
            print(f"    HTTP {resp.status} in {elapsed:.2f}s")
            print(f"    Response:\n{json.dumps(result, indent=4, ensure_ascii=False)}")
            return result
    except urllib.error.HTTPError as e:
        body_str = e.read().decode(errors="replace")
        print(f"    HTTP ERROR {e.code}: {body_str}")
        sys.exit(1)


def show_tree():
    print("\n[3] Current uploads folder (via tree.py):\n")
    tree_py = os.path.join(os.path.dirname(__file__), "tree.py")
    result = subprocess.run(
        [sys.executable, tree_py, "--dir",
         os.path.join(os.path.dirname(__file__), "uploads")],
        capture_output=True, text=True, encoding="utf-8", errors="replace"
    )
    if result.stdout:
        print(result.stdout)
    if result.stderr:
        print("TREE STDERR:", result.stderr)


if __name__ == "__main__":
    token = get_token()
    upload_zip(token)
    show_tree()
