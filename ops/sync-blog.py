"""Copy the published journal from a Git commit without replacing the card homepages."""
from pathlib import Path
import re
from subprocess import check_output
import sys
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1]
if not (root / 'dist/assets/home.css').is_file() or len(sys.argv) != 2:
    sys.exit('Usage on codex/card: python3 ops/sync-blog.py origin/main')


def git(*args):
    return check_output(['git', *args], cwd=root)


if git('status', '--porcelain', '--', 'dist'):
    sys.exit('Commit or stash local dist changes before syncing.')

commit = git('rev-parse', '--verify', '--end-of-options', sys.argv[1] + '^{commit}').decode().strip()


def read(path):
    return git('show', f'{commit}:dist/{path}')


sitemap = read('sitemap.xml').decode()
base = 'https://initlife.com/'
files = {}
for loc in ElementTree.fromstring(sitemap).iterfind('.//{*}loc'):
    url = loc.text
    if not url.startswith(base) or '..' in url or url.startswith(base + '/'):
        sys.exit(f'Unexpected sitemap location: {url}')
    path = url[len(base):]
    if path in ('privacy.html', 'terms.html'):
        continue
    if path in ('', 'en/'):
        html = read(path + 'index.html').decode()
        if 'class="feed"' not in html:
            sys.exit('Expected a journal homepage')
        html = re.sub(r'https://initlife\.com/(?:en/)?(?=")', r'\g<0>journal.html', html)
        path += 'journal.html'
        sitemap = sitemap.replace('</urlset>', f'  <url><loc>{base}{path}</loc></url>\n</urlset>')
    else:
        if not re.fullmatch(r'(en/)?[\w-]+\.html', path) or path.endswith('index.html'):
            sys.exit(f'Unexpected page: {path}')
        html = read(path).decode()
    files[path] = re.sub(r'/assets/site\.js\?v=[\w-]+', '/assets/site.js?v=card-blog1', html).encode()

for path in ('assets/card.css', 'assets/desk.webp'):
    files[path] = read(path)
files['sitemap.xml'] = sitemap.encode()
for path, data in files.items():
    (root / 'dist' / path).write_bytes(data)
print(f'Copied {len(files)} files from {commit[:7]}. Check new assets and removed URLs before release.')
