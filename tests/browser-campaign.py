"""Full campaign in Chromium: no state writes or calls to act on the live game."""
import json
from pathlib import Path
from collections import deque
from playwright.sync_api import sync_playwright
OUT=Path('qa-screenshots')
OUT.mkdir(exist_ok=True)
KEY='deep-space-404-v1'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8000/',wait_until='networkidle')
    page.evaluate("async () => {window.qaEngine=await import('/src/engine.mjs')}")
    if page.locator('#welcome').evaluate('(e)=>e.open'):
        page.locator('#welcomeStart').click()
    def state():
        return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",KEY)
    def station(name):
        if page.locator('body').get_attribute('data-station')!=name:
            page.locator(f'.station-tab[data-station="{name}"]').click()
    def snap(name):
        page.screenshot(path=str(OUT/(name+'.png')),full_page=True,animations='disabled')
    page.once('dialog',lambda d:d.accept())
    page.locator('#campaignNew').click()
    snap('01-prologo')
    page.locator('#cinemaSkip').click()
    snap('02-black-horizon-deck')
    page.screenshot(path=str(OUT/'02-command-viewport.png'),animations='disabled')
    assert page.locator('#tacticalCrewStatus .tactical-crew-card').count()==5
    assert page.locator('#bhOrders').is_visible()
    assert page.locator('#tacticalRooms button').count()==10
    s=state()
    assert s['campaign']['chapter']==0
    steps=0
    seen_chapters=set()
    boss_screens=set()
    map_shot=False
    targets=[0,11,35,45,55,61,71]
    kinds=['scan','battle','eva','scan','battle','scan','battle']
    def read_layout():
        return page.evaluate("(key)=>window.qaEngine.fieldLayout(JSON.parse(localStorage.getItem(key)).field)",KEY)
    def path_to(rows,start,token,unlocked):
        q=deque([(start,[])])
        seen={start}
        while q:
            (x,y),path=q.popleft()
            if rows[y][x]==token:
                return path
            for key,dx,dy in [('ArrowUp',0,-1),('ArrowDown',0,1),('ArrowLeft',-1,0),('ArrowRight',1,0)]:
                nx,ny=x+dx,y+dy
                if not(0<=ny<len(rows) and 0<=nx<len(rows[ny])) or (nx,ny) in seen:
                    continue
                tile=rows[ny][nx]
                if tile in '#~P' or (tile=='D' and not unlocked):
                    continue
                seen.add((nx,ny))
                q.append(((nx,ny),path+[key]))
        raise AssertionError('No reachable '+token)
    while steps<400:
        s=state()
        assert s and not(s['gameOver'] and not s['victory']),s
        if s['victory']:
            break
        c=s['campaign'];ch=c['chapter'];sector=s['sectors'][s['location']]
        if ch==7:
            station('bridge')
            page.locator('#end').click()
            steps+=1
            continue
        if s['pending']:
            page.locator('#options button:not([disabled])').first.click()
        elif c['battle']:
            station('bridge')
            if ch not in boss_screens:
                snap('boss-'+str(ch+1))
                boss_screens.add(ch)
            label='Pulso iónico' if c['battle']['shield']>0 else 'Misil' if s['resources']['parts']>=3 else 'Láser'
            page.locator('#combatActions button').filter(has_text=label).click()
        elif s['location']==targets[ch] and sector['scanned'] and page.evaluate("(key)=>window.qaEngine.campaignReady(JSON.parse(localStorage.getItem(key)))",KEY):
            station('bridge')
            seen_chapters.add(ch)
            snap('capitulo-'+str(ch+1))
            page.locator('#campaignChoices button').first.click()
        elif any(s['systems'][k]<threshold for k,threshold in [('engine',42),('life',45),('hull',45)]) and s['resources']['parts']>=8:
            station('orbital')
            for k,threshold,i in [('engine',42,1),('life',45,2),('hull',45,0)]:
                if s['systems'][k]<threshold:
                    page.locator('#systems .system').nth(i).locator('button').click()
                    break
        elif not sector['scanned']:
            station('orbital');page.locator('#scan').click()
        elif not sector['harvested']:
            station('orbital');page.locator('#harvest').click()
        elif s['location']==targets[ch] and kinds[ch]=='battle':
            station('bridge');page.locator('#campaignFight').click()
        elif s['location']==targets[ch] and kinds[ch]=='eva':
            station('surface')
            page.locator('#fieldMode').select_option('rooms')
            page.locator('#expCrew1').select_option('ada')
            page.locator('#expCrew2').select_option('sam')
            page.locator('#fieldStart').click()
            assert state()['field']
            snap('eva-inicio')
            for token in ['K','O','S']:
                field=state()['field']
                rows=read_layout()['rows']
                for direction in path_to(rows,(field['x'],field['y']),token,'K' in field['items']):
                    # Only inspect the state to choose an available pulse. The UI executes it.
                    f=state()['field']
                    z=f['horror']['enemy']
                    if z['hp'] and f['horror']['ammo'] and abs(z['x']-f['x'])+abs(z['y']-f['y'])<=4 and (z['x']==f['x'] or z['y']==f['y']):
                        page.locator('#fieldCanvas').press('f')
                    page.locator('#fieldCanvas').press(direction)
                    assert state()['field'],'EVA ended before extraction'
                    steps+=1
                page.locator('#fieldCanvas').press('e')
                steps+=1
                if token=='O':
                    snap('eva-objetivo')
            assert not state().get('field')
            assert state()['expeditionHistory'][0]['success']
        else:
            station('nav')
            page.locator('#destinationSelect').select_option(str(targets[ch]))
            if not map_shot:
                snap('03-black-horizon-atlas')
                map_shot=True
            if page.locator('#nextHop').is_disabled():
                station('orbital')
                assert page.locator('#fuelRecovery').is_enabled(),'no fuel recovery'
                page.locator('#fuelRecovery').click()
            else:
                page.locator('#nextHop').click()
        steps+=1
    s=state()
    assert s['victory'] and s['campaign']['chapter']==7 and seen_chapters==set(range(7)),s
    assert len(s['campaign']['battles'])==3
    assert not errors,errors
    assert page.locator('#cinematic').is_visible()
    page.locator('#cinemaNext').click()
    assert 'La última señal' in page.locator('#cinemaTitle').inner_text()
    snap('final')
    page.locator('#cinemaSkip').click()
    page.reload(wait_until='networkidle')
    assert state()['victory']
    print('FULL CAMPAIGN PASS',json.dumps({'steps':steps,'day':s['day'],'chapters':s['campaign']['chapter'],'bosses':s['campaign']['battles'],'resources':s['resources']}))
    browser.close()
