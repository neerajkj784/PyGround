"""Start a guest practice server on this computer. Optional offline science pack."""
import argparse
import os
import sys
import hashlib
import http.server
import json
import pathlib
import shutil
import subprocess
import tempfile
import urllib.request
import webbrowser

ROOT = pathlib.Path(__file__).resolve().parents[1]
CACHE = ROOT / ".pyground-science"


def science(workers):
    runtime = workers / "runtime-v0.27.7"
    packages = json.loads((runtime / "pyodide-lock.json").read_text(encoding="utf8"))["packages"]
    CACHE.mkdir(exist_ok=True)
    seen = set()

    def install(key):
        if key in seen:
            return
        seen.add(key)
        entry = packages[key]
        for dep in entry["depends"]:
            install(dep)
        name = entry["file_name"]
        assert pathlib.Path(name).name == name
        path = CACHE / name
        if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]:
            print("Preparing", name, flush=True)
            with urllib.request.urlopen("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/" + name, timeout=90) as stream:
                payload = stream.read()
            if hashlib.sha256(payload).hexdigest() != entry["sha256"]:
                raise ValueError("Package checksum mismatch for " + name)
            path.write_bytes(payload)
        shutil.copyfile(path, runtime / name)

    install("pandas")
    install("scikit-learn")
    # Reuse the exact Pyodide runtime bundled with the core worker.
    core = (workers / "python-worker.js").read_text(encoding="utf8")
    prefix, marker, _ = core.rpartition("(async () => {")
    if not marker or "loadPyodide" not in prefix:
        raise RuntimeError("Unexpected core worker format")
    worker = workers / "science-worker.js"
    body = worker.read_text(encoding="utf8").split("\n", 1)[1]
    body = body.replace("loadPyodide()", 'loadPyodide({indexURL:new URL("./runtime-v0.27.7/",self.location.href).href})')
    worker.write_text(prefix + body, encoding="utf8")
    print("Offline science pack ready.", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--science", action="store_true", help="Cache scientific packages on first use")
    parser.add_argument("--port", type=int, default=8770)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--prepare-only", action="store_true")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="pyground-") as directory:
        site = pathlib.Path(directory)
        for name in ["index.html", "account.html", "reset-password.html"]:
            shutil.copyfile(ROOT / name, site / name)
        for name in ["src", "curriculum"]:
            shutil.copytree(ROOT / name, site / name)
        if args.science:
            science(site / "src/workers")
        if shutil.which("node"):
            subprocess.run(["node", "tools/build.cjs", directory], cwd=ROOT, check=True, env={**os.environ,"PYGROUND_PYTHON":sys.executable})
        else:
            from applied import materialize
            materialize(site / "curriculum")
        if args.prepare_only:
            return

        class Site(http.server.SimpleHTTPRequestHandler):
            def __init__(self, *a, **kw):
                super().__init__(*a, directory=directory, **kw)
            def end_headers(self):
                self.send_header("Cache-Control", "no-cache")
                self.send_header("X-Content-Type-Options", "nosniff")
                self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
                self.send_header("X-Frame-Options", "SAMEORIGIN")
                super().end_headers()

        class LocalServer(http.server.ThreadingHTTPServer):
            request_queue_size = 64

        with LocalServer(("127.0.0.1", args.port), Site) as server:
            url = "http://127.0.0.1:%d/" % server.server_port
            print("Open", url, "and press Ctrl+C here to stop.", flush=True)
            if not args.no_browser:
                webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
