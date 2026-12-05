"""
Veriq Local Web Server.
Serves interactive code review dashboards without external runtime requirements.
"""
import http.server
import socketserver
import threading
import webbrowser
from typing import Dict, Any
from veriq.web.dashboard import render_html_dashboard


class DashboardHandler(http.server.BaseHTTPRequestHandler):
    html_content: str = ""

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(self.html_content.encode("utf-8"))

    def log_message(self, format, *args):
        # Suppress noisy HTTP request logging in terminal
        pass


def serve_dashboard(report_data: Dict[str, Any], port: int = 8080, open_browser: bool = True):
    DashboardHandler.html_content = render_html_dashboard(report_data)

    # Allow port reuse
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", port), DashboardHandler) as httpd:
        url = f"http://localhost:{port}"
        print(f"\n[Veriq Dashboard] Serving live review report at {url}")
        print("Press Ctrl+C to stop server.\n")

        if open_browser:
            threading.Thread(target=lambda: webbrowser.open(url), daemon=True).start()

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nDashboard server stopped.")
