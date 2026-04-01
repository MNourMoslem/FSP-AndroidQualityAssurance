"""
Auth endpoint tests:
  POST /auth/register
  POST /auth/login
  GET  /auth/me
  POST /auth/refresh
  POST /auth/logout
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shared import *

EMAIL = "qa_auth_test@example.com"
PASS  = "TestPass123!"
NAME  = "QA Auth User"

WRONG_PASS  = "WrongPass999!"
WEAK_PASS   = "short"
BAD_EMAIL   = "not-an-email"


def test_register():
    section("POST /auth/register")

    # --- Valid registration (or already-exists is OK) ---
    status, body = register(NAME, EMAIL, PASS)
    if status == 409:
        warn("User already exists — skipping duplicate check, will re-use in login tests.")
        assert_true("register or already-exists", True)
    else:
        assert_status("valid registration", status, 201)
        assert_key("register body", body, "accessToken")
        assert_key("register body", body, "refreshToken")
        assert_key("register body", body, "user")

    # --- Missing fields ---
    s, b = register("", EMAIL, PASS)
    assert_true("empty name → 400", s == 400, f"got {s}")

    # --- Bad email ---
    s, b = register(NAME, BAD_EMAIL, PASS)
    assert_true("bad email → 400", s == 400, f"got {s}")

    # --- Weak password ---
    s, b = register(NAME, "weakpass@example.com", WEAK_PASS)
    assert_true("weak password → 400", s == 400, f"got {s}")


def test_login():
    section("POST /auth/login")

    # --- Valid login ---
    status, body = login(EMAIL, PASS)
    assert_status("valid login", status, 200)
    assert_true("success=true", body.get("success") is True)
    assert_key("login body", body, "accessToken")
    assert_key("login body", body, "refreshToken")
    return body.get("accessToken"), body.get("refreshToken")


def test_wrong_password():
    section("POST /auth/login — wrong password")
    s, b = login(EMAIL, WRONG_PASS)
    assert_true("wrong password → 401", s == 401, f"got {s}: {b}")


def test_me(token):
    section("GET /auth/me")
    s, b = api("GET", "/auth/me", token=token)
    assert_status("/auth/me with token", s, 200)
    assert_true("success=true", b.get("success") is True)
    assert_key("/auth/me body", b, "user")
    if "user" in b:
        assert_true("user.email matches", b["user"].get("email") == EMAIL, b["user"].get("email"))

    # Without token → 401
    s2, _ = api("GET", "/auth/me")
    assert_true("/auth/me without token → 401", s2 == 401, f"got {s2}")


def test_refresh(refresh_token):
    section("POST /auth/refresh")
    s, b = api("POST", "/auth/refresh", body={"refreshToken": refresh_token})
    assert_status("valid refresh", s, 200)
    assert_key("refresh body", b, "accessToken")

    # Bad token
    s2, _ = api("POST", "/auth/refresh", body={"refreshToken": "garbage.token.here"})
    assert_true("bad refresh token → 401", s2 == 401, f"got {s2}")


def test_logout(token, refresh_token):
    section("POST /auth/logout")
    s, b = api("POST", "/auth/logout", body={"refreshToken": refresh_token}, token=token)
    assert_true("logout → 200 or 204", s in (200, 204), f"got {s}: {b}")


if __name__ == "__main__":
    print(f"{BOLD}{'='*55}")
    print(" AUTH TESTS")
    print(f"{'='*55}{RESET}")

    test_register()
    access, refresh = test_login()
    test_wrong_password()
    test_me(access)
    test_refresh(refresh)
    test_logout(access, refresh)
    sys.exit(0 if summary() else 1)
