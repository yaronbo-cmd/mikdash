# -*- coding: utf-8 -*-
# Audit of old content/*.json against Sefaria export texts (downloaded to /tmp/claude-0/src).
import json, re, sys, collections
S = '/tmp/claude-0/src/'
BOOKS = [  # (prefix regex, file)
 (r'(?:משנה\s+)?מ[י]?דות', 'Middot'), (r'(?:משנה\s+)?תמיד', 'Tamid'), (r'(?:משנה\s+)?יומא', 'Yoma'),
 (r'(?:משנה\s+)?שקלים', 'Shekalim'), (r'(?:משנה\s+)?סוכה', 'Sukkah'), (r'(?:משנה\s+)?פסחים', 'Pesachim'),
 (r'(?:משנה\s+)?מנחות', 'Menachot'), (r'(?:משנה\s+)?זבחים', 'Zevachim'), (r'(?:משנה\s+)?כלים', 'Kelim'),
 (r'(?:משנה\s+)?כריתות', 'Keritot'), (r'(?:משנה\s+)?בכורות', 'Bekhorot'), (r'(?:משנה\s+)?סוטה', 'Sotah'),
 (r'(?:משנה\s+)?ביכורים', 'Bikkurim'), (r'(?:משנה\s+)?ראש השנה', 'RoshHashana'), (r'(?:משנה\s+)?מעילה', 'Meilah'),
 (r'שמות', 'Exodus'), (r'במדבר', 'Numbers'), (r'ויקרא', 'Leviticus'), (r'דברי הימים א', 'Chronicles1'),
 (r'רמב.?ם,?\s*(?:הל(?:כות|׳|\')?\s*)?בית הבחירה', 'R_The_Chosen_Temple'),
 (r'רמב.?ם,?\s*(?:הל(?:כות|׳|\')?\s*)?כלי המקדש', 'R_KleiMikdash'),
 (r'רמב.?ם,?\s*(?:הל(?:כות|׳|\')?\s*)?תמידין ומוספין', 'R_Daily_Offerings_and_Additional_Offerings'),
 (r'רמב.?ם,?\s*(?:הל(?:כות|׳|\')?\s*)?מעשה הקרבנות', 'R_Maaseh'),
 (r'רמב.?ם,?\s*(?:הל(?:כות|׳|\')?\s*)?ביאת המקדש', 'R_Admission_into_the_Sanctuary'),
]
HN = {'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'כ':20,'ל':30,'מ':40,'נ':50,'ס':60,'ע':70,'פ':80,'צ':90,'ק':100}
def hnum(s):
    s = re.sub(r'[׳״\'"]', '', s)
    if s.isdigit(): return int(s)
    return sum(HN.get(c, 0) for c in s) or None
_cache = {}
def text(f):
    if f not in _cache: _cache[f] = json.load(open(S + f + '.json'))['text']
    return _cache[f]
def norm(t):
    t = t.replace('\u05BE', ' '); t = re.sub(r'<[^>]+>', ' ', t); t = re.sub(r'&\w+;', ' ', t)
    t = re.sub(r'[֑-ׇ]', '', t)
    t = re.sub(r'\([^)]*\)', ' ', t); t = re.sub(r'\{[^}]*\}', ' ', t); t = re.sub(r'\[[^\]]*\]', ' ', t)
    t = t.replace('אלקינו','אלהינו').replace('אלקים','אלהים').replace('אלקי','אלהי')
    t = re.sub(r'[^א-ת ]', ' ', t)
    t = t.replace('ך','כ').replace('ם','מ').replace('ן','נ').replace('ף','פ').replace('ץ','צ')
    t = re.sub(r'[וי]', '', t)  # ktiv male/chaser
    return re.sub(r'\s+', ' ', t).strip()
def parse(src):
    """returns list of (file, ch, v1, v2) or None"""
    out = []
    for part in re.split(r'[;؛]', src):
        part = part.strip()
        for rx, f in BOOKS:
            m = re.match(rx + r'\s*,?\s*([א-ת׳״"\']+|\d+)\s*[,:]\s*([א-ת׳״"\']+|\d+)(?:\s*[–\-]\s*([א-ת׳״"\']+|\d+))?', part)
            if m:
                ch = hnum(m.group(1)); a = hnum(m.group(2)); b = hnum(m.group(3)) if m.group(3) else a
                if ch and a: out.append((f, ch, a, b or a))
                break
    return out or None
def segs(refs, widen=0):
    s = []
    for f, ch, a, b in refs:
        T = text(f)
        if ch - 1 >= len(T): continue
        c = T[ch - 1]
        for i in range(max(1, a - widen), min(len(c), b + widen) + 1):
            x = c[i - 1]; s.append(' '.join(x) if isinstance(x, list) else x)
    return norm(' '.join(s))
def whole(f):
    T = text(f); return norm(' '.join(' '.join(x if isinstance(x, str) else ' '.join(x) for x in c) for c in T))
def frags(q):
    return [norm(x) for x in re.split(r'\.\.\.|…|\s—\s', q) if len(norm(x)) >= 6]
def check(src, quote):
    refs = parse(src or '')
    if not refs: return 'no-parse'
    fr = frags(quote or '')
    if not fr: return 'no-quote'
    t = segs(refs)
    if all(x in t for x in fr): return 'ok'
    if all(x in segs(refs, 2) for x in fr): return 'ok-near'  # off by up to 2 halachot/mishnayot
    W = ' '.join(whole(r[0]) for r in refs)
    if all(x in W for x in fr): return 'wrong-ref'
    # Bavli: "ספר דף, עמוד"
    B = ''
    for f, ch, a, b in refs:
        bf = {'Yoma':'B_Yoma','Keritot':'B_Keritot','Tamid':'B_Tamid'}.get(f)
        if bf and a in (1, 2):
            T = text(bf); i = 2*(ch-1) + (a-1)
            for j in (i-1, i, i+1):
                if 0 <= j < len(T): B += ' ' + ' '.join(x if isinstance(x,str) else ' '.join(x) for x in T[j])
    if B and all(x in norm(B) for x in fr): return 'ok-bavli'
    if re.search(r'(?:^|;\s*)(?:בבלי\s+)?[א-ת ]+\s[א-ת]{1,3},\s*[אב](?:\s|;|$)', src): return 'talmud-unchecked'
    return 'not-found'
if __name__ == '__main__':
    O = '/tmp/claude-0/old/'
    rows = []
    def add(f, id, src, q): rows.append((f, id, src, check(src, q)))
    for f in ['vessels','heichal','kiyor','tamid','ketoret','memunim','shir_shel_yom','avodah_day']:
        for x in json.load(open(O + f + '.json')): add(f, x['id'], x.get('source',''), x.get('quote',''))
    m = json.load(open(O + 'mishmarot.json'))
    for x in m['mishmarot'] + m['rotation'] + m['festivals']: add('mishmarot', x['id'], x.get('source',''), x.get('quote',''))
    for x in json.load(open(O + 'facts.json'))['facts']: add('facts', x['id'], x.get('ref',''), x.get('quote',''))
    for fn in ['middot-quiz','stage_quiz']:
        for x in json.load(open(O + fn + '.json'))['questions']:
            ex = x.get('ex',''); qs = re.findall(r'״([^״]+)״', ex); add(fn, x['id'], x.get('ref',''), ' ... '.join(qs))
    C = collections.defaultdict(collections.Counter)
    for f, id, s, r in rows: C[f][r] += 1
    for f in C: print(f, dict(C[f]))
    tot = collections.Counter(r for *_, r in rows); print('TOTAL', len(rows), dict(tot))
    json.dump(rows, open('/tmp/claude-0/audit_rows.json','w'), ensure_ascii=False, indent=0)
