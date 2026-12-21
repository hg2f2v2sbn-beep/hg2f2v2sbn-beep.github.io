const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2];
const jobs = JSON.parse(fs.readFileSync(`${out}/_html/jobs.json`, 'utf8'));
(async () => {
  const b = await chromium.launch();
  for (const j of jobs) {
    const p = await b.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 });
    await p.goto(`file://${out}/_html/${j.name}.html`);
    await p.evaluate(() => document.fonts.ready);
    const issues = await p.evaluate(() => {
      const r = [];
      const H = innerHeight, W = innerWidth;
      for (const box of document.querySelectorAll('.wrap,.c,.cta')) {
        const br = box.getBoundingClientRect();
        for (const el of box.querySelectorAll('*')) {
          const e = el.getBoundingClientRect();
          if (e.height && (e.bottom > br.bottom + 1 || e.right > br.right + 1)) r.push('overflow: ' + el.className + ' ' + el.textContent.slice(0, 20) + ` (${Math.round(e.bottom)}>${Math.round(br.bottom)})`);
        }
      }
      for (const el of document.querySelectorAll('body *')) {
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === 'visible' && el.children.length === 0) r.push('hscroll: ' + el.textContent.slice(0, 20));
      }
      const fams = [...document.fonts].filter(f => f.status === 'loaded').length;
      if (!fams) r.push('NO FONTS LOADED');
      return r;
    });
    const dir = j.h === 1920 ? 'reels' : 'feed';
    fs.mkdirSync(`${out}/${dir}`, { recursive: true });
    const fname = j.h === 1920 ? `${j.series||"S01"}_reels_${j.name.slice(1).padStart(2,'0')}_1080x1920.png` : `${j.series||"S01"}_card_${j.name}_1080x1350.png`;
    await p.screenshot({ path: `${out}/${dir}/${fname}` });
    console.log(fname, issues.length ? issues : 'ok');
    await p.close();
  }
  await b.close();
})();
