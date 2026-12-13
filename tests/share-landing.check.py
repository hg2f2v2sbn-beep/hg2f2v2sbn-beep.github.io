"""12/13 공유 링크로 들어온 사람 첫 화면 점검 (로컬 서버, 운영 API 호출 없음)
실행: 저장소 루트에서 python3 -m http.server 8771 후 python3 tests/share-landing.check.py"""
from playwright.sync_api import sync_playwright
import json, os
BASE = 'http://localhost:8771'
OUT = os.environ.get('SHOT_DIR', '/tmp/share-type'); os.makedirs(OUT, exist_ok=True)
res = []
def ok(c, m): res.append(('PASS' if c else 'FAIL') + '  ' + m)

def page(b, ua, sent):
    ctx = b.new_context(user_agent=ua, viewport={'width': 390, 'height': 844}) if ua else b.new_context()
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    def handle(r):
        u = r.request.url
        if u.startswith(BASE): return r.continue_()
        if '/api/track' in u:
            try: sent.append(json.loads(r.request.post_data or '{}'))
            except Exception: pass
        if '/api/invite' in u and r.request.method == 'GET':
            return r.fulfill(status=200, content_type='application/json', body='{"ok":true,"name":"민지","year":1994,"month":7,"day":21,"hour":null,"minute":null,"gender":"여"}')
        if 'workers.dev' in u: return r.fulfill(status=200, content_type='application/json', body='{"ok":true,"compatInviteReady":true}')
        return r.abort()
    pg.route('**/*', handle)
    return ctx, pg, errs

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ua, label in [(None, 'desktop'), ('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0', 'kakaotalk-ios'), ('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36 Instagram 300.0', 'instagram-android')]:
        sent = []
        ctx, pg, errs = page(b, ua, sent)
        pg.goto(BASE + '/s-eul.html'); pg.wait_for_timeout(3500)
        url = pg.url
        ok('from=type-eul' in url and 'utm_medium=type' in url, f'[{label}] s-eul → 유형 첫 화면 주소로 이동 ({url.split("8771")[1]})')
        sheet = pg.evaluate("(()=>{const e=document.getElementById('gLandSheet');return e?e.innerText:null})()")
        ok(bool(sheet) and '부드러운 카리스마' in sheet and '당신은 어떤 유형인가요' in sheet, f'[{label}] "친구의 사주 유형을 확인했어요" 화면 + 친구 유형 이름')
        if label != 'desktop':
            pg.locator('#gLandSheet .gInvBox').screenshot(path=f'{OUT}/land_{label}.png')
        pg.fill('#gLandBirth', '19981345'); pg.click('#gLandGo'); pg.wait_for_timeout(200)
        ok('정확히' in pg.evaluate("document.getElementById('gLandMsg').textContent"), f'[{label}] 잘못된 생년월일은 안내')
        pg.fill('#gLandBirth', '19980315'); pg.click('#gLandG button[data-v="남"]'); pg.click('#gLandGo'); pg.wait_for_timeout(2200)
        act = pg.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id)")
        ok(act == ['result'], f'[{label}] 바로 내 사주 결과로 {act}')
        c = pg.evaluate("(()=>{try{return {y:chart.input.year,m:chart.input.month,d:chart.input.day,g:chart.input.gender,hu:chart.input.hourUnknown}}catch(e){return null}})()")
        ok(c == {'y': 1998, 'm': 3, 'd': 15, 'g': '남', 'hu': True}, f'[{label}] 입력값 그대로 계산 (시간 모름) {c}')
        ok(pg.evaluate("!!document.querySelector('#resultView .gType')"), f'[{label}] 결과에 내 사주 유형 카드')
        pg.wait_for_timeout(1500)
        names = [x.get('name') for x in sent if x.get('ev') == 'share']
        ok('land_type_view' in names and 'land_type_submit' in names, f'[{label}] 첫 화면 노출·입력 완료 집계 {names}')
        # 같은 탭에서 다시 열면 또 띄우지 않음
        pg.goto(BASE + '/?utm_source=share&utm_medium=type&utm_campaign=eul&from=type-eul#home'); pg.wait_for_timeout(2500)
        ok(not pg.evaluate("!!document.getElementById('gLandSheet')"), f'[{label}] 같은 탭에서 다시 열면 반복해서 안 띄움')
        ok(not errs, f'[{label}] JS 오류 없음 {errs[:2]}')
        ctx.close()
        # 예전 링크(dm)도 같은 화면, 궁합 버튼
        ctx, pg, errs = page(b, ua, [])
        pg.goto(BASE + '/?utm_source=share&utm_medium=dm&utm_campaign=sin#home'); pg.wait_for_timeout(2500)
        sheet = pg.evaluate("(()=>{const e=document.getElementById('gLandSheet');return e?e.innerText:null})()")
        ok(bool(sheet) and '고독한 완벽주의자' in sheet, f'[{label}] 예전 공유 링크도 유형 첫 화면')
        pg.click('#gLandCompat'); pg.wait_for_timeout(500)
        ok(pg.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id)") == ['match'], f'[{label}] "친구랑 궁합도 보기" → 궁합 입력')
        ctx.close()
        # 초대 링크와 겹치지 않음 / 일반 방문엔 안 뜸
        ctx, pg, errs = page(b, ua, [])
        pg.goto(BASE + '/index.html?inv=ABCDEFGHJKLM&utm_source=share&utm_medium=type&utm_campaign=eul'); pg.wait_for_timeout(3000)
        ok(not pg.evaluate("!!document.getElementById('gLandSheet')") and pg.evaluate("!!document.getElementById('gInvSheet')"), f'[{label}] 초대 링크는 초대 화면만')
        pg.goto(BASE + '/index.html?utm_source=ig&utm_medium=social'); pg.wait_for_timeout(2000)
        ok(not pg.evaluate("!!document.getElementById('gLandSheet')"), f'[{label}] 일반 방문에는 안 뜸')
        ctx.close()
    b.close()
print('\n'.join(res))
print('\nFAIL' if any(r.startswith('FAIL') for r in res) else '\nALL PASS', sum(r.startswith('PASS') for r in res), '/', len(res))
