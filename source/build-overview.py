# Builds overview.html from overview-template.html, embedding screenshots so the file is self-contained.
import base64, re, pathlib, sys
here = pathlib.Path(__file__).resolve().parent
html = (here / 'overview-template.html').read_text()
def img(m):
    data = (here / 'overview-img' / (m.group(1) + '.jpg')).read_bytes()
    return 'data:image/jpeg;base64,' + base64.b64encode(data).decode()
out = re.sub(r'\{\{IMG:([\w-]+)\}\}', img, html)
(here.parent / 'overview.html').write_text(out)
print('overview.html', len(out) // 1024, 'KB')
