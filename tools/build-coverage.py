"""Reads the wiki's own lists and writes src/data/coverage.ts: how many of each thing exist out there.
    python -I tools/build-coverage.py <folder with the lists>
The folder has the pages of scp-wiki.wikidot.com saved as they are (facil.html = secure-facilities-locations,
task-forces.html, groups-of-interest.html, canon-hub.html, series-archive.html, joke-scps.html, scp-ex.html,
001.html = scp-001, pt-series-1-pt.html and pt-series-2-pt.html from the Lusophone branch) and tales.json / goi.json, the indexes of scp-data.tedivm.com.
Its folder "filiais" has the lists of the other branches, saved as <host>.<page>.html (BRANCHES below says which), and the
hubs of scp-int.wikidot.com as int.<code>-hub.html, which say what already has a translation into English.
The numbers the wiki staff took out of use come from tools/index-extra.json."""
import datetime, html, json, os, re, sys

W = sys.argv[1]
def body(f):
    s = open(os.path.join(W, f), encoding='utf-8').read()
    s = s[s.find('id="page-content"'):]
    return s[:s.find('id="page-info"')]
clean = lambda h: re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', h))).strip()
heads = lambda f: [clean(h) for _, h in re.findall(r'<h(\d)[^>]*>(.*?)</h\1>', body(f), re.S)]
def first_links(s):
    """The first link of each item of a list: the work itself, not its author."""
    out = []
    for li in re.findall(r'<li>(.*?)</li>', s, re.S):
        m = re.search(r'<a (class="newpage" )?[^>]*?href="(?:https?://scp-wiki\.wikidot\.com)?/([^"/]+)"', li)
        if m and not m[1]: out.append(m[2])
    return sorted(set(out))

f = heads('facil.html')
fac = f[f.index('Site List') + 1:f.index('Area List')] + f[f.index('Area List') + 1:f.index('Facility Types')]
teams = [re.sub(r'^(?:MTF|DTF|STF) ', '', h) for h in heads('task-forces.html') if re.match(r'(?:MTF|DTF|STF) ', h)]
teams = [re.match(r'(.+?) \([“"]\s*(.+?)[”"]\)$', t).groups() for t in teams]
g = heads('groups-of-interest.html')
groups = [x for x in g if x not in ('Additional Groups of Interest', 'About this Page', 'Related Pages')]
c = heads('canon-hub.html')
canons = [x for x in c if x != 'Unmaintained Canons']
j = body('joke-scps.html'); j = j[:j.find('Other Joke Pages')]
jokes = [x for x in first_links(j) if not x.startswith('april-fools')]
ex = [x for x in first_links(body('scp-ex.html')) if x.endswith('-ex')]
p1 = body('001.html'); p1 = p1[p1.find('YOU HAVE BEEN WARNED'):]
props = [x for x in sorted(set(re.findall(r'<a href="/([^"/:]+)"', p1))) if x != 'licensing-guide']
pt = sorted({x for n in (1, 2) for new, x in re.findall(r'<a (class="newpage" )?href="/(scp-\d+-pt[\w-]*)"', body(f'pt-series-{n}-pt.html')) if not new})
load = lambda n: json.load(open(os.path.join(W, n + '.json'), encoding='utf-8'))
tales, forms = load('tales'), load('goi')
series = len(re.findall(r'class="series-block', body('series-archive.html')))
print(len(fac), len(teams), len(groups), len(canons), 'jokes', len(jokes), jokes[:5], jokes[-5:], 'ex', len(ex), '001', len(props), props[:4], props[-4:], len(tales), len(forms), series)

