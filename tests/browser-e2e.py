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
    assert page.locator('.ship-cutaway').evaluate('(img)=>img.complete && img.naturalWidth>0')
    assert page.locator('#tacticalRooms button').count()==10
    assert page.locator('#tacticalCrew .deck-crew').count()==5
    page.locator('#tacticalRooms [data-room="engine"]').click()
    assert page.locator('body').get_attribute('data-station')=='engineering'
    station('orbital')
    page.locator('#scan').click()
    assert page.locator('#scan').is_disabled()
    assert page.locator('#resupply').is_enabled()
    page.locator('#resupply').click()
    assert page.locator('#resupply').is_disabled()
    station('nav')
    assert page.locator('#galaxyMap button').count()==72
    assert page.locator('#destinationSelect option').count()==73
    assert '72 SISTEMAS' in page.locator('#mapMode').inner_text()
    assert page.locator('.station-scene').count()==7
    assert page.locator('.scene-nav').is_visible()
    assert not page.locator('.bridge-viewport').is_visible()
    page.locator('#destinationSelect').select_option('71')
    assert 'RUTA' in page.locator('#routeInfo').inner_text()
    assert 'Umbral negro' in page.locator('#regionIntel').inner_text()
    assert page.locator('#nextHop').is_enabled()
    page.locator('#galaxyMap button.connected').first.click()
    assert page.locator('#routeInfo').inner_text()
    station('surface')
    assert page.locator('#surfaceInfo').inner_text()
    if page.locator('#surfacePlan').is_visible():
        page.locator('#surfaceRoutes button').nth(1).click()
        assert '16 oxígeno' in page.locator('#expOdds').inner_text()
        assert page.locator('#surfaceRoutes button').nth(1).get_attribute('aria-pressed')=='true'
    page.locator('#fieldMode').select_option('classic')
    page.locator('#fieldStart').click()
    assert page.locator('#fieldActive').is_visible()
    assert page.locator('#fieldCanvas').is_visible()
    assert page.locator('#fieldArtLabel').inner_text()
    assert page.locator('#fieldTeam').inner_text()
    assert page.locator('#fieldCanvas').evaluate("c=>new Set(Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data).filter((v,i)=>i%4!==3)).size")>30
    assert page.locator('.station-tab[data-station="nav"]').is_disabled()
    page.locator('#fieldCanvas').press('ArrowLeft')
    assert 'bloqueado' in page.locator('#fieldMessage').inner_text()
    page.locator('#fieldCanvas').press('ArrowDown')
    assert page.locator('#fieldSteps').inner_text()=='1'
    page.reload(wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'):
        page.locator('#welcomeStart').click()
    assert page.locator('#fieldActive').is_visible()
    assert page.locator('#fieldSteps').inner_text()=='1'
    page.set_viewport_size({'width':390,'height':844})
    assert page.locator('#fieldCanvas').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2')
    page.locator('[data-field-dir="up"]').click()
    assert page.locator('#fieldSteps').inner_text()=='2'
    page.locator('[data-field-dir="down"]').click()
    assert page.locator('#fieldSteps').inner_text()=='3'
    page.set_viewport_size({'width':1280,'height':800})
    for key in ["down","right","down","down","down","down","left","E","right","right","right","right","right","right","up","up","right","right","down","down","right","right","up","up","right","right","right","right","E","left","left","left","down","down","left","left","left","up","up","left","left","left","left","up","up","up","up","left","left","left","left","E"]:
        if key=='E':
            page.locator('#fieldCanvas').press('e')
        else:
            page.locator('#fieldCanvas').press({'up':'ArrowUp','down':'ArrowDown','left':'ArrowLeft','right':'ArrowRight'}[key])
    assert not page.locator('#fieldActive').is_visible()
    assert page.locator('.station-tab[data-station="nav"]').is_enabled()
    page.locator('#fieldMode').select_option('horror')
    page.locator('#fieldStart').click()
    assert page.locator('#fieldSurvival').is_visible()
    assert page.locator('#fieldTitle').inner_text()=='Cripta de refrigeración'
    assert page.locator('#fieldAir').inner_text()=='140/140'
    assert page.locator('#fieldAmmo').inner_text()=='5'
    page.locator('#fieldCanvas').press('q')
    assert page.locator('#fieldStealth').get_attribute('aria-pressed')=='true'
    page.locator('#fieldCanvas').press('ArrowRight')
    assert page.locator('#fieldAir').inner_text()=='138/140'
    page.reload(wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'):
        page.locator('#welcomeStart').click()
    assert page.locator('#fieldStealth').get_attribute('aria-pressed')=='true'
    assert page.locator('#fieldAir').inner_text()=='138/140'
    # Cryo lift: access requires the actual terminal clue, then transitions preserve the save.
    page.locator('#fieldCanvas').press('e')
    assert 'Ascensor bloqueado' in page.locator('#fieldMessage').inner_text()
    page.locator('#fieldCanvas').press('ArrowRight')
    page.locator('#fieldCanvas').press('ArrowRight')
    page.locator('#fieldCanvas').press('e')
    page.locator('#fieldSurvival details summary').click()
    assert 'Canal 3' in page.locator('#fieldLog').inner_text()
    page.locator('#fieldChannel').select_option('3')
    page.locator('#fieldDecode').click()
    page.locator('#fieldCanvas').press('ArrowLeft')
    page.locator('#fieldCanvas').press('ArrowLeft')
    page.locator('#fieldCanvas').press('e')
    assert 'cámara de muestras' in page.locator('#fieldTitle').inner_text()
    page.reload(wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'):
        page.locator('#welcomeStart').click()
    assert 'cámara de muestras' in page.locator('#fieldTitle').inner_text()
    page.locator('#fieldCanvas').press('e')
    assert page.locator('#fieldTitle').inner_text()=='Cripta de refrigeración'
    page.locator('#bhSettings summary').click()
    page.locator('#audioToggle').click()
    assert page.locator('#audioToggle').get_attribute('aria-pressed')=='true'
    page.locator('#soundVolume').fill('35')
    assert page.locator('#soundLevel').inner_text()=='35%'
    page.locator('#audioToggle').click()
    assert page.locator('#audioToggle').get_attribute('aria-pressed')=='false'
    page.locator('#bhSettings summary').click()
    before_pad=int(page.locator('#fieldSteps').inner_text())
    page.evaluate("""() => { const pad={connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}; Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]}); window.testPad=pad; pad.buttons[15].pressed=true; }""")
    page.wait_for_function("n => Number(document.getElementById('fieldSteps').textContent)>n",arg=before_pad)
    page.evaluate("window.testPad.buttons[15].pressed=false")
    page.locator('#fieldCanvas').press('f')
    assert 'blanco' in page.locator('#fieldMessage').inner_text()
    page.set_viewport_size({'width':390,'height':844})
    assert page.locator('#fieldPulse').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2')
    page.set_viewport_size({'width':1280,'height':800})
    page.once('dialog',lambda dialog:dialog.accept())
    page.locator('#fieldAbort').click()
    assert not page.locator('#fieldActive').is_visible()
    station('engineering')
    assert page.locator('#powerControls input').count()==4
    page.locator('#applyPower').click()
    station('crew')
    assert page.locator('#crew .member').count()==5
    assert page.locator('#crew canvas.crew-portrait').count()==5
    assert page.locator('#crew canvas.crew-portrait').evaluate_all('els=>els.every(c=>c.width===84 && c.height===104)')
    assert page.locator('#crew canvas.crew-portrait').evaluate_all("els=>new Set(els.map(c=>c.toDataURL())).size")==5
    page.locator('#bhSettings summary').click()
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
    assert page.locator('#resupply').is_disabled()
    station('nav')
    page.locator('#destinationSelect').select_option('71')
    page.locator('#nextHop').click()
    if page.locator('#decision').evaluate('(e)=>e.open'):
        page.locator('#options button:not([disabled])').first.click()
    assert page.locator('#destinationSelect').input_value()=='71'
    assert page.locator('#galaxyMap .star-node.current').get_attribute('data-star-id')!='0'
    page.set_viewport_size({'width':390,'height':844})
    assert page.locator('#destinationSelect').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2'), page.evaluate('''() => ({width:innerWidth,actual:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+3 && !e.closest('.atlas-scroll') && e.getBoundingClientRect().width>0).slice(0,12).map(e=>[e.tagName,e.id,e.className?.baseVal||e.className,Math.round(e.getBoundingClientRect().right)])})''')
    # New campaign in the real UI, including save persistence and chapter gate.
    page.set_viewport_size({'width':1280,'height':800})
    station('bridge')
    page.once('dialog',lambda dialog:dialog.accept())
    page.locator('#campaignNew').click()
    assert page.locator('#cinematic').is_visible()
    assert '87 AÑOS' in page.locator('#cinemaTitle').inner_text()
    page.locator('#cinemaNext').click()
    assert 'PUERTO AURORA' in page.locator('#cinemaTitle').inner_text()
    page.locator('#cinemaSkip').click()
    assert not page.locator('#cinematic').is_visible()
    assert 'La última frontera' in page.locator('#campaignHeading').inner_text()
    assert page.locator('#campaignChoices button').first.is_disabled()
    assert page.locator('#end').is_disabled()
    station('orbital')
    page.locator('#scan').click()
    station('bridge')
    assert page.locator('#campaignChoices button').first.is_enabled()
    assert page.locator('#campaignDossier').is_visible()
    assert 'Ada Voss' in page.locator('#campaignVoice').inner_text()
    page.locator('#campaignChoices button').first.click()
    assert page.locator('#campaignArchive .hecate-record').count()==1
    assert 'Los que no regresaron' in page.locator('#campaignHeading').inner_text()
    page.locator('#campaignRoute').click()
    assert page.locator('#destinationSelect').input_value()=='11'
    # Follow authored route while resolving random encounters.
    for _ in range(12):
        if page.locator('#galaxyMap .star-node.current').get_attribute('data-star-id')=='11':
            break
        page.locator('#nextHop').click()
        if page.locator('#decision').evaluate('(e)=>e.open'):
            page.locator('#options button:not([disabled])').first.click()
    assert page.locator('#galaxyMap .star-node.current').get_attribute('data-star-id')=='11'
    station('orbital')
    page.locator('#scan').click()
    station('bridge')
    page.locator('#campaignFight').click()
    assert page.locator('#campaignCombat').is_visible()
    assert 'Fragata Ícaro' in page.locator('#combatName').inner_text()
    assert page.locator('#combatRadar').get_attribute('data-boss')=='1'
    assert page.locator('#hostileHullMeter').get_attribute('max')=='60'
    assert page.locator('.station-tab[data-station="nav"]').is_disabled()
    page.locator('#combatActions button').filter(has_text='Pulso iónico').click()
    assert 'TURNO 2' in page.locator('#combatStatus').inner_text()
    page.reload(wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'):
        page.locator('#welcomeStart').click()
    assert page.locator('#campaignCombat').is_visible()
    assert 'TURNO 2' in page.locator('#combatStatus').inner_text()
    for _ in range(10):
        if not page.locator('#campaignCombat').is_visible():
            break
        page.locator('#combatActions button').filter(has_text='Láser').click()
    assert not page.locator('#campaignCombat').is_visible()
    assert page.locator('#campaignChoices button').first.is_enabled()
    page.locator('#campaignChoices button').first.click()
    assert 'El jardín imposible' in page.locator('#campaignHeading').inner_text()
    # Installed PWA shell remains playable offline and preserves current campaign.
    page.evaluate('navigator.serviceWorker.ready')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.context.set_offline(True)
    page.reload(wait_until='networkidle')
    assert 'El jardín imposible' in page.locator('#campaignHeading').inner_text()
    assert page.locator('#campaignPanel').is_visible()
    page.context.set_offline(False)
    assert page.locator('#soundVolume').input_value()=='35'
    # Import-equivalent completed campaign fixture tests the actual ending button and replay UI.
    page.evaluate("""() => {const key='deep-space-404-v1',s=JSON.parse(localStorage.getItem(key));s.campaign.chapter=7;s.campaign.choices=[0,0,0,0,0,0,0];s.campaign.battles=[1,4,6];s.campaign.battle=null;s.pending=null;s.gameOver=false;s.victory=false;localStorage.setItem(key,JSON.stringify(s));}""")
    page.reload(wait_until='networkidle')
    assert page.locator('#end').is_enabled()
    page.locator('#end').click()
    assert page.locator('#cinematic').is_visible()
    page.locator('#cinemaNext').click()
    assert 'La última señal' in page.locator('#cinemaTitle').inner_text()
    page.locator('#cinemaNext').click()
    assert 'Ada Voss' in page.locator('#cinemaText').inner_text()
    page.locator('#cinemaNext').click()
    assert not page.locator('#cinematic').is_visible()
    page.locator('#campaignEndingReplay').click()
    assert page.locator('#cinematic').is_visible()
    page.locator('#cinemaSkip').click()
    assert not errors,errors
    browser.close()
    print('E2E PASS: stations, scan, navigation, surface route if landable, engineering, crew, export, reload')
