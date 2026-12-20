"""Regenerate the chart from the same 135 observations a reader can download. Offline, Python 3.10+."""
from pathlib import Path
from datetime import date
from decimal import Decimal
import csv, json

root = Path(__file__).resolve().parents[1]
assets = root / 'public/assets'

def load(name):
    with (assets/name).open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    assert [r['date'] for r in rows] == sorted(set(r['date'] for r in rows))
    return [(date.fromisoformat(r['date']), Decimal(r['2y'])*100, Decimal(r['10y'])*100) for r in rows]

rows = load('curve-risk-2024.csv')
prior = [r for r in rows if r[0] <= date(2024, 9, 17)]
assert len(prior) == 64 and prior[0][0] == date(2024, 6, 17) and prior[-1][0] == date(2024, 9, 17)
assert len(rows) == 135 and rows[len(prior)-1:] == load('treasury-2024.csv')
assert rows[-1][0] == date(2024, 12, 31)
assert all(n.is_finite() and n==int(n) for r in rows for n in r[1:])
series = [[(d-rows[0][0]).days, int(ten-two)] for d,two,ten in rows]
assert min(x[1] for x in series) >= -50 and max(x[1] for x in series) <= 40
assert [series[i][1] for i in (0, len(prior)-1, -1)] == [-47, 6, 33]
result = {'series':series, 'cutoff':len(prior)-1}
(root/'src/atlas/slope.json').write_text(json.dumps(result, separators=(',',':'))+'\n',encoding='utf-8')
print(len(series),'observations,',len(prior)-1,'prior intervals,',len(series)-len(prior),'subsequent intervals')
