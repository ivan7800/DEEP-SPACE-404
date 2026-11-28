"""Real viewport, commands, settings and no-overlap checks. No gameplay state writes."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa-screenshots/command');OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8000/',wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'):page.locator('#welcomeStart').click()
    def state():return page.evaluate("JSON.parse(localStorage.getItem('deep-space-404-v1'))")
    def visible_in_view(sel):
        b=page.locator(sel).bounding_box()
        return b and b['x']>=-1 and b['y']>=-1 and b['x']+b['width']<=page.viewport_size['width']+2 and b['y']+b['height']<=page.viewport_size['height']+2
    def check():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
        assert page.locator('#tacticalCrewStatus canvas').count()==5
        assert page.locator('#tacticalRooms button').count()==10
        assert page.locator('#tacticalCrew .deck-crew').count()==5
        assert page.locator('#tacticalCrew .deck-crew b').all_text_contents()==['1','2','3','4','5']
        assert page.locator('#bhRecentLog .bh-log-item').count()<=3
        assert page.locator('.ship-cutaway').evaluate('(i)=>i.complete&&i.naturalWidth>0')
    for w,h in [(1280,800),(1920,1080),(1366,768)]:
        page.set_viewport_size({'width':w,'height':h})
        check()
        left=page.locator('.bh-crew-rail').bounding_box()
        ship=page.locator('.black-horizon-bridge').bounding_box()
        right=page.locator('#bhOrders').bounding_box()
        assert left['x']+left['width']<=ship['x']+1 and ship['x']+ship['width']<=right['x']+1,(left,ship,right)
        assert visible_in_view('.ship-plane'),page.locator('.ship-plane').bounding_box()
        assert visible_in_view('#tacticalSystems'),page.locator('#tacticalSystems').bounding_box()
        assert visible_in_view('.tactical-bottom'),page.locator('.tactical-bottom').bounding_box()
        assert page.evaluate('document.documentElement.scrollHeight <= innerHeight+2'),page.evaluate('document.documentElement.scrollHeight')
        assert visible_in_view('[data-command="scan"]')
        page.screenshot(path=str(OUT/f'bridge-{w}x{h}.png'),animations='disabled')
    page.set_viewport_size({'width':390,'height':844})
    check()
    assert page.locator('.ship-plane').bounding_box()['width']>260
    page.screenshot(path=str(OUT/'bridge-mobile.png'),full_page=True,animations='disabled')
    page.locator('#bhSettings summary').click()
    assert page.locator('#theme').is_visible()
    page.locator('#theme').select_option('violet')
    assert page.locator('html').get_attribute('data-theme')=='violet'
    page.locator('#bhSettings summary').click()
    page.set_viewport_size({'width':1280,'height':800})
    page.locator('[data-command="scan"]').click()
    assert state()['sectors'][state()['location']]['scanned']
    assert page.locator('[data-command="scan"]').is_disabled()
    assert page.locator('body').get_attribute('data-station')=='bridge'
    if page.locator('#decision').evaluate('(e)=>e.open'):page.locator('#options button:not([disabled])').first.click()
    page.locator('[data-command="harvest"]').click()
    assert state()['sectors'][state()['location']]['harvested']
    if page.locator('#decision').evaluate('(e)=>e.open'):page.locator('#options button:not([disabled])').first.click()
    page.locator('[data-station-link="nav"]').click()
    assert page.locator('body').get_attribute('data-station')=='nav'
    page.locator('#galaxyMap button.connected').first.click()
    page.locator('.station-tab[data-station="bridge"]').click()
    before=state()['location']
    assert page.locator('[data-command="jump"]').is_enabled()
    page.locator('[data-command="jump"]').click()
    assert state()['location']!=before
    if page.locator('#decision').evaluate('(e)=>e.open'):page.locator('#options button:not([disabled])').first.click()
    page.locator('#bhCrewManage').click()
    assert page.locator('body').get_attribute('data-station')=='crew'
    page.locator('.station-tab[data-station="bridge"]').click()
    page.locator('#bhBriefing summary').click()
    assert page.locator('#launchpad').is_visible()
    page.locator('#bhBriefing summary').click()
    page.locator('#bhJournal').click()
    assert page.locator('body').get_attribute('data-station')=='anomalies'
    page.locator('.station-tab[data-station="bridge"]').click()
    assert not errors,errors
    print('COMMAND DECK PASS',json.dumps({'desktop':3,'mobile':1,'commands':['scan','harvest','jump'],'errors':errors}))
    browser.close()
