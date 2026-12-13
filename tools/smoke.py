"""Smoke-test the website or single-file export in a disposable browser profile.

Requires Python 3.10+, websocket-client and Chromium, Chrome or Edge.
"""
import argparse
import functools
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import time
from urllib.request import ProxyHandler, build_opener
import websocket

ROOT = Path(__file__).resolve().parents[1]


class QuietFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def wait(test, label, timeout=90):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        result = test()
        if result:
            return result
        time.sleep(.15)
    raise TimeoutError(label)


def smoke(profile, browser, url, phones=False):
    proc = subprocess.Popen([
        browser, '--headless=new', '--no-first-run', '--disable-background-networking',
        '--enable-unsafe-swiftshader', '--remote-debugging-port=0',
        '--user-data-dir=' + str(profile), url,
    ])
    ws = None
    try:
        port_file = profile / 'DevToolsActivePort'
        wait(lambda: port_file.is_file() and port_file.stat().st_size, 'browser startup')
        port = port_file.read_text().splitlines()[0]
        opener = build_opener(ProxyHandler({}))

        def locate():
            with opener.open(f'http://127.0.0.1:{port}/json/list') as reply:
                return next((x for x in json.load(reply) if x['type'] == 'page' and
                             x['url'].startswith(('file:', 'http:', 'https:'))), None)

        tab = wait(locate, 'game tab')
        ws = websocket.create_connection(tab['webSocketDebuggerUrl'], suppress_origin=True, timeout=100)
        seq = 0

        def call(method, **params):
            nonlocal seq
            seq += 1
            ws.send(json.dumps(dict(id=seq, method=method, params=params)))
            while True:
                res = json.loads(ws.recv())
                if res.get('method') == 'Runtime.exceptionThrown':
                    details = res['params']['exceptionDetails']
                    raise RuntimeError(details.get('exception', {}).get('description', str(details))[:550])
                if res.get('id') == seq:
                    if 'error' in res:
                        raise RuntimeError(res['error'])
                    return res['result']

        def js(expr):
            r = call('Runtime.evaluate', expression=expr, returnByValue=True, userGesture=True)
            if 'exceptionDetails' in r:
                raise RuntimeError(str(r)[:420])
            return r['result'].get('value')

        def click(selector):
            js(f'document.querySelector({json.dumps(selector)}).click()')

        def resize(w, h, phone):
            call('Emulation.setDeviceMetricsOverride', width=w, height=h, mobile=phone, deviceScaleFactor=1)
            time.sleep(.42)

        def ready():
            error = js("document.querySelector('#error')?.innerText")
            if error:
                raise RuntimeError(error)
            return js("document.querySelector('#teaGo')?.hidden === false")

        call('Runtime.enable')
        resize(1160, 720, False)
        wait(ready, 'game startup')
        assert js("['grass','paper','cover'].every(id => document.getElementById(id).naturalWidth > 0)")
        errors = js("performance.getEntriesByType('resource').filter(x => x.responseStatus >= 400).map(x => x.name.slice(0,135))")
        assert not errors, errors
        click('#openGuide')
        assert js("document.querySelector('#guide').open")
        assert js("document.querySelectorAll('#guideTabs button').length === 4")
        for section in range(1, 5):
            click(f'#guideTabs button:nth-child({section})')
            assert js("[1,2,3,4].includes(document.querySelectorAll('#guideList [data-launch]').length)")
        click('#guideTabs button:nth-child(3)')
        assert js("document.querySelector('#guideList [data-launch=printGo]') && !document.querySelector('#guidePaging').hidden")
        click('#guideNext')
        assert js("document.querySelector('#guideList [data-launch=explore]') !== null")
        click('#guideTabs button:first-child')
        click('#guideList [data-launch=castGo14]')
        assert js("!document.querySelector('#guide').open")
        click('#switch15')
        wait(lambda: js("!document.querySelector('#stage15').hidden && document.querySelector('#model15').width > 200"), 'model')
        if phones:
            resize(390, 844, True)
        click('#roster14 button:nth-child(2)')
        click('#range15 button:nth-child(3)')
        assert js("document.querySelector('#fullName14').innerText === '阿蘅'")
        if phones:
            resize(844, 390, True)
        click('#roster14 button:nth-child(3)')
        assert js("document.querySelector('#fullName14').innerText === '祝伯'")
        click('#switch15')
        assert not js("document.querySelector('#gardenGuides').checked")
        click('#visit14')
        wait(lambda: js("document.body.classList.contains('freeShops')"), 'tea house approach')
        assert not js("document.querySelector('#teaNear').offsetWidth")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            wait(lambda: js("document.querySelector('#teaNear').offsetWidth > 0"), 'walk into tea house')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        click('#teaNear')
        wait(lambda: js("!document.querySelector('#teaPlay').hidden"), 'tea house')
        click('#teaPicks button:nth-child(4)')
        assert js("document.querySelector('#teaSeq').innerText.includes('添火')")
        bad = js("performance.getEntriesByType('resource').filter(x => x.responseStatus >= 400).map(x => x.name.slice(0,135))")
        assert not bad, bad
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'reloading')
        # Ciyun's stairs occupy the same x/z positions on different storeys.
        # Enter from the path, climb the first flight, then walk back down.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        assert js("document.querySelectorAll('#guideList [data-launch]').length === 4")
        click('#guideList [data-launch=ciyunGo]')
        wait(lambda: js("document.querySelector('#region').textContent === '慈云南径'"), 'Ciyun path')
        for k, targets in [('w', ['一层 · 松风', '下层折梯']), ('s', ['一层 · 松风', '慈云南径'])]:
            code = 'Key' + k.upper()
            call('Input.dispatchKeyEvent', type='keyDown', code=code, key=k)
            try:
                for label in targets:
                    wait(lambda: js("document.querySelector('#region').textContent === " + json.dumps(label)), label)
                    assert js("document.querySelector('#nineWalk').hidden")
            finally:
                call('Input.dispatchKeyEvent', type='keyUp', code=code, key=k)
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Ciyun')
        # Cross the two gates and the middle stone bridge on foot. Neither
        # exhibit should capture input from the main road.
        click('#openGuide')
        click('#guideTabs button:nth-child(3)')
        click('#guideList [data-launch=forecourtGo]')
        wait(lambda: js("document.querySelector('#region').textContent === '大宫门'"), 'main gate')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for label in ['门内广场', '御河石桥', '二宫门', '正大光明 · 前庭']:
                wait(lambda: js("document.querySelector('#region').textContent === " + json.dumps(label)), label)
                assert js("document.querySelector('#nineWalk').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from the forecourt')
        # Approach the ferry on foot. Only the deck should expose the action.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        click('#guideNext')
        click('#guideList [data-launch=qianhuGo]')
        wait(lambda: js("document.querySelector('#region').textContent === '前湖 · 南渡'"), 'south shore')
        assert js("document.querySelector('#nineWalk').hidden")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            wait(lambda: js("!document.querySelector('#nineWalk').hidden && document.querySelector('#nineAction').textContent === '舟行九洲'"), 'on deck')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        click('#nineAction')
        wait(lambda: js("document.querySelector('#nineWalk').hidden && document.querySelector('#region').textContent === '前湖 · 兰舟'"), 'cast off')
        wait(lambda: js("!document.querySelector('#nineWalk').hidden && document.querySelector('#nineAction').textContent === '舟行南岸'"), 'north landing', 160)
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Qianhu')
        # The central line goes through all four halls without auto-opening
        # a petition. Check the region text in both HTTP and bundled builds.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        click('#guideNext')
        click('#guideList [data-launch=qinGo]')
        wait(lambda: js("document.querySelector('#region').textContent === '勤政亲贤 · 南门'"), 'Qinzheng gate')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for label in ['勤政殿', '无逸斋', '岚庭', '澄怀堂', '勤政亲贤']:
                wait(lambda: js("document.querySelector('#region').textContent === " + json.dumps(label)), label)
                assert js("document.querySelector('#qinDesk').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Qinzheng')
        # Walk across the existing channel to the new gatehouse. Leave the
        # centreline clear for visitors who do not stop at the listening desk.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(3):
            click('#guideNext')
        click('#guideList [data-launch=tongyuGo]')
        wait(lambda: js("document.body.classList.contains('freeGarden')"), 'Bitong riverbank')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for region in ('桐溪木桥', '桐荫门', '书院西庭'):
                wait(lambda: js("document.querySelector('#region').textContent === " + json.dumps(region)), region)
                assert js("document.querySelector('#tongRain').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Tongyin gate')
        # The public keyboard path also exercises the closed-scope offline build.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(3):
            click('#guideNext')
        click('#guideList [data-launch=skyGo]')
        wait(lambda: js("document.querySelector('#region').textContent === '上下天光 · 柳径'"), 'Sky path')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for region in ('临湖木梯', '天光寻影'):
                wait(lambda: js("document.querySelector('#region').textContent === " + json.dumps(region)), region)
                assert js("document.querySelector('#skyScroll').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        wait(lambda: js("!document.querySelector('#skyScroll').hidden && document.querySelector('.skySilk img').naturalWidth > 1000"), 'Sky painting')
        for u,v in ((.16,.81),(.8,.235),(.54,.812),(.92,.88)):
            js("""(() => {
                const el=document.querySelector('.skySilk'),r=el.getBoundingClientRect();
                el.dispatchEvent(new MouseEvent('click',{clientX:r.x+r.width*%s,clientY:r.y+r.height*%s}));
            })()""" % (u,v))
        assert js("document.querySelectorAll('#skyScroll .found').length===4 && !!document.querySelector('#skyScroll a[download]')")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyS', key='s')
        try:
            wait(lambda: js("document.querySelector('#region').textContent === '上下天光 · 柳径'"), 'Back down from Sky')
            assert js("document.querySelector('#skyScroll').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyS', key='s')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Sky')
        assert js("localStorage.getItem('YuanMing.skyScroll.1')==='15'")
        # Interact from the public guide, so this also tests the offline single file.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(3):
            click('#guideNext')
        click('#guideList [data-launch=xingGo]')
        wait(lambda: js("document.querySelector('#region').textContent === '杏林小径'"), 'Apricot path')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            wait(lambda: js("document.querySelector('#region').textContent === '杏畦引水'"), 'West desk')
            assert js("document.querySelector('#xingWater').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        wait(lambda: js("!document.querySelector('#xingWater').hidden && document.querySelector('.xingSilk img').naturalWidth>1000"), 'Water board')
        for i, turns in enumerate([3, 3, 1, 3, 2, 1, 3, 1, 0]):
            for _ in range(turns):
                click(f'.xingTiles button:nth-child({i+1})')
        assert js("document.querySelectorAll('.xingOut .wet').length===3 && !document.querySelector('#xingWater a').hidden")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyS', key='s')
        try:
            wait(lambda: js("document.querySelector('#region').textContent === '杏林小径'"), 'Back to apricots')
            assert js("document.querySelector('#xingWater').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyS', key='s')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from the vegetable garden')
        assert js("JSON.parse(localStorage.getItem('YuanMing.apricot.1')).earned")
        # Walk through the gallery and both doors, then wait for the centre shoal.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(4):
            click('#guideNext')
        click('#guideList [data-launch=tanGo]')
        wait(lambda: js("document.querySelector('#region').textContent==='坦坦荡荡'"), 'South path')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for name in ('观鱼南廊', '坦坦荡荡', '观鱼池'):
                wait(lambda: js(f"document.querySelector('#region').textContent==='{name}'"), name)
            assert js("document.querySelector('#tanAlbum').hidden")
            wait(lambda: js("document.querySelector('#region').textContent==='观鱼池 · 丹顶'"), 'Pond rim')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        wait(lambda: js("!document.querySelector('#tanWatch').hidden && localStorage.getItem('YuanMing.tanFish.1')==='2'"), 'White fish')
        assert js("document.querySelector('#tanAlbum img').naturalWidth>1000")
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'return from the pond')
        assert js("localStorage.getItem('YuanMing.tanFish.1')==='2'")
        # Reach the upper studio solely by walking, then restore the five sections.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(4):
            click('#guideNext')
        click('#guideList [data-launch=ruGo]')
        wait(lambda: js("document.querySelector('#region').textContent==='书阁北阶'"), 'Library stairs')
        for direction, region in [('W', '楼梯转角'), ('A', '西廊'), ('S', '书阁北廊'), ('A', '书阁缀卷')]:
            call('Input.dispatchKeyEvent', type='keyDown', code='Key'+direction, key=direction.lower())
            try:
                wait(lambda: js(f"document.querySelector('#region').textContent==='{region}'"), region)
            finally:
                call('Input.dispatchKeyEvent', type='keyUp', code='Key'+direction, key=direction.lower())
        wait(lambda: js("!document.querySelector('#ruScroll').hidden && document.querySelector('#ruScroll img').naturalWidth>1000"), 'Scroll desk')
        for piece in [1, 3, 2, 4, 4, 5]:
            click(f'#ruScroll section button:nth-child({piece})')
        assert js("document.querySelector('#ruScroll .joined') && !document.querySelector('#ruScroll a').hidden")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyD', key='d')
        try:
            wait(lambda: js("document.querySelector('#ruScroll').hidden"), 'Close scroll by walking')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyD', key='d')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'return from the library')
        assert js("JSON.parse(localStorage.getItem('YuanMing.ruScroll.1')).earned")
        # A blank card is never marked as completed just by walking past the desk.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(4):
            click('#guideNext')
        click('#guideList [data-launch=changGo]')
        wait(lambda: js("document.querySelector('#region').textContent==='长春仙馆 · 正馆'"), 'Changchun main hall')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            wait(lambda: js("document.querySelector('#region').textContent==='松鹤题笺'"), 'Crane desk')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        wait(lambda: js("!document.querySelector('#changCard').hidden"), 'Crane stationery')
        assert js("document.querySelector('#changCard a').hidden")
        click('#changCard nav:nth-of-type(1) button:nth-child(2)')
        click('#changCard nav:nth-of-type(2) button:nth-child(3)')
        cx, cy = js("(()=>{const r=document.querySelector('#changCard canvas').getBoundingClientRect();return [r.x+.095*r.width,r.y+.59*r.height]})()")
        for event in ('mousePressed', 'mouseReleased'):
            call('Input.dispatchMouseEvent', type=event, x=cx, y=cy, button='left', clickCount=1)
        assert js("!document.querySelector('#changCard a').hidden && document.querySelector('#changCard canvas').toDataURL().length>100000")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyS', key='s')
        try:
            wait(lambda: js("document.querySelector('#changCard').hidden"), 'Step away from desk')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyS', key='s')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'return from Changchun')
        card = js("JSON.parse(localStorage.getItem('YuanMing.songhe.1'))")
        assert card['title'] == 1 and card['seal'] == 2 and card['placed'] and abs(card['x']-146)<5
        # Cross the existing east bridge, turn north and collect the first bird.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(4):
            click('#guideNext')
        click('#guideList [data-launch=wanGo]')
        for direction, names in [('W', ['万方安和 · 东桥', '水殿东门', '万方安和 · 东翼']), ('D', ['桃汀归燕'])]:
            call('Input.dispatchKeyEvent', type='keyDown', code='Key'+direction, key=direction.lower())
            try:
                for name in names:
                    wait(lambda: js(f"document.querySelector('#region').textContent==='{name}'"), name)
            finally:
                call('Input.dispatchKeyEvent', type='keyUp', code='Key'+direction, key=direction.lower())
        wait(lambda: js("!document.querySelector('#wanAlbum').hidden"), 'East screen')
        assert js("document.querySelector('#wanAlbum a').hidden")
        cx, cy = js("(()=>{const r=document.querySelector('#wanAlbum button').getBoundingClientRect();return [r.x+.66*r.width,r.y+.24*r.height]})()")
        for event in ('mousePressed', 'mouseReleased'):
            call('Input.dispatchMouseEvent', type=event, x=cx, y=cy, button='left', clickCount=1)
        assert js("document.querySelectorAll('#wanAlbum .wanGot').length===1")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyA', key='a')
        try:
            wait(lambda: js("document.querySelector('#wanAlbum').hidden"), 'Walk away from silk')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyA', key='a')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'return from Wanfang')
        assert js("localStorage.getItem('YuanMing.wan.birds.1')==='1'")
        # Walk from the south bank past the open gate and up to the studio.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(5):
            click('#guideNext')
        click('#guideList [data-launch=wulingGo]')
        wait(lambda: js("document.querySelector('#region').textContent==='武陵南径'"), 'Wuling south bank')
        call('Input.dispatchKeyEvent', type='keyDown', code='ShiftLeft', key='Shift')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for name in ('武陵溪桥', '武陵南门', '桃花涧', '山馆前阶', '武陵春色 · 正馆'):
                wait(lambda: js(f"document.querySelector('#region').textContent==='{name}'"), name)
            call('Input.dispatchKeyEvent', type='keyUp', code='ShiftLeft', key='Shift')
            wait(lambda: js("document.querySelector('#region').textContent==='武陵春色 · 堂心'"), 'Main room')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
            call('Input.dispatchKeyEvent', type='keyUp', code='ShiftLeft', key='Shift')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyA', key='a')
        try:
            wait(lambda: js("document.querySelector('#region').textContent==='桃溪拂雾'"), 'Western desk')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyA', key='a')
        wait(lambda: js("!document.querySelector('#wulingMist').hidden && document.querySelector('#wulingMist img').naturalWidth===1536"), 'Misty silk')
        for x, y in [(.18, .86), (.49, .52), (.81, .21)]:
            cx, cy = js(f"(()=>{{const r=document.querySelector('#wulingMist canvas').getBoundingClientRect();return [r.x+{x}*r.width,r.y+{y}*r.height]}})()")
            for event in ('mousePressed', 'mouseReleased'):
                call('Input.dispatchMouseEvent', type=event, x=cx, y=cy, button='left', clickCount=1)
        assert js("!document.querySelector('#wulingMist a').hidden")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyD', key='d')
        try:
            wait(lambda: js("document.querySelector('#wulingMist').hidden"), 'Step away from the silk')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyD', key='d')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'return from Wuling')
        assert js("localStorage.getItem('YuanMing.wuling.mist.1')==='7'")
        # Ascend the actual gallery staircase, join the six leaves, then step away.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(5):
            click('#guideNext')
        click('#guideList [data-launch=gaoGo]')
        wait(lambda: js("document.querySelector('#region').textContent==='山前平川'"), 'Gao meadow')
        call('Input.dispatchKeyEvent', type='keyDown', code='ShiftLeft', key='Shift')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for name in ('重楼前廊', '登楼木梯', '山高水长 · 上层'):
                wait(lambda: js(f"document.querySelector('#region').textContent==='{name}'"), name)
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
            call('Input.dispatchKeyEvent', type='keyUp', code='ShiftLeft', key='Shift')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyD', key='d')
        try:
            wait(lambda: js("document.querySelector('#region').textContent==='平川叠翠'"), 'Gao picture')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyD', key='d')
        wait(lambda: js("!document.querySelector('#gaoScroll').hidden"), 'Six leaves')
        for n in (2, 4, 3, 5, 4, 5):
            click(f'#gaoScroll div button:nth-child({n})')
        assert js("!document.querySelector('#gaoScroll a').hidden")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyA', key='a')
        try:
            wait(lambda: js("document.querySelector('#gaoScroll').hidden"), 'Step away from the panels')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyA', key='a')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'return from Gao')
        assert js("localStorage.getItem('YuanMing.gao.panels.1')==='012345'")
        # Walk past the desks at Bitong without opening them. The same
        # walk checks the door cutouts at the three smaller hall placements.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        click('#guideList [data-launch=bitongGo]')
        wait(lambda: js("document.querySelector('#region').textContent === '书院南径'"), 'Bitong path')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for label in ['碧桐书院', '听雨堂', '藏书斋', '竹引清泉']:
                wait(lambda: js("document.querySelector('#region').textContent === " + json.dumps(label)), label)
                assert js("document.querySelector('#bitongDesk').hidden && document.querySelector('#nineWalk').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Bitong')
        # Walk through the open bay in the southern gallery. The same sequence
        # exercises the single-file release without reaching inside its script.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        click('#guideList [data-launch=tianGo]')
        wait(lambda: js("document.body.classList.contains('freeGarden')"), 'Tianran Tuhua')
        assert js("document.querySelector('#nineWalk').hidden")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            wait(lambda: js("document.querySelector('#region').textContent === '天然图画殿'"), 'cross gallery')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        wait(lambda: js("!document.querySelector('#nineWalk').hidden"), 'frame moon gate')
        click('#nineAction')
        wait(lambda: js("!document.querySelector('#tianScroll').hidden"), 'first borrowed view')
        assert js("document.querySelector('#tianScroll .tianHead span').textContent.includes('1 / 3')")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            wait(lambda: js("document.querySelector('#tianScroll').hidden"), 'roll up on movement')
            wait(lambda: js("document.querySelector('#region').textContent === '月门小池'"), 'north steps')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Tianran Tuhua')
        # Follow the existing stone stair. Through traffic in the middle of the
        # upper deck should never open a bird painting. Move to the east to read.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        for _ in range(3):
            click('#guideNext')
        click('#guideList [data-launch=xilouGo]')
        wait(lambda: js("document.body.classList.contains('freeGarden')"), 'West gallery')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for region in ('西楼长阶', '西楼画廊'):
                wait(lambda: js("document.querySelector('#region').textContent === " + json.dumps(region)), region)
            assert js("document.querySelector('#tianBirds').hidden")
            call('Input.dispatchKeyEvent', type='keyDown', code='KeyD', key='d')
            try:
                wait(lambda: js("document.querySelector('#region').textContent.includes('杏岸双燕')"), 'spring bay')
            finally:
                call('Input.dispatchKeyEvent', type='keyUp', code='KeyD', key='d')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        wait(lambda: js("!document.querySelector('#tianBirds').hidden"), 'spring picture')
        assert js("document.querySelector('#tianBirds a').hidden")
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyA', key='a')
        try:
            wait(lambda: js("document.querySelector('#tianBirds').hidden && !document.body.classList.contains('nearArtwork')"), 'leave picture')
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyA', key='a')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from west gallery')
        assert js("localStorage.getItem('YuanMing.xilou.1') === '1'")
        # Reach the study on foot. The scroll waits for a pause and releases
        # the movement keys without a scene change. Works in the offline bundle.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        click('#guideNext')
        click('#guideNext')
        click('#guideList [data-launch=huayueGo]')
        wait(lambda: js("document.body.classList.contains('freeGarden')"), 'Huayue path')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyW', key='w')
        try:
            for room in ['牡丹后院', '花月轩 · 画案']:
                wait(lambda: js("document.querySelector('#region').textContent === '%s'" % room), room)
            assert js("document.querySelector('#huayueDesk').hidden")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyW', key='w')
        wait(lambda: js("!document.querySelector('#huayueDesk').hidden && document.querySelector('#huayueDesk img').naturalWidth > 0"), 'handscroll')
        js("""(() => {
            const el=document.querySelector('#huayueDesk');
            for(let i=0;i<12;i++) el.dispatchEvent(new WheelEvent('wheel',{deltaY:100}));
        })()""")
        assert js("document.querySelector('#huayueDesk').dataset.part === '2'")
        for event in ('keyDown', 'keyUp'):
            call('Input.dispatchKeyEvent', type=event, code='Escape', key='Escape')
        assert js("document.querySelector('#huayueDesk').hidden")
        for event in ('keyDown', 'keyUp'):
            call('Input.dispatchKeyEvent', type=event, code='KeyE', key='e')
        wait(lambda: js("!document.querySelector('#huayueDesk').hidden"), 'unroll again')
        call('Input.dispatchKeyEvent', type='keyDown', code='KeyS', key='s')
        try:
            wait(lambda: js("document.querySelector('#region').textContent === '镂月开云'"), 'back through the gate')
            assert js("document.querySelector('#huayueDesk').hidden && !document.body.classList.contains('nearArtwork')")
        finally:
            call('Input.dispatchKeyEvent', type='keyUp', code='KeyS', key='s')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Huayue')
        assert js("localStorage.getItem('YuanMing.huayue.1') === '7'")
        # Check the default free visit and the opt-in guided route in the same profile.
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        click('#guideList [data-launch=peonyGo]')
        wait(lambda: js("document.body.classList.contains('freeGarden')"), 'Louyue entrance')
        assert js("document.querySelector('#nineWalk').hidden && !document.querySelector('#peonyBook').open")
        for event in ('keyDown', 'keyUp'):
            call('Input.dispatchKeyEvent', type=event, code='KeyH', key='h')
        wait(lambda: js("document.querySelector('#gardenGuides').offsetWidth > 0"), 'journal')
        click('#gardenGuides')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'guide preference')
        assert js("document.querySelector('#gardenGuides').checked")
        click('#teaGo')
        click('#teaIn')
        click('#teaIn')
        assert js("document.querySelector('#teaSeq').innerText.includes('添火')")
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning to the cover')
        click('#openGuide')
        click('#guideTabs button:nth-child(2)')
        click('#guideList [data-launch=peonyGo]')
        wait(lambda: js("document.querySelector('#nineAction').textContent === '去正殿'"), 'garden path')
        click('#nineAction')
        wait(lambda: js("document.querySelector('#nineAction').textContent === '入画寻芳'"), 'flower table')
        click('#nineAction')
        wait(lambda: js("document.querySelector('#peonyBook').open"), 'artwork')
        for fx, fy in [(.275, .624), (.403, .45), (.242, .277), (.281, .056)]:
            js('''(() => {
              const el=document.querySelector('#peonyPainting'),r=el.getBoundingClientRect();
              el.dispatchEvent(new MouseEvent('click',{clientX:r.left+%s*r.width,clientY:r.top+%s*r.height}));
            })()''' % (fx, fy))
        assert js("document.querySelector('#peonyPage').textContent.includes('4 / 4')")
        click('#peonyClose')
        call('Page.reload')
        time.sleep(1.6)
        wait(ready, 'returning from Louyue')
        click('#openGuide')
        click('#guideTabs button:nth-child(3)')
        click('#guideList [data-launch=axisGo]')
        wait(lambda: js("document.querySelector('#nineAction').textContent === '前殿题签'"), 'south entrance')
        # Walk on the ground all the way to the shore using only normal keyboard input.
        for code, key in [('ShiftLeft', 'Shift'), ('KeyW', 'W')]:
            call('Input.dispatchKeyEvent', type='keyDown', code=code, key=key)
        try:
            wait(lambda: js("document.querySelector('#nineAction').textContent === '坐看风荷'"), 'walk three halls to Houhu')
        finally:
            for code, key in [('KeyW', 'W'), ('ShiftLeft', 'Shift')]:
                call('Input.dispatchKeyEvent', type='keyUp', code=code, key=key)
        click('#nineReturn')
        click('#nineAtlas [data-site="0"]')
        click('#nineGo')
        wait(lambda: js("document.querySelector('#nineAction').textContent === '前殿题签'"), 'return to the first hall')
        click('#nineAction')
        wait(lambda: js("document.querySelector('#nineAction').textContent === '题签'"), 'writing desk')
        click('#nineAction')
        wait(lambda: js("document.querySelector('#axisScroll').open && !document.querySelector('#axisConfirm').disabled"), 'painting')
        click('#axisChoices button:nth-child(2)')
        click('#axisConfirm')
        assert js("document.querySelector('#axisScroll').dataset.stage === '1' && document.querySelector('#axisChoices button:nth-child(2)').getAttribute('aria-pressed') === 'true'")
        click('#axisClose')
        wait(lambda: js("!document.querySelector('#axisRevisit').hidden"), 'revisit desk')
        click('#axisRevisit')
        assert js("document.querySelector('#axisScroll').dataset.stage === '1'")
        click('#axisClose')
        for event in ('keyDown', 'keyUp'):
            call('Input.dispatchKeyEvent', type=event, code='KeyM', key='m')
        click('#spots button:nth-child(2)')
        click('#nineMapButton')
        assert js("document.querySelector('#nineAtlas').open && document.querySelectorAll('#nineAtlas [data-site]').length === 11")
        click('#nineAtlas [data-site="9"]')
        click('#nineGo')
        wait(lambda: js("!document.querySelector('#nineWalk').hidden"), 'spring court')
        click('#nineAction')
        wait(lambda: js("document.querySelector('#nineAction').textContent === '自由走动'"), 'garden walk')
        click('#nineAction')
        for event in ('keyDown', 'keyUp'):
            call('Input.dispatchKeyEvent', type=event, code='KeyM', key='m')
        click('#spots button:nth-child(5)')
        assert js("!document.querySelector('#panel').hidden && !document.querySelector('#book').hidden")
        layouts = [(1160, 720)]
        if phones:
            layouts.extend([(390, 844), (844, 390), (320, 568), (568, 320)])
        for width, height in layouts:
            resize(width, height, width < 900)
            click('#mapGuide')
            assert js("document.querySelector('#guide').open")
            assert js("""['#guide','#book','#mapSide','#book .heading'].every(q => {
                const el = document.querySelector(q);
                return el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1;
            })"""), (width, height)
            click('#guideClose')
            assert js("document.querySelector('#spots button:nth-child(5)').classList.contains('sel')")
        click('#mapGuide')
        click('#guideTabs button:first-child')
        click('#guideList [data-launch=teaGo]')
        assert js("document.body.classList.contains('inTea13') && !document.querySelector('#guide').open")
        print('OK: startup, artwork, activity book, free walk, Ciyun stairs, forecourt, Bitong bridge and halls, Sky pavilion and scroll, Apricot irrigation, Tan fishpond, Rugu stairs and scroll, Changchun crane card, Wanfang east bridge and silk, Wuling bridges and mist, Gao staircase and panels, Tianran Tuhua, West gallery, Louyue, Huayue, three halls, scroll, Nine Isles, garden walk, map, Qianhu ferry, Qinzheng, 3D viewer, tea, saved progress')
    finally:
        if ws:
            ws.close()
        proc.terminate()
        try:
            proc.wait(timeout=8)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()


def main():
    arg = argparse.ArgumentParser()
    arg.add_argument('--browser', help='Path to Chromium, Chrome or Edge')
    arg.add_argument('--offline', action='store_true')
    arg.add_argument('--phones', action='store_true', help='Also test legacy phone layouts')
    args = arg.parse_args()
    browser = args.browser or next((shutil.which(x) for x in
                                  ('msedge', 'chromium', 'chromium-browser', 'google-chrome', 'chrome')
                                  if shutil.which(x)), None)
    if not browser:
        for folder in ('ProgramFiles(x86)', 'ProgramFiles', 'LOCALAPPDATA'):
            for file in ('Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe'):
                path = Path(os.environ.get(folder, '')) / file
                if path.is_file():
                    browser = str(path)
                    break
    if not browser:
        arg.error('Pass --browser with the path to an installed browser')
    with tempfile.TemporaryDirectory(prefix='ym-qa-', ignore_cleanup_errors=True) as temp:
        if args.offline:
            file = ROOT / 'dist' / 'index.html'
            assert file.is_file(), 'Run tools/offline.py first'
            smoke(Path(temp), browser, file.as_uri(), args.phones)
        else:
            with ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(QuietFiles, directory=str(ROOT))) as server:
                threading.Thread(target=server.serve_forever, daemon=True).start()
                try:
                    smoke(Path(temp), browser, 'http://127.0.0.1:%d/' % server.server_port, args.phones)
                finally:
                    server.shutdown()


if __name__ == '__main__':
    main()
