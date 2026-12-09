// 공개되는 모든 JS 파일과 HTML 안의 <script>가 문법 오류 없이 읽히는지 검사 (배포 허용 목록 기준)
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const wf=fs.readFileSync(path.join(ROOT,'.github/workflows/site-bootstrap-and-pages.yml'),'utf8');
const list=(wf.match(/<<'SITE_ALLOWLIST'\n([\s\S]*?)\n\s*SITE_ALLOWLIST/)||[])[1].split('\n').map(s=>s.trim()).filter(Boolean);
let fail=0,js=0,inline=0;const bad=[];
for(const f of list){
  const p=path.join(ROOT,f);if(!fs.existsSync(p)){bad.push(`${f}: 허용 목록에 있는데 파일이 없음`);continue;}
  if(f.endsWith('.js')){js++;try{new vm.Script(fs.readFileSync(p,'utf8'),{filename:f})}catch(e){bad.push(`${f}: ${e.message}`)}}
  if(f.endsWith('.html')){
    const s=fs.readFileSync(p,'utf8');const re=/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;let m,i=0;
    while((m=re.exec(s))){i++;const attrs=m[1]||'';if(/\bsrc=/.test(attrs)||/type=["']?(application\/(ld\+)?json|text\/template|importmap)/i.test(attrs)||!m[2].trim())continue;
      inline++;const code=m[2];try{new vm.Script(/type=["']?module/i.test(attrs)?code.replace(/^\s*(import|export)\b.*$/gm,''):code,{filename:`${f}#script${i}`})}catch(e){bad.push(`${f} <script> ${i}번째: ${e.message}`)}}
  }
}
// 배포 단계는 저장소 맨 위의 파일이 허용 목록에 없으면 멈춘다. 병합 전에 같은 규칙으로 미리 잡는다.
for(const f of fs.readdirSync(ROOT)){
  if(!fs.statSync(path.join(ROOT,f)).isFile())continue;
  if(['README.md','.gitignore','.nojekyll','CNAME'].includes(f)||/\.(jpe?g|png|webp|svg|ico|gif)$/i.test(f))continue;
  if(!list.includes(f))bad.push(`${f}: 배포 허용 목록(site-bootstrap-and-pages.yml)에 없음 → 병합 후 배포가 멈춤`);
}
for(const b of bad)console.log('FAIL  '+b);
console.log(`검사: JS 파일 ${js}개, HTML 인라인 스크립트 ${inline}개, 실패 ${bad.length}건`);
process.exit(bad.length?1:0);
