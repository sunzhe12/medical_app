"""Launch the local demo using only the Python standard library."""
import os
import http.client
import sys
import webbrowser
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

os.chdir(Path(__file__).resolve().parent / "web")
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".wasm":"application/wasm",
        ".js":"application/javascript", ".webmanifest":"application/manifest+json"}
    def end_headers(self):
        self.send_header("Cache-Control","no-cache")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        super().end_headers()

port = int(os.environ.get("MEDICAL_DEMO_PORT","8731"))
url=f"http://127.0.0.1:{port}/"
if "--no-open" not in sys.argv:
    # Reopen our running demo on a second double click. Do not trust a different local service.
    check = http.client.HTTPConnection("127.0.0.1",port,timeout=1)
    try:
        check.request("GET","/index.html")
        if check.getresponse().read(65536)==Path("index.html").read_bytes():
            webbrowser.open(url)
            sys.exit(0)
    except (OSError,http.client.HTTPException):
        pass
    finally:
        check.close()
with ThreadingHTTPServer(("127.0.0.1",port),Handler) as server:
    print(url, " - Ctrl+C to exit", flush=True)
    if "--no-open" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
