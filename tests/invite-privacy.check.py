"""12/12 초대 링크 개인정보 점검 (로컬 서버 + 가짜 API, 운영 서버에는 아무 요청도 보내지 않음)
실행: python3 -m http.server 8771 (저장소 루트) 후 python3 tests/invite-privacy.check.py"""
from playwright.sync_api import sync_playwright
import json
BASE = 'http://localhost:8771'
res = []
def ok(c, m): res.append(('PASS' if c else 'FAIL') + '  ' + m)
INVITER = {"ok": True, "name": "민지", "year": 1994, "month": 7, "day": 21, "hour": 14, "minute": 30, "gender": "여"}

def wire(pg, sent):
    def handle(r):
        u = r.request.url
        if u.startswith(BASE):
            return r.continue_()
        if 'workers.dev' in u or 'gwiinsaju' in u and '/api/' in u:
            if '/health' in u:
                return r.fulfill(status=200, content_type='application/json', body=json.dumps({"ok": True, "compatInviteReady": True}))
            if '/api/invite' in u and r.request.method == 'POST' and not u.endswith('/done'):
                sent.append(json.loads(r.request.post_data or '{}'))
                return r.fulfill(status=201, content_type='application/json', body=json.dumps({"ok": True, "token": "ABCDEFGHJKLM"}))
            if '/api/invite' in u and r.request.method == 'GET':
                return r.fulfill(status=200, content_type='application/json', body=json.dumps(INVITER))
            return r.fulfill(status=200, content_type='application/json', body='{"ok":true}')
        return r.abort()
    pg.route('**/*', handle)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ua, label in [(None, 'desktop'), ('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0', 'kakaotalk-ios')]:
        # ---------- A. 초대하는 사람 ----------
        ctx = b.new_context(user_agent=ua) if ua else b.new_context()
        ctx.add_init_script("navigator.share=undefined;try{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.resolve()}})}catch(e){}")
        pg = ctx.new_page(); errs = []; sent = []
        pg.on('pageerror', lambda e: errs.append(str(e))); wire(pg, sent)
        pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500)
        pg.evaluate("""()=>{window.chart=GuiinSaju.calculate({name:'김민지',calendar:'양력',year:1994,month:7,day:21,hour:14,minute:30,hourUnknown:false,gender:'여',dayBoundary:'23',trueSolarApply:false,longitude:126.98});try{chart=window.chart}catch(e){}}""")
        pg.evaluate("guiinInviteCreate()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("!!document.getElementById('gInvAsk')"), f'[{label}] 보내기 전 안내 화면이 뜸')
        txt = pg.evaluate("document.getElementById('gInvAsk').innerText")
        ok('내 이름만' in txt and '7일' in txt, f'[{label}] 안내에 "이름만 보임 · 7일 만료" 문구')
        ok(pg.evaluate("document.getElementById('gInvHour')&&!document.getElementById('gInvHour').checked"), f'[{label}] 태어난 시간 체크는 기본 꺼짐')
        pg.evaluate("guiinInviteSend()"); pg.wait_for_timeout(800)
        ok(len(sent) == 1 and sent[0].get('hour') is None and sent[0].get('minute') is None, f'[{label}] 체크 안 하면 시간은 보내지 않음 {sent[-1:]}')
        pg.evaluate("guiinInviteCreate()"); pg.wait_for_timeout(200)
        pg.evaluate("document.getElementById('gInvHour').checked=true;guiinInviteSend()"); pg.wait_for_timeout(800)
        ok(len(sent) == 2 and sent[1].get('hour') == 14, f'[{label}] 체크하면 시간도 보냄')
        ok(not errs, f'[{label}] 초대하는 쪽 JS 오류 없음 {errs[:2]}')
        ctx.close()

        # ---------- B. 초대받은 사람 ----------
        ctx = b.new_context(user_agent=ua) if ua else b.new_context()
        pg = ctx.new_page(); errs = []; sent = []
        pg.on('pageerror', lambda e: errs.append(str(e))); wire(pg, sent)
        pg.goto(BASE + '/index.html?inv=ABCDEFGHJKLM'); pg.wait_for_timeout(3000)
        ok(pg.evaluate("!!document.getElementById('gInvSheet')"), f'[{label}] 초대 화면이 뜸')
        sheet = pg.evaluate("document.getElementById('gInvSheet').innerText")
        ok('1994' not in sheet and '07' not in sheet.replace('0721', ''), f'[{label}] 초대 화면에 초대한 사람 생일 없음')
        pg.fill('#gInvName', '지훈'); pg.fill('#gInvBirth', '19960305')
        pg.evaluate("guiinInviteGo()"); pg.wait_for_timeout(1800)
        act = pg.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id)")
        ok(act == ['matchResult'], f'[{label}] 바로 궁합 결과로 {act}')
        mv = pg.evaluate("document.getElementById('matchView').innerText")
        ok('생년월일 비공개' in mv, f'[{label}] 결과 화면에 상대 생일 대신 "생년월일 비공개"')
        ok('1994.7.21' not in mv and '1994년 7월 21일' not in mv, f'[{label}] 결과 화면에 초대한 사람 생일 없음')
        ok('1996.3.5' in mv, f'[{label}] 내 생일은 그대로 보임')
        fields = pg.evaluate("['bName','bYear','bMonth','bDay','bHour','bMin'].map(i=>(document.getElementById(i)||{}).value||'')")
        ok(all(v == '' for v in fields), f'[{label}] 궁합 입력칸에서 상대 정보 지움 {fields}')
        ls = pg.evaluate("localStorage.getItem('guiin_last_match_v1')")
        ok(ls is None, f'[{label}] 기기 저장소(localStorage)에 초대한 사람 생일 안 남김')
        ss = pg.evaluate("sessionStorage.getItem('guiin_last_match_inv_v1')")
        ok(bool(ss) and '"_inv":true' in ss, f'[{label}] 결제 복귀용으로 이 탭에만 임시 저장')
        k1 = pg.evaluate("guiinPaidResourceKey('PREMIUM_COMPAT')")
        # 결제 후 토스에서 돌아온 것처럼 같은 탭에서 다시 열기
        pg.goto(BASE + '/index.html?ret=1#matchResult'); pg.wait_for_timeout(2800)
        act = pg.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id)")
        ok(act == ['matchResult'], f'[{label}] 결제 복귀 후 궁합 결과 복원 {act}')
        k2 = pg.evaluate("guiinPaidResourceKey('PREMIUM_COMPAT')")
        ok(bool(k1) and k1 == k2, f'[{label}] 복원 후 같은 결제 키 (구매 연결 유지)')
        ok('생년월일 비공개' in pg.evaluate("document.getElementById('matchView').innerText"), f'[{label}] 복원 후에도 상대 생일 비공개')
        ok(not errs, f'[{label}] 초대받는 쪽 JS 오류 없음 {errs[:2]}')
        ctx.close()

        # ---------- C. 일반 궁합은 그대로 ----------
        ctx = b.new_context(user_agent=ua) if ua else b.new_context()
        pg = ctx.new_page(); errs = []; wire(pg, [])
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + '/index.html'); pg.wait_for_timeout(2500)
        pg.evaluate("go('match')")
        pg.evaluate("""()=>{const set=(id,v)=>{const e=document.getElementById(id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};
          set('aName','테스트A');set('aYear','1995');set('aMonth','3');set('aDay','14');set('bName','테스트B');set('bYear','1993');set('bMonth','11');set('bDay','2');}""")
        pg.evaluate("submitMatch()"); pg.wait_for_timeout(1200)
        mv = pg.evaluate("document.getElementById('matchView').innerText")
        ok('1993.11.2' in mv and '비공개' not in mv, f'[{label}] 직접 입력한 궁합은 상대 생일 그대로 표시')
        ok(bool(pg.evaluate("localStorage.getItem('guiin_last_match_v1')")), f'[{label}] 직접 입력한 궁합은 기존처럼 기기에 저장 (결제 복귀용)')
        ok(not errs, f'[{label}] 일반 궁합 JS 오류 없음 {errs[:2]}')
        ctx.close()
    b.close()
print('\n'.join(res))
print('\nFAIL' if any(r.startswith('FAIL') for r in res) else '\nALL PASS', sum(r.startswith('PASS') for r in res), '/', len(res))
