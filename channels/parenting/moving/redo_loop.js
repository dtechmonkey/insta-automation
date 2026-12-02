// In-page Gemini loop for redo jobs (redo/jobs.json): each job uploads its slide's base picture into a new chat
// and asks for one big pose edit. Images go to IndexedDB "cine"/"imgs" as "redo:<key>"; log in localStorage "rlog".
// Pasted into the Gemini tab with the javascript tool (eval is blocked by Trusted Types). Stop: window.__stop = true.
window.__redo = async (reverse = false) => {  // reverse: a second tab working from the end (background tabs are throttled; run B in a visible window)
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const db = await new Promise(r => { const q = indexedDB.open('cine', 1); q.onupgradeneeded = () => q.result.createObjectStore('imgs'); q.onsuccess = () => r(q.result); });
  const get = k => new Promise(r => { const q = db.transaction('imgs').objectStore('imgs').get(k); q.onsuccess = () => r(q.result); });
  const put = (k, v) => new Promise(r => { const t = db.transaction('imgs', 'readwrite'); t.objectStore('imgs').put(v, k); t.oncomplete = r; });
  const log = m => { const l = JSON.parse(localStorage.getItem('rlog') || '[]'); l.push(new Date().toLocaleTimeString() + (reverse ? ' B ' : ' ') + m); localStorage.setItem('rlog', JSON.stringify(l.slice(-300))); window.__state = m; };
  if (!window.__patched) { const orig = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if (this.type === 'file') { window.__fi = this; return; } return orig.call(this); }; window.__patched = true; }
  let jobs = JSON.parse(localStorage.getItem('rjobs'));
  if (reverse) jobs = jobs.reverse();
  for (const job of jobs) {
    if (window.__stop) { log('stopped'); return; }
    if (await get('redo:' + job.key)) { if (reverse) { log('met other loop'); return; } continue; }
    const l = JSON.parse(localStorage.getItem('rlog') || '[]');
    if (l.slice(-4).some(x => x.endsWith('waiting ' + job.key))) { if (reverse) { log('met other loop'); return; } continue; }
    const nc = document.querySelector('a[aria-label="New chat"], a[href="/app"]') || [...document.querySelectorAll('a')].find(a => a.innerText.trim() === 'New chat');
    nc.click(); await sleep(3000);
    let ed = document.querySelector('rich-textarea .ql-editor');
    ed.focus(); document.execCommand('selectAll'); document.execCommand('delete'); await sleep(300);  // the shared draft from other tabs
    window.__fi = null;
    document.querySelector('button[aria-label="Upload & tools"]').click(); await sleep(1200);
    [...document.querySelectorAll('button[aria-label^="Upload files"]')].filter(b => b.offsetParent).pop().click(); await sleep(1500);
    if (!window.__fi) { log('NO FILE INPUT ' + job.key); break; }
    const blob = await get('base:' + job.base);
    const dt = new DataTransfer(); dt.items.add(new File([blob], job.base, { type: 'image/jpeg' }));
    window.__fi.files = dt.files; window.__fi.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(6000);  // upload
    ed = document.querySelector('rich-textarea .ql-editor');
    ed.focus(); document.execCommand('selectAll'); document.execCommand('delete');
    document.execCommand('insertText', false, job.text); await sleep(700);
    const before = new Set([...document.querySelectorAll('model-response img')].map(x => x.src));
    for (let k = 0; k < 30; k++) { const b = document.querySelector('button[aria-label="Send message"]'); if (b && !b.disabled) b.click(); await sleep(2500); const e = document.querySelector('rich-textarea .ql-editor'); if (!e || !e.innerText.trim()) break; }
    log('waiting ' + job.key);
    let ok = false;
    for (let k = 0; k < 360; k++) {
      const imgs = [...document.querySelectorAll('model-response img')].filter(x => x.naturalWidth > 400 && !before.has(x.src));
      if (imgs.length) { const im = imgs[imgs.length - 1]; await sleep(1500); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); await put('redo:' + job.key, c.toDataURL('image/png')); ok = true; break; }
      const resp = document.querySelectorAll('model-response');
      if (k > 25 && resp.length && !document.querySelector('button[aria-label*="Stop"]')) {
        const txt = resp[resp.length - 1].innerText.replace(/Gemini said/g, '').replace(/\s+/g, ' ').trim();
        if (txt.length > 25 && !/creating your image/i.test(txt)) { log('NO IMAGE ' + job.key + ': ' + txt.slice(0, 160)); break; }
      }
      await sleep(1000);
    }
    if (!ok) { if (/limit/i.test(window.__state)) { window.__stop = true; } continue; }
    log('done ' + job.key);
  }
  log('REDO FINISHED');
};
