from html.parser import HTMLParser
from pathlib import Path
from html import escape

root = Path(__file__).resolve().parents[1]
source = root / 'public/materials/source.html'
target = root / 'public/materials/content.html'

class Extractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.depth = 0
        self.active = False
        self.skip = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if not self.active and tag == 'div' and 'doc-content' in attributes.get('class', ''):
            self.active = True
            self.depth = 1
            return
        if not self.active:
            return
        if tag in ('script', 'style', 'iframe'):
            self.skip += 1
        if self.skip:
            return
        if tag == 'div':
            self.depth += 1
        allowed = {'href', 'src', 'alt', 'title', 'id', 'colspan', 'rowspan', 'start'}
        clean = []
        for key, value in attrs:
            if key not in allowed or value is None:
                continue
            if key in ('href', 'src') and not (value.startswith(('./Учебный материал - master_files/', 'https://', 'http://', '#'))):
                continue
            clean.append(f' {key}="{escape(value, quote=True)}"')
        if tag in ('p', 'h1', 'h2', 'h3', 'h4', 'span', 'div', 'ol', 'ul', 'li', 'a', 'img', 'br', 'table', 'tbody', 'thead', 'tr', 'td', 'th', 'strong', 'em', 'sup', 'sub', 'hr'):
            self.parts.append(f'<{tag}{"".join(clean)}>')

    def handle_endtag(self, tag):
        if not self.active:
            return
        if self.skip:
            if tag in ('script', 'style', 'iframe'):
                self.skip -= 1
            return
        if tag == 'div':
            self.depth -= 1
            if self.depth == 0:
                self.active = False
                return
        if tag in ('p', 'h1', 'h2', 'h3', 'h4', 'span', 'div', 'ol', 'ul', 'li', 'a', 'table', 'tbody', 'thead', 'tr', 'td', 'th', 'strong', 'em', 'sup', 'sub'):
            self.parts.append(f'</{tag}>')

    def handle_data(self, data):
        if self.active and not self.skip:
            self.parts.append(escape(data))

    def handle_entityref(self, name):
        if self.active and not self.skip:
            self.parts.append(f'&{name};')

    def handle_charref(self, name):
        if self.active and not self.skip:
            self.parts.append(f'&#{name};')

parser = Extractor()
parser.feed(source.read_text(encoding='utf-8'))
target.write_text(''.join(parser.parts), encoding='utf-8')
source.unlink()
print(f'Extracted {len(parser.parts)} fragments, {target.stat().st_size} bytes')
