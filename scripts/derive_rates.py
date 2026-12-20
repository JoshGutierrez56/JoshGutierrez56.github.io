"""Derive the selected Treasury traces and announcement-date changes from the frozen site assets. No network."""
from pathlib import Path
import json, csv, xml.etree.ElementTree as ET, re
from decimal import Decimal

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public/assets'
ATLAS = ROOT / 'src/atlas'
data = json.loads((ATLAS / 'curve.json').read_text(encoding='utf-8'))
with (ASSETS / 'treasury-2024.csv').open(encoding='utf-8', newline='') as f:
    dates = list(csv.DictReader(f))
assert len(dates) == data['days'] == 72
assert [r['date'] for r in dates] == sorted(set(r['date'] for r in dates))

def bp(r, k):
    return int(Decimal(r[k]) * 100)

paths = [p.attrib['d'] for p in ET.parse(ASSETS / 'treasury-surface.svg').iterfind('.//{*}path') if p.get('stroke') == '#2853b2']
traces = {}
for t, path in zip(data['tenors'], paths, strict=True):
    k = t['key']
    assert (t['start'], t['end']) == (bp(dates[0], k), bp(dates[-1], k))
    coords = [list(map(float, p.split())) for p in path[1:].split('L')]
    assert coords[0] == t['a'] and coords[-1] == t['b']
    for n, (r, (x, y)) in enumerate(zip(dates, coords, strict=True)):
        d = n / (len(dates)-1)
        assert abs(x - t['a'][0] - 190*d) < .11
        assert abs(y - t['a'][1] + 144*d + 1.31*(bp(r,k)-t['start'])) < .11
    if k in ('3m','2y','10y','30y'):
        traces[k] = path

meetings = {re.search(r'monetary(\d{4})(\d\d)(\d\d)a', url).expand(r'\1-\2-\3') for url in data['decisions']}
intervals = [{'date': r['date'], 'two': bp(r,'2y')-bp(prev,'2y'), 'ten': bp(r,'10y')-bp(prev,'10y')} for prev,r in zip(dates,dates[1:])]

def group(fed):
    rows = [r for r in intervals if (r['date'] in meetings) == fed]
    return {'count':len(rows), 'two':sum(r['two'] for r in rows), 'ten':sum(r['ten'] for r in rows)}

fed, other = group(True), group(False)
assert [fed,other] == [dict(count=3,two=6,ten=4),dict(count=68,two=60,ten=89)]
result = dict(traces=traces, fed=fed, other=other, moves=[r for r in intervals if r['date'] in meetings])
(ATLAS / 'timing.json').write_text(json.dumps(result,indent=2)+'\n', encoding='utf-8')
print('Checked all 720 points. Decision dates:',fed, 'Other dates:',other)