# code, host, own-series pages, address of a file, how it is written, language, its name in the site's languages, its own name, hub on scp-int
BRANCHES = [
    ('CN', 'scp-wiki-cn', ['scp-series-cn', 'scp-series-cn-2', 'scp-series-cn-3', 'scp-series-cn-4', 'scp-series-cn-5'], r'scp-cn-\d+', 'SCP-CN-002', 'zh-CN', 'Simplified Chinese', 'Chinês simplificado', 'SCP基金会', 'cn'),
    ('JP', 'scp-jp', ['scp-series-jp', 'scp-series-jp-2', 'scp-series-jp-3', 'scp-series-jp-4', 'scp-series-jp-5'], r'scp-\d+-jp', 'SCP-002-JP', 'ja', 'Japanese', 'Japonês', 'SCP財団', 'jp'),
    ('KO', 'scpko', ['scp-series-ko-1', 'scp-series-ko-2'], r'scp-\d+-ko', 'SCP-002-KO', 'ko', 'Korean', 'Coreano', 'SCP 재단', 'ko'),
    ('FR', 'fondationscp', ['liste-fr'], r'scp-\d+-fr', 'SCP-002-FR', 'fr', 'French', 'Francês', 'Fondation SCP', 'fr'),
    ('ZH', 'scp-zh-tr', ['scp-series-zh'], r'scp-zh-\d+', 'SCP-ZH-002', 'zh-TW', 'Traditional Chinese', 'Chinês tradicional', 'SCP基金會', 'zh'),
    ('RU', 'ru', ['scp-list-ru'], r'scp-\d+-ru', 'SCP-1002-RU', 'ru', 'Russian', 'Russo', 'Фонд SCP', 'ru'),
    ('DE', 'scp-wiki-de', ['scp-serie-de'], r'scp-\d+-de', 'SCP-002-DE', 'de', 'German', 'Alemão', 'SCP auf Deutsch', 'de'),
    ('PL', 'scp-pl', ['lista-pl'], r'scp-pl-\d+', 'SCP-PL-002', 'pl', 'Polish', 'Polonês', 'Fundacja SCP', 'pl'),
    ('ES', 'lafundacionscp', ['serie-scp-es', 'serie-scp-es-2', 'serie-scp-es-3', 'serie-scp-es-4'], r'scp-es-\d+', 'SCP-ES-002', 'es', 'Spanish', 'Espanhol', 'La Fundación SCP', 'es'),
    ('CS', 'scp-cs', ['scp-series-cs', 'scp-series-sk'], r'scp-\d+-(?:cs|sk)', 'SCP-002-CS', 'cs', 'Czech and Slovak', 'Tcheco e eslovaco', 'SCP Nadace', 'cs'),
    ('IT', 'fondazionescp', ['scp-it-serie-i'], r'scp-\d+-it', 'SCP-002-IT', 'it', 'Italian', 'Italiano', 'Fondazione SCP', 'it'),
    ('VN', 'scp-vn', ['scp-series-vn'], r'scp-\d+-vn', 'SCP-002-VN', 'vi', 'Vietnamese', 'Vietnamita', 'Tổ Chức SCP', 'vn'),
    ('PT', 'scp-pt-br', ['series-1-pt', 'series-2-pt'], r'scp-\d+-pt', 'SCP-002-PT', 'pt', 'Portuguese', 'Português', 'Fundação SCP', 'pt'),
    ('TH', 'scp-th', ['scp-series-th'], r'scp-\d+-th', 'SCP-002-TH', 'th', 'Thai', 'Tailandês', 'สถาบัน SCP', 'th'),
    ('UA', 'scp-ukrainian', ['scp-series-ua'], r'scp-\d+-ua', 'SCP-003-UA', 'uk', 'Ukrainian', 'Ucraniano', 'Фонд SCP', 'ua'),
    ('ID', 'scp-id', ['seri-1-id'], r'scp-\d+-id', 'SCP-003-ID', 'id', 'Indonesian', 'Indonésio', 'Yayasan SCP', 'id'),
    ('HU', 'scp-hu', ['scp-series-hu'], r'scp-\d+-hu', 'SCP-002-HU', 'hu', 'Hungarian', 'Húngaro', '', 'other'),
    ('TR', 'scpvakfi', ['scp-series-tr'], r'scp-tr-\d+', 'SCP-TR-002', 'tr', 'Turkish', 'Turco', '', 'other'),
    ('KZ', 'scp-kz', ['scp-series-kz'], r'scp-\d+-kz', 'SCP-002-KZ', 'kk', 'Kazakh', 'Cazaque', '', 'other'),
    ('INT', 'int', ['int-hub'], r'scp-\d+-int', 'SCP-002-INT', 'en', 'International', 'Internacional', 'SCP International', ''),
    ('EL', 'scp-el', ['scp-el-series'], r'scp-\d+-el', 'SCP-002-EL', 'el', 'Greek', 'Grego', '', 'other'),
]
# The Russian site turns automatic readers away: its list was read in the Internet Archive, in the copy of this day.
ELSEWHERE = {'RU': ('https://scpfoundation.net/scp-list-ru', '2026-11-08'), 'INT': ('https://scp-int.wikidot.com/int-hub', None)}
def files_in(f, pat):
    """Files a list links to, without the open slots (class newpage)."""
    s = open(os.path.join(W, 'filiais', f), encoding='utf-8').read()
    s = s[s.find('id="page-content"'):]
    if 'id="page-info"' in s: s = s[:s.find('id="page-info"')]
    out = set()
    for a in re.findall(r'<a ([^>]*)>', s):
        m = re.search(r'href="(?:https?://[^"/]+)?/([^"#:/]+)"', a)
        if m and 'newpage' not in a and re.fullmatch(pat, m[1].lower()): out.add(m[1].lower())
    return out
