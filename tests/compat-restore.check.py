from playwright.sync_api import sync_playwright
import json
res=[]
def ok(c,m): res.append(('PASS' if c else 'FAIL')+'  '+m)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  for ua,label in [(None,'desktop'),('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0','kakaotalk-ios'),('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36 Instagram 300.0','instagram-android')]:
    ctx=b.new_context(user_agent=ua) if ua else b.new_context()
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://localhost:8771') else r.abort())
    pg.goto('http://localhost:8771/index.html');pg.wait_for_timeout(2500)
    pg.evaluate("go('match')")
    pg.evaluate("""()=>{const set=(id,v)=>{const e=document.getElementById(id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};
      set('aName','테스트A');set('aYear','1995');set('aMonth','3');set('aDay','14');set('aHour','9');set('aMin','30');
      set('bName','테스트B');set('bYear','1993');set('bMonth','11');set('bDay','2');set('bHour','');}""")
    pg.evaluate("submitMatch()");pg.wait_for_timeout(1200)
    k1=pg.evaluate("guiinPaidResourceKey('PREMIUM_COMPAT')")
    ok(bool(k1),f'[{label}] 궁합 계산 후 결제 키 생성')
    # Toss 복귀처럼 새로 열기
    pg.goto('http://localhost:8771/index.html?ret=1#matchResult');pg.wait_for_timeout(2500)
    act=pg.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id)")
    k2=pg.evaluate("guiinPaidResourceKey('PREMIUM_COMPAT')")
    ok(act==['matchResult'],f'[{label}] 새로고침 후 궁합 결과 화면 유지 {act}')
    ok(k1==k2,f'[{label}] 새로고침 후 같은 결제 키로 복원')
    ok(pg.evaluate("!!document.querySelector('#matchView .matchHero')"),f'[{label}] 궁합 결과 내용 다시 그려짐')
    # 이미 결제한 궁합 → 결과 화면으로
    pg.evaluate("guiinShowOwnedCompat()");pg.wait_for_timeout(400)
    ok(pg.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id)")==['matchResult'],f'[{label}] 이미 결제한 궁합은 입력 화면이 아니라 결과 화면으로')
    # 저장값 없을 때 matchResult 진입 → 입력 화면
    pg.evaluate("localStorage.removeItem('guiin_last_match_v1')")
    pg.goto('http://localhost:8771/index.html?fresh=1#matchResult');pg.wait_for_timeout(2500)
    ok(pg.evaluate("[...document.querySelectorAll('.screen.active')].map(e=>e.id)")==['match'],f'[{label}] 저장값 없으면 궁합 입력 화면')
    ok(not errs,f'[{label}] JS 오류 없음 {errs[:2]}')
    ctx.close()
  b.close()
print('\n'.join(res))
