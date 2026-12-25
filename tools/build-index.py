"""Builds public/data/files.json from three public sources (run by hand, sources stay out of the repo):
  1 scp-data items index (metadata only)   2 the wiki's series lists (titles)   3 attribution-metadata (authors)
  4 the Lusophone branch's series lists (Portuguese titles, and which files have a translation)
and tools/index-extra.json, the files that source 1 leaves out, read by hand on the wiki (they go in every time)
Usage: python -I tools/build-index.py <index.json> <dir with series html> <attribution-metadata.html> <dir with pt series html>
       python -I tools/build-index.py --extra     only adds what is new in index-extra.json; no other line changes"""
import json, re, sys, glob, html, collections
EXTRA = json.load(open('tools/index-extra.json', encoding='utf8'))
OUT = 'public/data/files.json'
def add_extra(d):
    """Puts the files of index-extra.json into d, in number order. A number the index already has stays as the index says."""
    who = {n: i for i, n in enumerate(d['auth'])}
    tagi = {t: i for i, t in enumerate(d['tags'])}
    have = {r[0] for r in d['rows']}
    new = [e for e in EXTRA['files'] if e['id'] not in have]
    have |= {e['id'] for e in new}
    for e in new:
        n = int(e['id'])
        refs = [x for x in e['refs'] if x in have and x != '001' and abs(int(x) - n) > 1][:24]
        d['rows'].append([e['id'], e['title'], d['cls'].index(e['class']) if e['class'] else -1, [who.setdefault(a, len(who)) for a in e['authors']], e['date'], e['rating'], [tagi[t] for t in e['tags']], refs, int(e['sure']), e.get('pt', 0)])
    d['rows'].sort(key=lambda r: int(r[0]))
    d['auth'] = list(who)
    d['date'] = max([d['date']] + [e['date'] for e in new])
    d['at'] = EXTRA['at']
    for r in d['rows']:
        if r[0] in EXTRA['sure']: r[8] = 1
    print(len(new), 'files added by hand')
def save(d): open(OUT, 'w', encoding='utf8', newline='').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
if sys.argv[1] == '--extra':
    d = json.load(open(OUT, encoding='utf8'))
    add_extra(d)
    save(d)
    print(len(d['rows']), 'files')
    sys.exit()
idx = json.load(open(sys.argv[1], encoding='utf8'))
titles = {}
for f in glob.glob(sys.argv[2] + '/*.html'):
    for a, t in re.findall(r'<li><a (?:class="[^"]*" )?href="/(scp-\d+)">[^<]*</a>\s*[-–—]\s*(.*?)</li>', open(f, encoding='utf8').read()):
        titles[a] = html.unescape(re.sub(r'<[^>]+>', '', t)).strip()
pt = {}
for f in glob.glob(sys.argv[4] + '/*.html'):
    for a, t in re.findall(r'<li>.{0,400}?<a href="/(scp-\d+)">[^<]*</a>\s*[-–—]\s*(.*?)</li>', open(f, encoding='utf8').read()):
        pt[a] = re.sub(r'\s*-\s*O Original$', '', html.unescape(re.sub(r'<[^>]+>', '', t)).strip())
raw = open(sys.argv[3], encoding='utf8').read()
over = collections.defaultdict(dict)
for tr in re.findall(r'<tr>(.*?)</tr>', raw, re.S):
    td = [html.unescape(re.sub(r'<[^>]+>', '', x)).strip() for x in re.findall(r'<td[^>]*>(.*?)</td>', tr, re.S)]
    if len(td) >= 3 and re.fullmatch(r'scp-\d+', td[0]): over[td[0]].setdefault(td[2], []).append(td[1])
CLS = ['safe', 'euclid', 'keter', 'thaumiel', 'apollyon', 'archon', 'neutralized', 'explained', 'decommissioned', 'pending', 'esoteric-class']
TAGS = json.load(open('tools/tags.json', encoding='utf8'))
tagi = {t: i for i, t in enumerate(TAGS)}
auth, rows = {}, []
def a(n): return auth.setdefault(n, len(auth))
for k, v in idx.items():
    m = re.fullmatch(r'SCP-(\d{3,4})', k)
    if not m: continue
    link = 'scp-' + m[1]
    o = over.get(link, {})
    names = o.get('author') or [v['creator'] or 'Unknown Author']
    names = names + [n for n in o.get('rewrite', []) if n not in names]
    tg = v['tags']
    cls = next((i for i, c in enumerate(CLS) if c in tg), -1)
    # the secondary class wins only when it is the only one
    refs = sorted({r[4:] for r in v['references'] if re.fullmatch(r'scp-\d{3,4}', r) and r != link and abs(int(r[4:]) - int(m[1])) != 1 and r[4:] != '001'})
    rows.append([m[1], titles.get(link, ''), cls, [a(n) for n in names], v['created_at'][:10], v['rating'], [tagi[t] for t in tg if t in tagi], refs, 1 if o.get('author') else 0, pt.get(link, 0)])
rows.sort(key=lambda r: int(r[0]))
have = {r[0] for r in rows}
for r in rows: r[7] = [x for x in r[7] if x in have][:24]
for r in rows: r[9] = EXTRA['pt'].get(r[0], r[9])
d = {'date': max(v['created_at'] for v in idx.values())[:10], 'cls': CLS, 'tags': TAGS, 'auth': list(auth), 'rows': rows}
add_extra(d)
save(d)
rows, auth = d['rows'], d['auth']
print(len(rows), 'files,', sum(1 for r in rows if not r[1]), 'without title,', sum(1 for r in rows if r[9]), 'in Portuguese,', len(auth), 'authors')
print([r for r in rows if r[0] in ('914', '3008', '049', '079')])
