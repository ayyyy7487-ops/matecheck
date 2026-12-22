import functools
import http.server
import os
import shutil
import socketserver
import subprocess
import sys
import threading
import time
import webbrowser

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
WWW_DIR = os.path.join(ROOT_DIR, 'www')


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def find_browser():
    candidates = [
        r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
        shutil.which('msedge'),
        shutil.which('chrome'),
        shutil.which('google-chrome'),
    ]
    for path in candidates:
        if path and os.path.exists(path):
            return path
    return None


def main():
    handler = functools.partial(QuietHandler, directory=WWW_DIR)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    url = f'http://127.0.0.1:{port}/index.html?pc=1'

    server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    server_thread.start()

    browser = find_browser()
    profile_dir = os.path.join(os.path.expanduser('~'), '.matecheck_desktop_profile')
    os.makedirs(profile_dir, exist_ok=True)

    if browser:
        proc = subprocess.Popen([
            browser,
            f'--app={url}',
            f'--user-data-dir={profile_dir}',
            '--window-size=1360,880',
            '--class=MateCheckDesktop'
        ])
        proc.wait()
    else:
        webbrowser.open(url)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass

    httpd.shutdown()


if __name__ == '__main__':
    main()
