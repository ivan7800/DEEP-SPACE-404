"""Browser smoke test: run against a local HTTP server."""
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(accept_downloads=True,viewport={"width":1280,"height":800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8000/',wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'):
        page.locator('#welcomeStart').click()
    def station(name):
        page.locator(f'.station-tab[data-station="{name}"]').click()
    station('orbital')
    page.locator('#scan').click()
    assert page.locator('#scan').is_disabled()
    station('nav')
    assert page.locator('#galaxyMap button').count()==72
    assert page.locator('#destinationSelect option').count()==73
    assert '72 SISTEMAS' in page.locator('#mapMode').inner_text()
    assert page.locator('.station-scene').count()==7
    page.locator('#destinationSelect').select_option('71')
    assert 'RUTA' in page.locator('#routeInfo').inner_text()
    assert 'Umbral negro' in page.locator('#regionIntel').inner_text()
    page.locator('#galaxyMap button.connected').first.click()
    assert page.locator('#routeInfo').inner_text()
    station('surface')
    assert page.locator('#surfaceInfo').inner_text()
    if page.locator('#surfacePlan').is_visible():
        page.locator('#surfaceRoutes button').nth(1).click()
        assert '16 oxígeno' in page.locator('#expOdds').inner_text()
        assert page.locator('#surfaceRoutes button').nth(1).get_attribute('aria-pressed')=='true'
    station('engineering')
    assert page.locator('#powerControls input').count()==4
    page.locator('#applyPower').click()
    station('crew')
    assert page.locator('#crew .member').count()==5
    page.locator('#theme').select_option('amber')
    assert page.locator('html').get_attribute('data-theme')=='amber'
    with page.expect_download() as info:
        page.locator('#export').click()
    assert json.loads(open(info.value.path(),encoding='utf-8').read())['schemaVersion']==5
    page.reload(wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'):
        page.locator('#welcomeStart').click()
    station('orbital')
    assert page.locator('#scan').is_disabled()
    assert not errors,errors
    browser.close()
    print('E2E PASS: stations, scan, navigation, surface route if landable, engineering, crew, export, reload')
