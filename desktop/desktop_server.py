import http.server
import socketserver
import os
import sys
import subprocess
import threading
import webbrowser
import datetime

PORT = 4820
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RENDERER_DIR = os.path.join(BASE_DIR, "renderer")
DATA_DIR = os.path.join(BASE_DIR, "veri")
DATA_FILE = os.path.join(DATA_DIR, "erp_data.json")
os.makedirs(DATA_DIR, exist_ok=True)


class ERPHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=RENDERER_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, format, *args):
        pass

    def do_GET(self):
        if self.path == "/api/state":
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, "rb") as f:
                    self.wfile.write(f.read())
            else:
                self.wfile.write(b"null")
            return
        super().do_GET()

    def do_POST(self):
        if self.path == "/api/state":
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length)
            with open(DATA_FILE, "wb") as f:
                f.write(body)
            # Gunluk otomatik yedek
            stamp = datetime.date.today().isoformat()
            backup_path = os.path.join(DATA_DIR, f"yedek_{stamp}.json")
            with open(backup_path, "wb") as bf:
                bf.write(body)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"status":"ok"}')
            return
        self.send_response(404)
        self.end_headers()


def open_app_window(url):
    # Windows Edge/Chrome native --app pencere modu (adres cubuksuz masaustu penceresi)
    if sys.platform == "win32":
        candidates = [
            os.path.expandvars(r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"),
            os.path.expandvars(r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"),
            os.path.expandvars(r"%ProgramFiles%\Google\Chrome\Application\chrome.exe"),
            os.path.expandvars(r"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"),
            os.path.expandvars(r"%LocalAppData%\Google\Chrome\Application\chrome.exe"),
        ]
        for exe in candidates:
            if os.path.exists(exe):
                subprocess.Popen([exe, f"--app={url}", "--window-size=1400,900"])
                return
    elif sys.platform == "darwin":
        chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
        edge = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
        for exe in (chrome, edge):
            if os.path.exists(exe):
                subprocess.Popen([exe, f"--app={url}"])
                return
    webbrowser.open(url)


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), ERPHandler) as httpd:
        url = f"http://127.0.0.1:{PORT}/index.html?v={int(datetime.datetime.now().timestamp())}"
        print(f"TekstilERP Pro Masaustu Calisiyor: {url}")
        print(f"Verileriniz bu klasore kaydedilir: {DATA_FILE}")
        print("Kapatmak icin bu pencereyi kapatabilirsiniz.")
        threading.Timer(0.6, lambda: open_app_window(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
