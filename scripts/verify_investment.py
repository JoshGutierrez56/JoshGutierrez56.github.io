"""Exercise the investor/analyst views against the published aggregate exhibit."""
import csv
import hashlib
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
BASE = os.environ.get('VERIFY_BASE', 'http://127.0.0.1:4173').rstrip('/')
OUT = ROOT.parent / 'artifacts' / 'investment'
OUT.mkdir(exist_ok=True, parents=True)
with (ROOT / 'public/assets/no-gold-summary.csv').open(encoding='utf-8-sig') as f:
    rows = {r['method']: r for r in csv.DictReader(f)}
lo, hi = rows['Minimum risk'], rows['Lower turnover']
value = lambda r, k: float(r[k])
cost, risk, volume = 'annual_incurred_cost_bps', 'gross_te_pct', 'annual_one_way_turnover_pct'
expected_saving = round((value(lo, cost) - value(hi, cost)) * 100)
expected_risk = round((value(hi, risk) - value(lo, risk)) * 100)
expected_turnover = round((1 - value(hi, volume) / value(lo, volume)) * 100)
report = {'widths': [], 'errors': [], 'displays': [], 'destinations': [], 'matched_assets': {}}
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(reduced_motion='reduce')
    page.on('pageerror', lambda e: report['errors'].append(str(e)))
    page.on('console', lambda e: report['errors'].append(e.text[:300]) if e.type == 'error' else None)
    page.on('response', lambda r: report['errors'].append([r.status, r.url]) if r.status >= 400 else None)
    assert page.goto(BASE + '/').ok
    page.evaluate('document.fonts.ready')
    expect(page.locator('main h1')).to_have_text('Josh Gutierrez')
    studies = ['/research/customization/', '/research/black-litterman/', '/research/real-estate-risk/', '/rates/']
    assert page.locator('.work-entry .ed-label').all_text_contents() == ['Asset allocation', 'Equity research', 'Real estate', 'Fixed income']
    assert page.locator('.work-entry').evaluate_all('links => links.map(a => a.getAttribute("href"))') == studies
    for entry in page.locator('.work-entry').all():
        label = ' '.join(entry.locator('.ed-label, h3, p').all_text_contents())
        expect(entry).to_have_accessible_name(label, ignore_case=True)
    for width in [761, 760, 701, 700]:
        page.set_viewport_size({'width': width, 'height': 850})
        expect(page.locator('.a-mobile-explore')).to_be_hidden()
        if width == 700:
            menu = page.locator('.a-menu-toggle')
            menu.press('Enter')
            expect(page.locator('.a-mobile-explore')).to_be_visible()
            menu.press('Enter')
            expect(page.locator('.a-mobile-explore')).to_be_hidden()
        else:
            expect(page.locator('#primary-nav')).to_be_visible()
            assert page.evaluate('''() => {
                const bar = document.querySelector('.a-header').getBoundingClientRect();
                return [...document.querySelectorAll('#primary-nav a')].every(a => {
                    const rect = a.getBoundingClientRect();
                    return !rect.height || (rect.top >= bar.top-1 && rect.bottom <= bar.bottom+1);
                });
            }'''), width
    expect(page.locator('.ed-actions .ed-primary')).to_have_attribute('href', '/research/')
    expect(page.locator('.history-list article')).to_have_count(4)
    assert page.locator('.history-list h3').all_text_contents() == ['AEW Capital Management', 'Loomis Sayles & Company', 'Wellington Management', 'Prime Buchholz']
    for width in [1440, 1280, 1181, 1100, 1024, 981, 980, 768, 701, 650, 425, 390, 360, 320]:
        page.set_viewport_size({'width': width, 'height': 860})
        note = page.locator('.client-note')
        stats = note.locator('dd').all_text_contents()
        assert f'${expected_saving}' in stats[0] and stats[1] == f'+{expected_risk} bp', stats
        assert f'{expected_turnover}%' in note.inner_text()
        breach = round((value(hi, risk) - 1.50) * 100)
        expect(note.locator('.mandate-why')).to_contain_text(f'{breach} bp above the 1.50% limit')
        expect(note.locator('.note-numbers')).to_contain_text('vs. closest tracker')
        page.get_by_role('button', name='Analyst view').focus()
        page.keyboard.press('Enter')
        expect(note.locator('table')).to_be_visible()
        for i, row in enumerate((lo, hi, rows['Proportional'])):
            cells = note.locator('tbody tr').nth(i).locator('td').all_text_contents()
            assert cells == [f'{value(row,k):.2f}{unit}' for k, unit in [(risk, '%'), (volume, '%'), (cost, ' bp')]], cells
        if width == 1440:
            report['mandates'] = []
            for te, vol in [(1.50, 10), (1.50, 20), (1.75, 20), (1.75, 10)]:
                for label, cap in [('Gross tracking error', f'{te:.2f}%'), ('One-way turnover', f'{vol}%')]:
                    button = page.get_by_role('group', name=label).get_by_role('button', name=cap, exact=True)
                    button.focus()
                    page.keyboard.press('Space')
                    expect(button).to_have_attribute('aria-pressed', 'true')
                candidates = [r for r in rows.values() if value(r, risk) <= te and value(r, volume) <= vol]
                choice = min(candidates, key=lambda r: value(r, cost), default=None)
                expect(note.locator('.mandate-readout')).to_contain_text(f'{len(candidates)} of 3')
                for i, row in enumerate((lo, hi, rows['Proportional'])):
                    status = note.locator('tbody tr').nth(i).locator('th span')
                    if row in candidates:
                        expect(status).to_have_text('Preferred' if row == choice else 'Qualifies')
                    else:
                        over = 'both' if value(row, risk) > te and value(row, volume) > vol else 'risk' if value(row, risk) > te else 'turnover'
                        expect(status).to_have_text('Over ' + over)
                report['mandates'].append([te, vol, len(candidates), choice and choice['method']])
            page.get_by_role('button', name='1.50%', exact=True).click()
        assert page.evaluate('''() => document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll('.note-table td, .note-table th, .note-switch button, .ed-social a, .note-links a, .ed-actions a')].every(el => {
              const box=el.getBoundingClientRect(); return el.scrollWidth <= el.clientWidth+1 && box.left >= -0.5 && box.right <= innerWidth + 0.5 && parseFloat(getComputedStyle(el).fontSize) >= 13;
            })'''), width
        assert page.evaluate('''() => {const boxes = [...document.querySelectorAll('.edition-copy a, .client-note a, .client-note button, .rate-terms button, .mandate-limit button')].map(el=>el.getBoundingClientRect()); return boxes.every((b,i)=> b.height>=43.9 && boxes.every((c,j)=>i===j || c.left>=b.right || c.top>=b.bottom || b.left>=c.right || b.top>=c.bottom))}'''), width
        page.get_by_role('button', name='Client view').click()
        expect(note.locator('dl')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.evaluate('''() => ['.ed-social', '.ed-actions'].every(sel => {
            const links = Array.from(document.querySelector(sel).querySelectorAll('a'));
            const y = a => a.getBoundingClientRect().top + a.getBoundingClientRect().height / 2;
            return links.every(a => Math.abs(y(a) - y(links[0])) < 1);
        })'''), width
        report['widths'].append(width)
    page.locator('.profile-actions [href="#mandate"]').click()
    expect(page.locator('#mandate')).to_be_in_viewport()
    page.locator('.profile-links [href="#experience"]').click()
    expect(page.locator('#experience')).to_be_in_viewport()
    for i in range(3):
        page.locator('.a-audiences button').nth(i).click()
        expect(page.locator('.a-audiences button').nth(i)).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('#start .a-card')).to_have_count(3)
        report['displays'].append(page.locator('#start .a-card h3 a').all_text_contents())
    links = page.locator('.profile-links a,.note-links a,.quick-review-cases a,.history-title a').evaluate_all('els=>els.map(e=>e.getAttribute("href"))')
    for href in links:
        if href.startswith('/') and not href.endswith('.pdf'):
            page.goto(BASE + '/')
            page.locator(f'.note-links a[href="{href}"],.quick-review-cases a[href="{href}"],.history-title a[href="{href}"]').first.click()
            expect(page).to_have_url(BASE + href)
            expect(page.locator('main h1')).to_have_count(1)
            report['destinations'].append(href)
    for asset in ['josh-gutierrez-resume.pdf', 'josh-gutierrez-public-resume.pdf', 'portfolio-customization-brief.pdf', 'mandate-brief.pdf', 'social-cover.jpg']:
        r=page.request.get(BASE + '/assets/' + asset)
        assert r.ok and r.body()==(ROOT / 'public/assets' / asset).read_bytes(), asset
        assert ('application/pdf' if asset.endswith('.pdf') else 'image/jpeg') in r.headers['content-type']
        report['matched_assets'][asset]=hashlib.sha256(r.body()).hexdigest()
    assert report['matched_assets']['josh-gutierrez-resume.pdf']==report['matched_assets']['josh-gutierrez-public-resume.pdf']
    touch = browser.new_page(has_touch=True, is_mobile=True, viewport={'width':390, 'height':844})
    touch.goto(BASE + '/')
    touch.get_by_role('button',name='1.75%',exact=True).tap()
    expect(touch.locator('#note-heading')).to_contain_text('lower turnover')
    touch.get_by_role('button',name='Analyst view').tap()
    expect(touch.locator('table.note-table')).to_be_visible()
    touch.get_by_role('button',name='Client view').tap()
    touch.locator('.note-links a[href="/lab/"]').tap()
    expect(touch).to_have_url(BASE + '/lab/')
    touch.goto(BASE + '/rates/')
    touch.get_by_role('button',name='Test neutral exposure').tap()
    expect(touch.locator('#shift')).to_have_value('0')
    expect(touch.locator('.budget-call')).to_contain_text('Neutral')
    touch.locator('.tilt-legend').get_by_role('button', name='Reset').tap()
    expect(touch.locator('#shift')).to_have_value('0.5')
    for idx, target in enumerate(studies):
        touch.goto(BASE + '/')
        touch.locator('.work-entry').nth(idx).tap()
        expect(touch).to_have_url(BASE + target)
        expect(touch.locator('main h1')).to_be_visible()
    for route in ['/about/', '/journey/']:
        page.goto(BASE + route)
        for idx, target in enumerate(['/research/macro-regime/', studies[0], studies[3], studies[2], studies[1]]):
            page.locator('.a-timeline-controls button').nth(idx).press('Enter')
            expect(page.locator('.a-career-chapter a')).to_have_attribute('href', target)
    static=browser.new_page(java_script_enabled=False)
    static.goto(BASE+'/')
    expect(static.locator('.work-entry')).to_have_count(len(studies))
    assert f'${expected_saving}' in static.locator('.client-note').inner_text()
    expect(static.locator('.history-list article')).to_have_count(4)
    expect(static.locator('.note-links a[href="/research/customization/"]')).to_be_visible()
    for old, target in [('tradeoffs','lab/'),('work','research/'),('more-projects','research/'),('about','about/'),('approach','methods/'),('explore','research/'),('home','')]:
        page.goto(BASE + '/about/')
        page.goto(BASE + '/#' + old)
        expect(page).to_have_url(BASE + '/' + target)
        expect(page.locator('main h1')).to_be_visible()
        if old == 'tradeoffs':
            expect(page.locator('#lab-account')).to_be_visible()
    report['legacy_aliases'] = 7
    browser.close()
(OUT / 'review.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
assert not report['errors'], report['errors']
print('Passed:', len(report['widths']), 'widths,', len(report['destinations']), 'destinations,', len(report['matched_assets']), 'matching assets, keyboard, emulated touch, static HTML and CSV parity.')
