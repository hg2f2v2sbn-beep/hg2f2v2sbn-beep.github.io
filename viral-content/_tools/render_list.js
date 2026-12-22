const {chromium}=require('playwright');const fs=require('fs');const out=process.argv[2];
(async()=>{const b=await chromium.launch();for(const n of JSON.parse(fs.readFileSync(out+'/_html/jobs.json'))){
const p=await b.newPage({viewport:{width:1080,height:+(process.env.H||1920)}});await p.goto(`file://${out}/_html/${n}.html`);await p.evaluate(()=>document.fonts.ready);
const r=await p.evaluate(()=>[...document.querySelectorAll('.l,h1')].filter(e=>e.getBoundingClientRect().right>1080-30||e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.slice(0,20)));
await p.screenshot({path:`${out}/${n}_1080x${process.env.H||1920}.png`});console.log(n,r.length?r:'ok');await p.close()}await b.close()})();
