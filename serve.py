"""Start a local-only server with byte range support for audio seeking."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, quote, unquote
from io import BytesIO
import json
import os
import re
import webbrowser

ROOT = Path(__file__).resolve().parent
ASSETS = {'music/deserve-you.m4a','index.html','style.css','cat.svg','levels.js','rooms.js','scenery.js',
          'themes.png','themes.js','focus.js','pet.js','studio.css','sound.js','player.js','library.js','lyrics.js',*(f'music/{i}.mp3' for i in range(4))}


COLLECTION = ROOT / 'music' / 'Monochrome'
AUDIO = {'.mp3', '.m4a', '.flac', '.wav', '.ogg', '.opus', '.aac'}


def library_files():
    if not COLLECTION.is_dir() or COLLECTION.is_symlink():
        return {}
    songs = {}
    for entry in sorted(COLLECTION.iterdir(), key=lambda path: path.name.casefold()):
        if entry.name.startswith('.') or entry.suffix.lower() not in AUDIO:
            continue
        if not entry.is_symlink() and entry.is_file():
            songs[entry.relative_to(ROOT).as_posix()] = entry
    return songs


class Station(SimpleHTTPRequestHandler):
    def guess_type(self, path):
        extension = Path(path).suffix.lower()
        return {'.m4a':'audio/mp4','.flac':'audio/flac','.opus':'audio/ogg'}.get(extension,super().guess_type(path))

    def send_head(self):
        name = unquote(urlsplit(self.path).path.lstrip('/')) or 'index.html'
        if name == 'music/opening.js':
            if (ROOT/name).is_file() and (ROOT/'music/deserve-you.m4a').is_file():
                return super().send_head()
            self.send_response(204)
            self.end_headers()
            return None
        if name == 'collection.json':
            records = []
            for key, path in library_files().items():
                artist, _, title = path.stem.rpartition(' - ')
                records.append(dict(src=quote(key), artist=artist or 'Monochrome',
                                    title=title or path.stem, seconds=1))
            data = json.dumps(records).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            return BytesIO(data)
        if name not in ASSETS and name not in library_files():
            self.send_error(404)
            return None
        header = self.headers.get('Range', '')
        if not header or Path(name).suffix.lower() not in AUDIO:
            return super().send_head()
        file = (ROOT / name).open('rb')
        size = os.fstat(file.fileno()).st_size
        match = re.fullmatch(r'bytes=(\d*)-(\d*)', header)
        if match and any(match.groups()):
            first,last = match.groups()
            start = int(first) if first else max(0, size-int(last))
            end = min(size-1,int(last)) if first and last else size-1
            if start <= end:
                self.send_response(206)
                self.send_header('Content-type',self.guess_type(name))
                self.send_header('Accept-Ranges','bytes')
                self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
                self.send_header('Content-Length',str(end-start+1))
                self.end_headers()
                file.seek(start)
                self.remaining = end-start+1
                return file
        file.close()
        self.send_response(416)
        self.send_header('Content-Range',f'bytes */{size}')
        self.end_headers()
        return None

    def copyfile(self, source, outputfile):
        if not hasattr(self,'remaining'):
            return super().copyfile(source,outputfile)
        while self.remaining:
            chunk = source.read(min(self.remaining,65536))
            if not chunk:
                break
            outputfile.write(chunk)
            self.remaining -= len(chunk)


if __name__ == '__main__':
    os.chdir(ROOT)
    # Prefer a stable origin so this browser can restore the timer and companion.
    try:
        server = ThreadingHTTPServer(('127.0.0.1',8765),Station)
    except OSError as error:
        import errno
        if error.errno != errno.EADDRINUSE:
            raise
        server = ThreadingHTTPServer(('127.0.0.1',0),Station)
    with server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(f'chip-3 is at {url}\nPress Control+C to stop.')
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
