"""Visual fixture coverage, not a progression playthrough. Fixtures use the real engine and validate before loading."""
import json
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa-screenshots/visual');OUT.mkdir(parents=True,exist_ok=True)
MAPS=['ice','desert','forest','lava','rogue','station','wreck','gas','cryo','refinery','ossuary','relay','cryo-lower','ossuary-lower','relay-lower']
KEY='deep-space-404-v1'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8000/',wait_until='networkidle')
    if page.locator('#welcome').evaluate('(e)=>e.open'): page.locator('#welcomeStart').click()
    signatures=set()
    assert page.evaluate("async()=>{await navigator.serviceWorker.ready;return Boolean(await caches.match('./assets/sprites/black-horizon-atlas.png'));}")
    for name in MAPS:
        fixture=page.evaluate("""async name=>{
            const A=await import('/src/engine.mjs');const lower=name.endsWith('-lower'),id=name.replace('-lower','');
            const s=A.initial('BH-visual','expanse');
            let found;
            for(const p of s.sectors){s.location=p.id;for(let i=0;i<2;i++)if(A.fieldHorrorMap(s,i)===id){found=[p.id,i];break;}if(found)break;}
            if(!found)throw Error('No actual sector for '+name);
            s.location=found[0];s.sectors[s.location].visited=true;s.sectors[s.location].scanned=true;s.discoveries=1;
            const res=A.act(s,'fieldStart',{site:found[1],team:['ada','sam'],mode:'horror',layoutRevision:2});if(!res.ok)throw Error(res.error);
            const state=res.state,f=state.field;
            if(lower){f.items=['L'];f.horror.decoded=true;f.horror.deck=1;Object.assign(f,A.fieldPoint(A.ROOM_ANNEXES[id],'T'));f.horror.annexSeen=Array.from({length:187},(_,i)=>i);}
            else{f.horror.seen=Array.from({length:187},(_,i)=>i);}
            if(!A.validateSave(state))throw Error('invalid art fixture '+name);
            localStorage.setItem('deep-space-404-v1',JSON.stringify(state));
            const pref=JSON.parse(localStorage.getItem('deep-space-404-prefs-v1')||'{}');pref.station='surface';pref.motion=false;localStorage.setItem('deep-space-404-prefs-v1',JSON.stringify(pref));
            return {name,map:f.map,lower};
        }""",name)
        page.reload(wait_until='networkidle')
        assert page.locator('#fieldCanvas').is_visible(),name
        page.wait_for_function("document.querySelector('#fieldCanvas').dataset.art==='atlas'")
        label=page.locator('#fieldArtLabel').inner_text()
        assert ('NIVEL INFERIOR' in label)==name.endswith('-lower'),(name,label)
        image=page.locator('#fieldCanvas').evaluate("c=>c.toDataURL()")
        assert image not in signatures,name
        signatures.add(image)
        page.locator('#fieldCanvas').screenshot(path=str(OUT/(name+'.png')))
    # Crew visual fixture; each portrait canvas must have a unique signature.
    page.evaluate("""async()=>{const A=await import('/src/engine.mjs');localStorage.setItem('deep-space-404-v1',JSON.stringify(A.initial('BH-portrait','campaign')));const pref=JSON.parse(localStorage.getItem('deep-space-404-prefs-v1')||'{}');pref.station='crew';localStorage.setItem('deep-space-404-prefs-v1',JSON.stringify(pref));}""")
    page.reload(wait_until='networkidle')
    portraits=page.locator('#crew canvas.crew-portrait')
    assert portraits.count()==5
    assert portraits.evaluate_all('els=>new Set(els.map(c=>c.toDataURL())).size')==5
    for i in range(5):
        assert portraits.nth(i).evaluate('c=>c.width===84 && c.height===104')
        data=portraits.nth(i).evaluate('c=>c.toDataURL()').split(',',1)[1]
        (OUT/('portrait-'+str(i+1)+'.png')).write_bytes(base64.b64decode(data))
    page.locator('#crew').screenshot(path=str(OUT/'crew-panel.png'))
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
    page.screenshot(path=str(OUT/'crew-mobile.png'),full_page=True)
    page.set_viewport_size({'width':1280,'height':800})
    # Rendering fixtures for the five actual outcome IDs; not progression evidence.
    endings={'truth':[0,0,0,0,0,0,0],'archive':[1,1,1,1,1,1,0],'seal':[0,1,2,0,1,2,1],'become':[2,2,2,2,2,2,2],'cross':[0,1,0,1,0,1,2]}
    for outcome,choices in endings.items():
        page.evaluate("""async choices=>{const A=await import('/src/engine.mjs'),s=A.initial('BH-ending','campaign');s.campaign.chapter=7;s.campaign.choices=choices;s.campaign.battles=[1,4,6];s.victory=true;s.gameOver=true;if(!A.validateSave(s))throw Error('invalid ending fixture');localStorage.setItem('deep-space-404-v1',JSON.stringify(s));const pref=JSON.parse(localStorage.getItem('deep-space-404-prefs-v1')||'{}');pref.station='bridge';localStorage.setItem('deep-space-404-prefs-v1',JSON.stringify(pref));}""",choices)
        page.reload(wait_until='networkidle')
        page.locator('#campaignEndingReplay').click()
        page.locator('#cinemaNext').click()
        image=page.locator('#cinemaIllustration')
        assert image.get_attribute('src').endswith('ending-'+outcome+'.svg'),outcome
        image.evaluate('(img)=>img.decode()')
        assert image.evaluate('img=>img.naturalWidth===600')
        image.screenshot(path=str(OUT/('ending-'+outcome+'.png')))
        page.locator('#cinemaSkip').click()
    assert not errors,errors
    print('VISUAL FIXTURES PASS',json.dumps({'decks':len(signatures),'portraits':5,'errors':errors}))
    browser.close()
