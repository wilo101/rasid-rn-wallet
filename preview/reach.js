// Proves on a small viewport that every key and Continue can be scrolled into view and pressed.
const {spawn} = require('child_process'); const http = require('http'); const WebSocket = require('ws'); const fs = require('fs');
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9336', 'about:blank'], {stdio: 'ignore'});
const get = u => new Promise((res, rej) => http.get(u, r => {let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));}).on('error', rej));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs; for (let i = 0; i < 40; i++) {try {tabs = await get('http://127.0.0.1:9336/json'); break;} catch (e) {await sleep(250);}}
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.on('open', r));
  let id = 0; const pend = {}; ws.on('message', m => {const d = JSON.parse(m); if (d.id && pend[d.id]) pend[d.id](d.result);});
  const send = (method, params = {}) => new Promise(r => {const i = ++id; pend[i] = r; ws.send(JSON.stringify({id: i, method, params}));});
  const ev = async e => (await send('Runtime.evaluate', {returnByValue: true, awaitPromise: true, expression: e})).result.value;
  await send('Page.enable');
  const cases = [['320x568 zoom1', 320, 568, 1], ['390x844 zoom1.3 (text-size proxy)', 390, 844, 1.3], ['320x568 zoom1.3', 320, 568, 1.3]];
  for (const [name, w, h, z] of cases) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: false});
    await send('Page.navigate', {url: 'file://' + process.cwd() + '/preview/out/index.html?r=send'}); await sleep(1800);
    await ev(`document.documentElement.style.zoom=${z}`); await sleep(500);
    const res = {};
    for (const label of ['Key 1','Key 2','Key 3','Key 4','Key 5','Key 6','Key 7','Key 8','Key 9','Key .','Key 0','Key delete','Continue']) {
      const ok = await ev(`(async()=>{const e=[...document.querySelectorAll('[aria-label]')].find(x=>x.getAttribute('aria-label')===${JSON.stringify(label)});if(!e)return 'missing';e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,150));const b=e.getBoundingClientRect();const vh=window.innerHeight,vw=window.innerWidth;const top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);const hit=top&&(e===top||e.contains(top));return (b.top>=0&&b.bottom<=vh&&b.left>=0&&b.right<=vw&&hit)?'reachable':'NOT reachable'})()`);
      res[label] = ok;
    }
    const bad = Object.entries(res).filter(([k, v]) => v !== 'reachable');
    console.log(name, bad.length ? 'PROBLEM ' + JSON.stringify(bad) : 'all 12 keys + Continue reachable and not covered');
    const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(`docs/screens/reach-${name.replace(/[^a-z0-9]+/gi, '_')}.png`, Buffer.from(r.data, 'base64'));
  }
  ws.close(); ch.kill(); process.exit(0);
})();
