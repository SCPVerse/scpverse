# The stories of "There Is No Antimemetics Division", from the pages of the SCP Wiki to our reader, word for word.
# Run from site/:  python -I tools/build-tale.py <folder with the saved pages, <slug>.html>
# It writes one file per story in src/tales/antimemetics/ (only marks of the list below, no script, no style, no picture from
# outside) and src/tales/antimemetics/index.json with the title and the count of words. A mark it does not know stops it, so nothing is lost
# in silence. tools/check/tale-text.cjs proves the result against the same pages.
import json, os, re, sys
from html import escape, unescape
from html.parser import HTMLParser

SLUGS = '''we-need-to-talk-about-fifty-five introductory-antimemetics unforgettable-that-s-what-you-are case-colourless-green
your-last-first-day where-have-you-been-all-my-life fresh-hell ojai immemorial case-hate-red ara-orun unthreaded the-wild-light
blood-brain tombstone champions-of-nothing'''.split()
OUT = 'src/tales/antimemetics'
WIKI = 'https://scp-wiki.wikidot.com'
VOID = {'br', 'img', 'hr', 'input', 'meta', 'link'}
KEEP = {'p', 'em', 'strong', 'blockquote', 'ul', 'ol', 'li', 'sup'}
# Three embedded pages hold one drawn character each and no word: a full block, 180 or 360 px tall, black, black and white.
BLOCKS = {'fa544fdb3fbf': 'is-half', '29fc6dda3752': 'is-tall', '34a6055b2799': 'is-tall is-white'}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = ['root', {}, []]
        self.at = [self.root]

    def handle_starttag(self, tag, attrs):
        node = [tag, dict(attrs), []]
        self.at[-1][2].append(node)
        if tag not in VOID:
            self.at.append(node)

    def handle_startendtag(self, tag, attrs):
        self.at[-1][2].append([tag, dict(attrs), []])

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if self.at[-1][0] != tag:
            raise SystemExit(f'<{self.at[-1][0]}> closed by </{tag}>')
        self.at.pop()

    def handle_data(self, data):
        self.at[-1][2].append(data)


def text(n):
    return n if isinstance(n, str) else ''.join(text(c) for c in n[2])


def find(n, ok):
    if isinstance(n, str):
        return None
    if ok(n):
        return n
    return next((r for r in (find(c, ok) for c in n[2]) if r), None)


def cls(n):
    return (n[1].get('class') or '').split()


def style(n):
    return re.sub(r'\s+', '', n[1].get('style') or '').rstrip(';')


ours = set(SLUGS)


def link(href):
    """Another story of this series: our reader. A file: the wiki, with its number, and the reader changes it for our page when
    there is one. The rest: the wiki."""
    if not re.fullmatch(r'/[\w-]+', href):
        raise SystemExit(f'link of another kind: {href}')
    s = href[1:]
    m = re.fullmatch(r'scp-(\d{3,4})', s)
    if s in ours:
        return f'href="/tale/antimemetics/{s}"'
    if s == 'antimemetics-division-hub':
        return 'href="/tale/antimemetics"'
    return f'href="{WIKI}{href}"' + (f' data-scp="{m[1]}"' if m else '') + ' target="_blank" rel="noopener noreferrer"'


def is_nav(n):
    """The wiki's own way on: "Previously", "Next: ...". A line in the middle that is only one link, in bold."""
    if n[0] != 'p' or style(n) != 'text-align:center':
        return False
    a = find(n, lambda c: c[0] == 'a')
    return bool(a) and re.sub(re.escape(text(a)), '', text(n)).strip() in ('', 'Next:', 'Concluded in', 'Final chapter:', 'Epilogue:')


def is_gap(n):
    return n[0] == 'p' and not text(n).strip() and not find(n, lambda c: c[0] == 'iframe')


def inside(n):
    return ''.join(out(c) for c in n[2])


