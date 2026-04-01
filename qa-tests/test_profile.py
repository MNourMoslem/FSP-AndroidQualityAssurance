"""
Profile endpoint tests:
  GET  /auth/profile
  PUT  /auth/profile
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from shared import *

EMAIL = "qa_profile_test@example.com"
PASS  = "TestPass123!"
NAME  = "QA Profile User"


def test_get_profile(token):
    section("GET /auth/profile")

    # Without token → 401
    s, b = api("GET", "/auth/profile")
    assert_true("no token → 401", s == 401, f"got {s}")

    # With token → 200, has user
    s, b = api("GET", "/auth/profile", token=token)
    assert_status("get profile", s, 200)
    assert_key("profile body", b, "user")
    assert_true("user has name", "name" in b.get("user", {}))
    assert_true("user has email", "email" in b.get("user", {}))
    assert_true("user has id", "id" in b.get("user", {}))
    assert_eq("user.email", b.get("user", {}).get("email"), EMAIL)


def test_update_profile(token):
    section("PUT /auth/profile")

    # Without token → 401
    s, b = api("PUT", "/auth/profile", body={"name": "New Name"})
    assert_true("no token → 401", s == 401, f"got {s}")

    # Empty name → 400
    s, b = api("PUT", "/auth/profile", body={"name": ""}, token=token)
    assert_true("empty name → 400", s == 400, f"got {s}")

    # Short name → 400
    s, b = api("PUT", "/auth/profile", body={"name": "A"}, token=token)
    assert_true("short name → 400", s == 400, f"got {s}")

    # Valid update
    new_name = "Updated Profile Name"
    s, b = api("PUT", "/auth/profile", body={"name": new_name}, token=token)
    assert_status("update profile", s, 200)
    assert_key("update body", b, "user")
    assert_eq("updated name", b.get("user", {}).get("name"), new_name)
    assert_eq("email unchanged", b.get("user", {}).get("email"), EMAIL)

    # Verify with GET
    s, b = api("GET", "/auth/profile", token=token)
    assert_status("verify get after update", s, 200)
    assert_eq("name persisted", b.get("user", {}).get("name"), new_name)

    # Restore original name
    s, b = api("PUT", "/auth/profile", body={"name": NAME}, token=token)
    assert_status("restore name", s, 200)
    assert_eq("name restored", b.get("user", {}).get("name"), NAME)


if __name__ == "__main__":
    print(f"{BOLD}{'='*55}")
    print(" PROFILE TESTS")
    print(f"{'='*55}{RESET}")

    token = ensure_user(NAME, EMAIL, PASS)
    info(f"Authenticated as {EMAIL}")

    test_get_profile(token)
    test_update_profile(token)

    sys.exit(0 if summary() else 1)
