// Captures every screen and state of the web render at 390x844 @2x. usage: node preview/shoot_all.js outdir
const {spawn} = require('child_process'); const http = require('http'); const WebSocket = require('ws'); const fs = require('fs');
const out = process.argv[2]; fs.mkdirSync(out, {recursive: true});
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9337', 'about:blank'], {stdio: 'ignore'});
const get = u => new Promise((res, rej) => http.get(u, r => {let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));}).on('error', rej));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs; for (let i = 0; i < 40; i++) {try {tabs = await get('http://127.0.0.1:9337/json'); break;} catch (e) {await sleep(250);}}
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.on('open', r));
  let id = 0; const pend = {}; ws.on('message', m => {const d = JSON.parse(m); if (d.id && pend[d.id]) pend[d.id](d.result);});
  const send = (method, params = {}) => new Promise(r => {const i = ++id; pend[i] = r; ws.send(JSON.stringify({id: i, method, params}));});
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: false});
  const click = async label => {
    const r = await send('Runtime.evaluate', {returnByValue: true, expression: `(()=>{const e=[...document.querySelectorAll('[aria-label]')].filter(x=>x.getAttribute('aria-label')==${JSON.stringify(label)}).sort((a,b)=>(b.getAttribute('role')=='tab')-(a.getAttribute('role')=='tab'))[0];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`});
    const p = r.result.value; if (!p) {console.error('missing', label); return;}
    await send('Input.dispatchMouseEvent', {type: 'mousePressed', x: p[0], y: p[1], button: 'left', clickCount: 1}); await sleep(90);
    await send('Input.dispatchMouseEvent', {type: 'mouseReleased', x: p[0], y: p[1], button: 'left', clickCount: 1}); await sleep(500);
  };
  const drag = async () => {
    const r = await send('Runtime.evaluate', {returnByValue: true, expression: `(()=>{const e=document.querySelector('[role=slider],[aria-valuetext],[aria-roledescription]')||[...document.querySelectorAll('div')].find(x=>x.textContent==='Swipe to Confirm'&&x.getBoundingClientRect().height>40);if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y+b.height/2,b.width]})()`});
    const p = r.result.value; if (!p) {console.error('no swipe'); return;}
    const y = p[1], x0 = p[0] + 28; await send('Input.dispatchMouseEvent', {type: 'mousePressed', x: x0, y, button: 'left', clickCount: 1});
    for (let i = 1; i <= 14; i++) { await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: x0 + (p[2] - 60) * i / 14, y, button: 'left'}); await sleep(35); }
    await send('Input.dispatchMouseEvent', {type: 'mouseReleased', x: x0 + p[2] - 60, y, button: 'left', clickCount: 1}); await sleep(1500);
  };
  const shot = async name => {await sleep(900); const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(`${out}/${name}.png`, Buffer.from(r.data, 'base64'));};
  const open = async q => {await send('Page.navigate', {url: 'file://' + process.cwd() + '/preview/out/index.html?' + q}); await sleep(1800);};
  const keys = async s => {for (const k of s) await click('Key ' + k);};
  await open('r=home'); await shot('01-home');
  await open('r=home&hide=1'); await shot('02-home-balance-hidden');
  await open('r=home'); await click('New action'); await shot('03-quick-actions-sheet');
  await open('r=wallet'); await shot('04-wallet');
  await open('r=cards'); await shot('05-cards');
  await open('r=cards&frozen=1'); await shot('06-cards-frozen');
  await open('r=profile'); await shot('07-profile');
  await open('r=send'); await shot('08-send-empty');
  await keys('250'); await shot('09-send-amount');
  await click('Continue'); await shot('10-send-confirm-sheet');
  await drag(); await shot('11-send-done');
  await open('r=add'); await shot('12-add-money-empty');
  await keys('100'); await shot('13-add-money-amount');
  await open('r=bills'); await shot('14-bills-list');
  await open('r=bills,billpay:b1'); await shot('15-bill-pay');
  await open('r=notifications'); await shot('16-notifications');
  await open('r=qr'); await shot('17-qr');
  await open('r=about'); await shot('18-about');
  ws.close(); ch.kill(); process.exit(0);
})();