def out(n):
    if isinstance(n, str):
        return escape(n, quote=False)
    tag, a, _ = n
    st = style(n)
    if tag == 'p':
        frame = find(n, lambda c: c[0] == 'iframe')
        if frame:
            src = frame[1]['src']
            kind = next(v for k, v in BLOCKS.items() if f'/html/{k}' in src)
            return f'<div class="block {kind}" aria-hidden="true"></div>'
        if st == 'text-align:center':
            bars = ' role="img" aria-label="blacked out"' if not text(n).strip(' █') else ''
            return f'<p class="{"cut" if text(n).strip() == "*" else "mid"}"{bars}>{inside(n)}</p>'
        if st:
            raise SystemExit(f'style on a paragraph: {st}')
    if tag == 'span':
        if st == 'white-space:pre-wrap':
            return inside(n)
        if cls(n) == ['bblock']:
            return f'<span class="ink" role="img" aria-label="blacked out">{inside(n)}</span>'
        raise SystemExit(f'span: {a}')
    if tag == 'tt':
        return f'<span class="tt">{inside(n)}</span>'
    if tag == 'a':
        if 'footnoteref' in cls(n):
            return f'<a id="ref-{text(n)}" href="#note-{text(n)}">{inside(n)}</a>'
        if 'scrollToReference' in (a.get('onclick') or ''):
            return f'<a href="#ref-{text(n)}">{inside(n)}</a>'
        return f'<a {link(a["href"])}>{inside(n)}</a>'
    if tag == 'div':
        c = cls(n)
        if c == ['footnotes-footer']:
            return f'<section class="notes">{inside(n)}</section>'
        if c == ['title']:
            return f'<h2>{inside(n)}</h2>'
        if c == ['footnote-footer']:
            return f'<div id="{a["id"].replace("footnote-", "note-")}">{inside(n)}</div>'
        raise SystemExit(f'div: {a}')
    if tag not in KEEP or (tag != 'sup' and a):
        raise SystemExit(f'mark not in the list: <{tag} {a}>')
    return f'<{tag}>{inside(n)}</{tag}>'


def story(html):
    i = html.index('id="page-content"')
    i = html.index('>', i) + 1
    j = html.index('<div class="licensebox">', i)
    t = Tree()
    t.feed(html[i:j])
    t.close()
    top = [n for n in t.root[2] if not isinstance(n, str) or n.strip()]
    if any(isinstance(n, str) for n in top):
        raise SystemExit('loose text at the top')
    # the vote box, the line with the author (it is in our credit) and empty separators
    k = next(x for x, n in enumerate(top) if n[0] == 'div' and text(n).split() == ['by', 'qntm'])
    for n in top[:k]:
        if n[0] != 'div' or not (find(n, lambda c: 'page-rate-widget-box' in cls(c)) or ('content-separator' in cls(n) and not text(n).strip())):
            raise SystemExit(f'something before the author: {text(n)[:80]}')
    body = [n for n in top[k + 1:] if not (n[0] == 'div' and 'content-separator' in cls(n) and not text(n).strip())]
    navs = [n for n in body if is_nav(n)]
    if not 1 <= len(navs) <= 2 or any(n not in (body[1:2] + body[-2:-1]) for n in navs):
        raise SystemExit(f'the way on is not where it was: {[text(n) for n in navs]}')
    body = [n for n in body if n not in navs]
    rows, gap = [], False
    for n in body:
        if is_gap(n):
            gap = bool(rows)
            continue
        s = out(n)
        # a wide space alone is a pause of the text; beside a star or a block it is only their margin
        if gap and not s.startswith(('<p class="cut"', '<div class="block')) and not (rows and rows[-1].startswith(('<p class="cut"', '<div class="block'))):
            s = '<div class="gap" aria-hidden="true"></div>\n' + s
        gap = False
        rows.append(s)
    title = re.search(r'id="page-title">\s*(.*?)\s*</', html, re.S)[1]
    return title, '\n'.join(rows) + '\n', ' '.join(text(n) for n in body)


def main():
    folder = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    count = {}
    for s in SLUGS:
        with open(os.path.join(folder, f'{s}.html'), encoding='utf-8') as f:
            title, body, plain = story(f.read())
        with open(f'{OUT}/{s}.html', 'w', encoding='utf-8', newline='\n') as f:
            f.write(body)
        # black bars and the stars between scenes are not words
        words = len([w for w in plain.split() if re.search(r'\w', w)])
        count[s] = {'title': unescape(title), 'words': words}
        print(f'{words:6} {len(body.encode()):7} bytes  {title}')
    with open(f'{OUT}/index.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(count, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(sum(c['words'] for c in count.values()), 'words')


main()
