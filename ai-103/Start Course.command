#!/usr/bin/env python3
"""Launch the local AI-103 course with an HTTP origin for embedded video."""
import errno
from functools import partial
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

ROOT = Path(__file__).resolve().parent
HOST, PORT = "127.0.0.1", 8765


class CourseFiles(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404, "No directory listing")

    def end_headers(self):
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, format, *args):
        pass


def existing_course():
    connection = HTTPConnection(HOST, PORT, timeout=2)
    try:
        expected = (ROOT / "index.html").read_bytes()
        connection.request("GET", "/index.html")
        response = connection.getresponse()
        return response.status == 200 and response.read(len(expected) + 1) == expected
    except (HTTPException, OSError):
        return False
    finally:
        connection.close()


def open_library(port):
    url = f"http://localhost:{port}/#library"
    print("AI-103 videos and resources", url, flush=True)
    webbrowser.open(url)


def main():
    handler = partial(CourseFiles, directory=str(ROOT))
    try:
        server = ThreadingHTTPServer((HOST, PORT), handler)
    except OSError as exc:
        if exc.errno != errno.EADDRINUSE:
            raise
        if existing_course():
            open_library(PORT)
            return
        print("Port 8765 is busy. Using another local port with separate browser storage.")
        server = ThreadingHTTPServer((HOST, 0), handler)
    with server:
        open_library(server.server_port)
        print("Leave this window open while studying. Press Control+C to stop.")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nCourse server stopped.")


if __name__ == "__main__":
    main()
