"""
Master test runner — runs all QA test modules in order.
Usage:  python qa-tests/run_all.py
"""
import sys, os, subprocess, time

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

SUITES = [
    ("AUTH",     os.path.join(SCRIPT_DIR, "test_auth.py")),
    ("PROFILE",  os.path.join(SCRIPT_DIR, "test_profile.py")),
    ("UPLOAD",   os.path.join(SCRIPT_DIR, "test_upload.py")),
    ("ANALYSIS", os.path.join(SCRIPT_DIR, "test_analysis.py")),
]

GREEN = "\033[92m"; RED = "\033[91m"; BOLD = "\033[1m"; RESET = "\033[0m"
CYAN  = "\033[96m"

def run_suite(name, path):
    print(f"\n{BOLD}{CYAN}{'━'*55}")
    print(f"  Running: {name}")
    print(f"{'━'*55}{RESET}")
    t0 = time.time()
    result = subprocess.run([sys.executable, path], capture_output=False)
    elapsed = time.time() - t0
    passed  = result.returncode == 0
    status  = f"{GREEN}PASSED{RESET}" if passed else f"{RED}FAILED{RESET}"
    print(f"\n  [{name}] {status} in {elapsed:.1f}s")
    return passed

if __name__ == "__main__":
    print(f"{BOLD}{'='*55}")
    print("  Android Quality Assurance — Full Test Suite")
    print(f"{'='*55}{RESET}")

    results = {}
    for name, path in SUITES:
        results[name] = run_suite(name, path)

    # Final summary
    print(f"\n{BOLD}{'='*55}")
    print("  FINAL RESULTS")
    print(f"{'='*55}{RESET}")
    all_passed = True
    for name, passed in results.items():
        icon  = f"{GREEN}✓{RESET}" if passed else f"{RED}✗{RESET}"
        label = f"{GREEN}PASS{RESET}" if passed else f"{RED}FAIL{RESET}"
        print(f"  {icon}  {name:<15} {label}")
        if not passed:
            all_passed = False

    print()
    if all_passed:
        print(f"{GREEN}{BOLD}  All suites passed! ✓{RESET}")
    else:
        print(f"{RED}{BOLD}  Some suites FAILED.{RESET}")
    sys.exit(0 if all_passed else 1)
