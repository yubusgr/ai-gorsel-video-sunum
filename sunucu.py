"""Yerel sunum sunucusu: önbelleksiz (no-cache) http.server. SITEYI-AC.bat çalıştırır.
Kullanım: python sunucu.py [port]   (varsayılan 8840)"""
import http.server, os, sys, functools

class NoCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2',
                      '.webp': 'image/webp', '.mp4': 'video/mp4', '.json': 'application/json'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()
    def log_message(self, *a):
        pass

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8840
    root = os.path.dirname(os.path.abspath(__file__))
    handler = functools.partial(NoCache, directory=root)
    with http.server.ThreadingHTTPServer(('127.0.0.1', port), handler) as srv:
        print(f'Sunum: http://localhost:{port}/  (kapatmak icin bu pencereyi kapat)')
        srv.serve_forever()
