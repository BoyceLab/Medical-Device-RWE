"""Optional Playwright end-to-end test. Pass CHROMIUM_PATH for a system browser."""
import os
import sys
import tempfile
from itertools import product
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from tools.cohort import run

with sync_playwright() as p, tempfile.TemporaryDirectory() as folder:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    page=browser.new_page()
    page.set_default_timeout(4000)
    base=(root/'index.html').as_uri()
    errors=[]
    page.on('pageerror',lambda exc: errors.append(str(exc)))
    page.on('request',lambda req: errors.append(req.url) if req.url.startswith('http') else None)
    page.goto(base)
    def route(name):
        page.evaluate('name=>{history.replaceState(null,"","#"+name);render()}',name)
    routes=['home','crosswalk','sources','devices','codes','standards','methods','resources','search','about','downloads',
            'training/cohort','training/notes','training/mapping','training/intake','training/validation','training/quiz']
    for width in (320,390,768,912,1366):
        page.set_viewport_size({'width':width,'height':820})
        for path in routes:
            route(path)
            if page.locator('#expand').count():page.locator('#expand').click()
            if path=='training/mapping':page.evaluate('mapping(1);el("fact").value=6;inspectFact()')
            if path=='training/intake':page.evaluate('audit()')
            assert page.locator('h1').count()==1,path
            excess=page.evaluate('document.documentElement.scrollWidth - innerWidth')
            if excess>1:
                print('overflow',width,path,excess,page.evaluate("""[...document.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>innerWidth&&!x.closest('.scroll')).slice(0,4).map(x=>x.tagName+' '+x.className+' '+x.id)"""))
                errors.append((width,path,excess))
    print('Checked routes and layout')
    page.set_viewport_size({'width':390,'height':820})
    route('home')
    page.click('#menu');page.click('#nav a[href="#devices"]');page.wait_for_selector('#devices-1')
    page.select_option('#groupselect',label='Implants (3)')
    assert page.locator('details.record').count()==3
    page.click('#menu');page.click('#nav a[href="#home"]')
    for i in range(3):
        page.locator('#trace .switch button').nth(i).click()
        for j in range(4):
            page.locator('.step').nth(j).click()
            assert page.locator('.verdict b').inner_text().strip('. ')==page.evaluate('([i,j])=>D.traces[i][3][j][3]',[i,j])
    route('search')
    for term in ['92607','Z99.3','E2510','DeviceUseStatement','OMOP','ventilation','firmware','registry forge','AAC']:
        page.fill('#q',term)
        assert page.locator('.record').count()>0,term
    page.fill('#q','qzxxnosuchentry')
    assert page.locator('.record').count()==0
    page.get_by_text('Clear filters',exact=True).click()
    assert page.locator('.record').count()==page.evaluate('all.length')
    assert page.evaluate("Array.from(document.links).filter(a=>/^https?:/.test(a.href)&&a.target!=='_blank').length")==0
    with page.expect_download() as download:page.click('#export')
    assert download.value.suggested_filename=='search.csv'
    route('crosswalk')
    for i in range(16):
        page.select_option('#stage',str(i))
        assert page.locator('#stageView h3').inner_text()
    route('training/cohort')
    for claims,supplier,report,days in product((0,1),(0,1),(0,1),(30,60,90)):
        got=page.evaluate("""([a,b,c,w])=>{el('Claims').checked=a;el('Supplier').checked=b;el('Report').checked=c;el('days').value=w;count();return cohortRows.slice(1).map(row=>row.slice(0,7))}""",[claims,supplier,report,days])
        want=[[x if x is not None else '' for x in row] for row in run(days,claims,supplier,report)[1:]]
        assert got==want,(days,claims,supplier,report,got,want)
    page.select_option('#age','Child')
    assert page.locator('tbody tr').count()==5
    page.click('td button:has-text("SIM-03")')
    assert 'SIM-03' in page.locator('#person').inner_text() and 'Waiting for seating' in page.locator('#person').inner_text()
    route('training/notes')
    for n in range(15):
        page.select_option('#sample',str(n))
        assert page.locator('#noteout .callout').count()==1
        assert page.evaluate('scan(el("note").value).every(row=>el("note").value.slice(row.start,row.end)===row.text)')
    page.select_option('#sample','2')
    assert 'Check experiencer' in page.locator('#noteout').inner_text() and 'Negative cue' in page.locator('#noteout').inner_text()
    page.fill('#note','<b>Test</b> No longer uses a wheelchair.')
    assert page.locator('#noteout .result b').count()==0
    assert 'Stopped' in page.locator('#noteout').inner_text()
    route('training/mapping')
    for i in [0,1]:
        page.locator('#work .switch button').nth(i).click()
        for j in range(page.locator('#fact option').count()):
            page.select_option('#fact',str(j));assert page.locator('#factView pre').inner_text()
    route('training/intake')
    page.click('button:has-text("Run quality checks")');assert page.locator('#audit input').count()==6
    page.click('#makeRequest');assert 'D7' in page.locator('#draft').inner_text()
    page.uncheck('#v1');page.click('#makeRequest');assert 'D7' not in page.locator('#draft').inner_text()
    route('training/validation')
    assert '76.2%' in page.locator('#metrics').inner_text()
    page.fill('#fn','20');assert '61.5%' in page.locator('#metrics').inner_text()
    route('training/quiz')
    for i in range(12):
        page.locator('.option').nth(page.evaluate('D.quiz[qIndex][3]')).click()
        page.click('#work .btn.primary')
    assert '12 of 12 correct' in page.locator('#work').inner_text()
    route('downloads')
    assert page.evaluate('Array.from(document.querySelectorAll("[data-file]")).every(b=>D.files[b.dataset.file])')
    for bt in page.locator('[data-file]').all():
        key=bt.get_attribute('data-file')
        with page.expect_download() as d:bt.click()
        assert d.value.path().read_bytes()==(root/key).read_bytes(),key
    # Test the single-file download in a fresh context, independent of bulk-download throttling.
    page=browser.new_page()
    page.on('pageerror',lambda exc: errors.append(str(exc)))
    page.goto(base+'#downloads')
    with page.expect_download(timeout=10000) as down:page.click('#offline')
    path=Path(folder)/'guide.html';down.value.save_as(path)
    page.goto(path.as_uri());page.wait_for_selector('#trace')
    assert page.evaluate('all.length')>130
    print('Verified offline guide, downloads, all exercises and 24 cohort comparisons')
    assert not errors,errors
