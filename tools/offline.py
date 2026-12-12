"""Make a self-contained HTML release from the GitHub Pages sources."""
from base64 import b64encode
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
TYPES = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
         '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
         '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'}
RESOURCE = re.compile(r"""(?:\.\./|\./)?assets/[\w./-]+\.(?:jpg|jpeg|png|webp|svg|woff2|ogg|mp3|wav)\b""")


def local(name):
    p = (ROOT / name).resolve()
    if not p.is_relative_to(ROOT) or not p.is_file():
        raise ValueError('Missing or invalid local asset ' + name)
    return p


def encode(p):
    return b64encode(p.read_bytes()).decode('ascii')


def data_uri(match):
    name = match.group()
    p = local(name[name.index('assets/'):])
    return 'data:' + TYPES[p.suffix] + ';base64,' + encode(p)


def contents(match):
    return local(match[1]).read_text(encoding='utf-8')


def build():
    html = local('index.html').read_text(encoding='utf-8')
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
                  lambda m: '<style>\n' + contents(m) + '</style>', html)
    html, count = re.subn(r'<script id="world" type="application/octet-stream" data-src="([^"]+)"></script>',
                          lambda m: '<script id="world" type="application/octet-stream">' +
                          encode(local(m[1])) + '</script>', html)
    if count != 1:
        raise ValueError('Expected one world data block')
    sources = []

    def gather(match):
        text = contents(match)
        if '</script' in text.lower():
            raise ValueError('Escape the closing script tag in ' + match[1])
        sources.append(text)
        return ''

    html = re.sub(r'<script defer src="([^"]+)"></script>', gather, html)
    if not sources or re.search(r'<script[^>]+src=|<link[^>]+stylesheet', html):
        raise ValueError('Unexpected script or stylesheet format in index.html')
    boot = '<script>(() => {\n' + '\n'.join(sources) + '\n})();</script>'
    html = html.replace('</body>', boot + '\n</body>', 1)
    html = RESOURCE.sub(data_uri, html)
    if re.search(r'''["'(](?:\.\./|\./)?(?:src|styles|assets)/''', html):
        raise ValueError('Unhandled external asset in offline document')
    dest = ROOT / 'dist' / 'index.html'
    dest.parent.mkdir(exist_ok=True)
    dest.write_bytes(html.encode('utf-8'))
    print('Wrote dist/index.html (%d bytes)' % dest.stat().st_size)


if __name__ == '__main__':
    build()
