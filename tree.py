import os
import sys
import optparse
import optparse
from pathlib import Path

# Force UTF-8 on Windows so box-drawing chars print correctly
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def print_tree(directory, prefix = "", ignore_dirs = None, no_files : bool = False):
    if os.path.isfile(directory):
        raise FileExistsError(f"directory should not be a file but a folder, got {directory}")

    if not os.path.isdir(directory):
        raise FileNotFoundError("Folder does not exist")

    
    path = Path(directory)
    if not path.is_dir():
        return
        
    entries = sorted(list(path.iterdir()), key=lambda x: (not x.is_dir(), x.name))
    entries = [e for e in entries if e.name not in ignore_dirs]
    
    for i, entry in enumerate(entries):
        is_last = (i == len(entries) - 1)
        connector = "└── " if is_last else "├── "
        
        if entry.is_dir():
            print(f"{prefix}{connector}{entry.name}/")
            extension = "    " if is_last else "│   "
            print_tree(entry, prefix + extension, ignore_dirs, no_files)
        elif not no_files:
            print(f"{prefix}{connector}{entry.name}")
    pass

def parse_ignore_dirs(option, opt_str, value, parser):
    if value:
        parser.values.ignore_dirs = set([d.strip() for d in value.split(",") if d.strip()])
    else:
        parser.values.ignore_dirs = None

if __name__ == "__main__":
    dir = os.getcwd()

    parser = optparse.OptionParser()
    parser.add_option("-d", "--dir", dest="directory", default=None, metavar="DIR", help="Sets the directory where the tree going to start from")
    parser.add_option("--no-files", dest='no_files', action="store_true", default=False, help="Excludes files from the tree and only prints folders")
    parser.add_option("--ignore-dirs", dest='ignore_dirs', type="string", action="callback", callback=parse_ignore_dirs,
                      default=None, metavar="LIST[DIR]", help="Comma-separated list of directories to ignore")

    opts, args = parser.parse_args()

    ignore_dirs = opts.ignore_dirs or {
        ".git", "__pycache__", ".idea", ".vscode", "node_modules",
        "vendor", "dist", "build", ".mypy_cache", ".pytest_cache",
    }

    print_tree(opts.directory or ".", ignore_dirs=ignore_dirs, no_files=opts.no_files)
