"""Static preview with the same public review-feed endpoint as deployment."""
import sys
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from api.reviews import handler

class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if urlsplit(self.path).path == '/api/reviews':
            return handler.do_GET(self)
        return super().do_GET()

if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', 5196), PreviewHandler).serve_forever()