branches = []
for code, host, pages, pat, how, lang, en, name, own, hub in BRANCHES:
    mine = set().union(*(files_in(f'{host}.{p}.html', pat) for p in pages))
    done = len(mine & files_in(f'int.{hub}-hub.html', pat)) if hub else len(mine)
    url, on = ELSEWHERE.get(code, (f'https://{host}.wikidot.com/{pages[0]}', None))
    on = on or datetime.date.fromtimestamp(os.path.getmtime(os.path.join(W, 'filiais', f'{host}.{pages[0]}.html'))).isoformat()
    branches.append((code, lang, en, name, own, how, len(mine), done, url, on))
branches.sort(key=lambda b: -b[6])
assert next(b[6] for b in branches if b[0] == 'PT') == len(pt)
for b in branches: print(*b)
gone = json.load(open('tools/index-extra.json', encoding='utf-8'))['out']
q = lambda s: "'" + s.replace("'", '’').replace('\\', '') + "'"
day = datetime.date.fromtimestamp(os.path.getmtime(os.path.join(W, 'facil.html'))).isoformat()
open('src/data/coverage.ts', 'w', encoding='utf-8', newline='').write(f"""// What exists on the SCP Wiki, counted on its own lists by tools/build-coverage.py. What the site has is counted
// by the page itself (src/views/coverage/index.ts), from the data each room uses, so it never goes stale.
export const READ_ON = '{day}'
/** Sites and Areas: secure-facilities-locations. */
export const PLACES = [{', '.join(map(q, fac))}]
/** Task forces: task-forces. */
export const TEAMS: [string, string][] = [{', '.join(f'[{q(a)}, {q(b)}]' for a, b in teams)}]
/** Groups of Interest: groups-of-interest. */
export const GROUPS = [{', '.join(map(q, groups))}]
/** Canons: canon-hub. */
export const CANONS = [{', '.join(map(q, canons))}]
/** Kinds of work that are counted without names. */
export const WORKS = {{ tales: {len(tales)}, formats: {len(forms)}, jokes: {len(jokes)}, explained: {len(ex)}, proposals: {len(props)}, series: {series}, portuguese: {len(pt)} }}
/** Numbers of the main list that the wiki staff took out of use. Not open slots, and not files either. */
export const GONE = {{ {', '.join(f"{k}: [{', '.join(map(q, v))}]" for k, v in gone.items())} }}
export interface Branch {{
  code: string
  /** Language of the files, for lang="". */
  lang: string
  name: {{ en: string; 'pt-BR': string }}
  /** What the branch calls the Foundation. */
  own: string
  /** How a number is written there. */
  how: string
  /** Original files in its own series, on its own list. Translations are not counted. */
  total: number
  /** How many of them have an English translation listed at scp-int.wikidot.com. */
  english: number
  list: string
  read: string
}}
/** The other branches, by size. */
export const BRANCHES: Branch[] = [
{chr(10).join(f"  {{ code: {q(c)}, lang: {q(l)}, name: {{ en: {q(en)}, 'pt-BR': {q(n)} }}, own: {q(o)}, how: {q(h)}, total: {t}, english: {d}, list: {q(u)}, read: {q(on)} }}," for c, l, en, n, o, h, t, d, u, on in branches)}
]
""")
