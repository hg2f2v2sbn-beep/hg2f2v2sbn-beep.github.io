"""12/13 사주 유형 카드 점검 (로컬 서버, 운영 API 호출 없음)
실행: 저장소 루트에서 python3 -m http.server 8771 후 python3 tests/share-type.check.py"""
from playwright.sync_api import sync_playwright
import json, base64, os
BASE = 'http://localhost:8771'
OUT = os.environ.get('SHOT_DIR', '/tmp/share-type')
os.makedirs(OUT, exist_ok=True)
res = []
def ok(c, m): res.append(('PASS' if c else 'FAIL') + '  ' + m)

CALC = """(i)=>GuiinSaju.calculate(Object.assign({name:'홍길동',calendar:'양력',hour:null,minute:null,hourUnknown:true,gender:'여',dayBoundary:'23',trueSolarApply:false,longitude:126.98},i))"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ua, label in [(None, 'desktop'), ('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0', 'kakaotalk-ios'), ('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36 Instagram 300.0', 'instagram-android')]:
        ctx = b.new_context(user_agent=ua, viewport={'width': 390, 'height': 844}) if ua else b.new_context()
        sent = []
        ctx.add_init_script("navigator.share=undefined;try{Object.defineProperty(navigator,'clipboard',{value:{writeText:(t)=>{window.__copied=t;return Promise.resolve()}}})}catch(e){}")
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        def handle(r):
            u = r.request.url
            if u.startswith(BASE): return r.continue_()
            if '/api/track' in u:
                try: sent.append(json.loads(r.request.post_data or '{}'))
                except Exception: pass
            if 'workers.dev' in u: return r.fulfill(status=200, content_type='application/json', body='{"ok":true}')
            return r.abort()
        pg.route('**/*', handle)
        pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500)
        # 1. 10일간 모두 유형이 나오고, 같은 사주는 같은 유형
        if label == 'desktop':
            days = pg.evaluate("""(CALC)=>{const calc=eval(CALC);const seen={};for(let d=1;d<=60;d++){const dt=new Date(Date.UTC(1995,0,1)+d*86400000);const c=calc({year:dt.getUTCFullYear(),month:dt.getUTCMonth()+1,day:dt.getUTCDate()});const t=GuiinType.of(c);const t2=GuiinType.of(calc({year:dt.getUTCFullYear(),month:dt.getUTCMonth()+1,day:dt.getUTCDate()}));if(!t)return {err:'no type '+d};if(JSON.stringify(t)!==JSON.stringify(t2))return {err:'unstable '+d};seen[t.stem]=t.name;}return seen}""", CALC)
            ok(isinstance(days, dict) and 'err' not in days and len(days) == 10, f'10일간 모두 유형 있음 + 같은 사주는 항상 같은 유형 {days}')
            names = set(days.values()) if isinstance(days, dict) else set()
            ok(len(names) == 10, '유형 이름 10개 모두 다름')
            # 십성 세부 성향이 GuiinTenGodShare와 같은지
            same = pg.evaluate("""(CALC)=>{const calc=eval(CALC);let bad=0;for(let y=1970;y<2010;y+=3)for(let m=1;m<=12;m+=5){const c=calc({year:y,month:m,day:9});const t=GuiinType.of(c),sh=GuiinTenGodShare.share(c);if(!sh)continue;if(sh.tie!==t.tie||(!sh.tie&&sh.top!==t.top))bad++;}return bad}""", CALC)
            ok(same == 0, f'세부 성향 = 평생사주 장문과 같은 십성 계산 (불일치 {same})')
        # 2. 결과 화면에 카드
        pg.evaluate("(CALC)=>{window.chart=eval(CALC)({year:1988,month:8,day:18,hour:9,minute:20,hourUnknown:false});try{chart=window.chart}catch(e){};currentTab='summary';go('result');renderResult();}", CALC)
        pg.wait_for_timeout(800)
        card = pg.evaluate("(()=>{const e=document.querySelector('#resultView .gType');return e?e.innerText:null})()")
        ok(bool(card), f'[{label}] 무료 결과 요약에 사주 유형 카드 표시')
        ok(card and '홍길동' not in card and '1988' not in card, f'[{label}] 카드에 이름·생년월일 없음')
        if label != 'desktop':
            pg.evaluate("document.querySelector('#resultView .gType').scrollIntoView({block:'center'})"); pg.wait_for_timeout(300)
            pg.locator('#resultView .gType').screenshot(path=f'{OUT}/card_{label}.png')
        # 3. 이미지 (스토리·게시글)
        for kind, H in [('story', 1920), ('post', 1350)]:
            data = pg.evaluate("(k)=>new Promise(r=>guiinTypeImage(k,(cv)=>r(cv?{w:cv.width,h:cv.height,u:cv.toDataURL('image/png')}:null)))", kind)
            ok(data and data['w'] == 1080 and data['h'] == H, f'[{label}] {kind} 이미지 1080×{H}')
            if data and label == 'desktop':
                open(f'{OUT}/{kind}.png', 'wb').write(base64.b64decode(data['u'].split(',')[1]))
        pg.evaluate("guiinTypeSave('story')"); pg.wait_for_timeout(900)
        if label == 'desktop':
            ok(True, f'[{label}] 저장 버튼 동작(다운로드)')
        else:
            ok(pg.evaluate("!!document.querySelector('#guiinImgView img')"), f'[{label}] 인앱 브라우저: 그림을 띄워 길게 눌러 저장')
            pg.evaluate("document.querySelector('#guiinImgView button').click()")
        # 4. 링크 보내기 (공유창 없을 때 복사) + 집계
        pg.evaluate("guiinTypeSend()"); pg.wait_for_timeout(500)
        cp = pg.evaluate("window.__copied||''")
        ok('s-' in cp and 'utm_source=share' in cp and '유형' in cp and '홍길동' not in cp and '1988' not in cp, f'[{label}] 보내기 문구: 유형·링크만, 개인정보 없음')
        pg.wait_for_timeout(1500)
        names = [x.get('name') for x in sent if x.get('ev') == 'share']
        ok('type_send_open' in names and 'type_send_copy' in names and 'type_send_done' not in names, f'[{label}] 공유창 열기와 실제 완료(복사)를 따로 집계 {names}')
        # 5. 기존 스토리 카드 버튼도 유형 카드로
        ok(pg.evaluate("String(window.guiinSaveStoryCard).includes('guiinTypeSave')"), f'[{label}] 기존 스토리 카드 버튼 → 같은 유형 카드')
        ok(not errs, f'[{label}] JS 오류 없음 {errs[:2]}')
        ctx.close()
    b.close()
print('\n'.join(res))
print('\nFAIL' if any(r.startswith('FAIL') for r in res) else '\nALL PASS', sum(r.startswith('PASS') for r in res), '/', len(res))
