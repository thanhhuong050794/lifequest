"""Static preview; optionally mount a read-only Agent 1 domain checkout for integration."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8093)
parser.add_argument('--domain-root', type=Path, help='Directory containing Agent 1 web/js/domain and web/js/lib')
args = parser.parse_args()
root = Path(__file__).resolve().parents[2]

class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        request_path = unquote(urlsplit(path).path)
        if args.domain_root and request_path.startswith(('/js/domain/', '/js/lib/')):
            relative = request_path.removeprefix('/js/')
            candidate = (args.domain_root / relative).resolve()
            if candidate.is_relative_to(args.domain_root.resolve()):
                return str(candidate)
        return super().translate_path(path)

print(f'LifeQuest preview: http://127.0.0.1:{args.port}/?fixture=1#/', flush=True)
ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, directory=str(root))).serve_forever()
