// Builds one self-contained HTML per screen size (CSS flattened for that width, images inlined) for html_to_figma.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const SITE = path.resolve('site');
const mime = { svg:'image/svg+xml', jpg:'image/jpeg', png:'image/png' };
const dataUri = f => { const p = path.join(SITE, f); const e = path.extname(f).slice(1); return `data:${mime[e]};base64,${fs.readFileSync(p).toString('base64')}`; };
(async () => {
  const b = await chromium.launch();
  for (const [w, h, label] of [[1440, 900, 'Desktop'], [834, 1112, 'Tablet'], [390, 844, 'Phone']]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto('file://' + SITE + '/marketplace.html'); await p.waitForTimeout(600);
    await p.addStyleTag({ content: fs.readFileSync(path.join(SITE, 'css/styles.css'), 'utf8') });
    const out = await p.evaluate(async ({ w, h, label }) => {
      // 1. flatten the stylesheet for this viewport
      let css = '';
      const flat = r => {
        if (r instanceof CSSMediaRule) { if (matchMedia(r.conditionText).matches) { [...r.cssRules].forEach(flat); } }
        else if (r instanceof CSSKeyframesRule) { /* skip */ }
        else { css += r.cssText + '\n'; }
      };
      [...document.styleSheets].filter(s => s.ownerNode && s.ownerNode.tagName === 'STYLE').forEach(s => { try { [...s.cssRules].forEach(flat); } catch (e) {} });
      document.documentElement.classList.remove('js');
      document.querySelectorAll('.reveal').forEach(e => e.classList.remove('reveal'));
      // 2. page frame (body content without scripts and dialogs)
      const body = document.body.cloneNode(true);
      body.querySelectorAll('script, dialog, .skip-link').forEach(e => e.remove());
      const frames = [`<div class="frame" data-name="${label} · Marketplace" style="width:${w}px;background:#f6f9f8">${body.innerHTML}</div>`];
      // 3. item dialog
      document.querySelectorAll('.market-card__open')[1].click(); await new Promise(r => setTimeout(r, 300));
      const item = document.getElementById('item-body').innerHTML; document.getElementById('item-dialog').close();
      document.getElementById('open-inbox').click(); await new Promise(r => setTimeout(r, 200));
      const inbox = document.querySelector('#inbox-dialog .market-dialog__inner').innerHTML; document.getElementById('inbox-dialog').close();
      const wrap = (name, id, inner) => `<div class="frame" data-name="${label} · ${name}" style="width:${w}px;min-height:${h}px;background:#5a6e6d;display:flex;align-items:${w < 700 ? 'flex-start' : 'center'};justify-content:center;padding:${w < 700 ? 8 : 16}px;box-sizing:border-box"><div class="market-dialog" ${id ? `id="${id}"` : ''} style="position:static;display:block;margin:0">${w >= 700 && id !== 'inbox-dialog' ? '' : ''}<div class="market-dialog__inner">${inner}</div></div></div>`;
      frames.push(wrap('Item detail', '', item));
      frames.push(wrap('Messages from buyers', 'inbox-dialog', inbox));
      return { css, frames };
    }, { w, h, label });
    let html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><style>${out.css}\nbody{margin:0}.frame{margin:0 0 40px 0}.market-dialog[open],.market-dialog{animation:none!important}</style></head><body style="background:#e8eeed">${out.frames.join('\n')}</body></html>`;
    html = html.replace(/(src|href)="(images\/[^"]+)"/g, (m, a, f) => a === 'src' ? `src="${dataUri(f)}"` : m);
    html = html.replace(/url\((["']?)\.\.\/(images\/[^)"']+)\1\)/g, (m, q, f) => `url("${dataUri(f)}")`);
    html = html.replace(/url\((["']?)(images\/[^)"']+)\1\)/g, (m, q, f) => `url("${dataUri(f)}")`);
    fs.writeFileSync(`shots/fig-${label}.html`, html); console.log(label, (html.length / 1024) | 0, 'KB', (html.match(/<img/g) || []).length, 'imgs');
    await p.close();
  }
  await b.close();
})();
