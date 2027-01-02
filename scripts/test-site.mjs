#!/usr/bin/env node
/**
 * 涟光集 · 无头浏览器自测（Microsoft Edge + Chrome DevTools Protocol）
 * 用法：node scripts/test-site.mjs
 * 覆盖：控制台错误、图片加载、横向溢出、筛选、弹层、下载附件、图库灯箱、日志、主题、移动端、深链接、减弱动效、法务页与 404
 * 产物：docs/screenshot-home.png、docs/screenshot-works.png、docs/screenshot-mobile.png、.test-output/results.json
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, '.test-output');
const DOCS_DIR = path.join(ROOT, 'docs');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(DOCS_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.ico': 'image/x-icon',
};

function startServer() {
  const server = http.createServer((req, res) => {
    try {
      const u = new URL(req.url, 'http://127.0.0.1');
      let p = decodeURIComponent(u.pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.normalize(path.join(ROOT, p));
      if (!file.startsWith(ROOT)) { res.writeHead(403); res.end('forbidden'); return; }
      if (fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(file).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(path.join(ROOT, '404.html')).pipe(res);
      }
    } catch (e) { res.writeHead(500); res.end('server error'); }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port })));
}

function findEdge() {
  const list = [
    process.env.EDGE_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  for (const p of list) if (fs.existsSync(p)) return p;
  throw new Error('未找到 Edge / Chrome 可执行文件');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJSON(url, opts) {
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(url, opts); if (r.ok) return await r.json(); } catch (e) {}
    await sleep(250);
  }
  throw new Error('CDP 端点无响应：' + url);
}

class CDP {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.handlers = new Map(); }
  async open() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => { this.ws.addEventListener('open', resolve, { once: true }); this.ws.addEventListener('error', reject, { once: true }); });
    this.ws.addEventListener('message', (ev) => {
      let msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (msg.id) {
        const p = this.pending.get(msg.id); if (!p) return;
        this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message)); else p.resolve(msg.result);
      } else if (msg.method) {
        const hs = this.handlers.get(msg.method) || [];
        hs.forEach((h) => { try { h(msg.params); } catch (e) {} });
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  on(method, fn) { if (!this.handlers.has(method)) this.handlers.set(method, []); this.handlers.get(method).push(fn); }
  waitEvent(method, timeout = 15000) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('等待事件超时：' + method)), timeout);
      const fn = (p) => { clearTimeout(t); const arr = this.handlers.get(method); arr.splice(arr.indexOf(fn), 1); resolve(p); };
      this.on(method, fn);
    });
  }
  close() { try { this.ws.close(); } catch (e) {} }
}

async function main() {
  const { server, port } = await startServer();
  const base = `http://127.0.0.1:${port}`;
  const edgePath = findEdge();
  const profileDir = path.join(OUT_DIR, 'edge-profile-' + Date.now());
  fs.mkdirSync(profileDir, { recursive: true });
  const debugPort = 9411 + Math.floor(Math.random() * 500);
  const edge = spawn(edgePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--disable-extensions', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });

  const results = [];
  const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? '  ✓' : '  ✗'} ${name}${detail ? '  — ' + detail : ''}`); };

  let cdp;
  try {
    await fetchJSON(`http://127.0.0.1:${debugPort}/json/version`);
    const target = await fetchJSON(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' });
    cdp = new CDP(target.webSocketDebuggerUrl);
    await cdp.open();
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Log.enable'); await cdp.send('Network.enable');

    const errors = [];
    const pageErrors = []; // 记录当前页面
    cdp.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') { const s = p.args.map((a) => a.value || a.description || '').join(' '); errors.push('[console] ' + s); pageErrors.push('[console] ' + s); } });
    cdp.on('Runtime.exceptionThrown', (p) => { const s = p.exceptionDetails.exception?.description || p.exceptionDetails.text; errors.push('[exception] ' + s); pageErrors.push('[exception] ' + s); });
    cdp.on('Log.entryAdded', (p) => { if (p.entry.level === 'error') { const s = `[log] ${p.entry.text} ${p.entry.url || ''}`; errors.push(s); pageErrors.push(s); } });
    cdp.on('Network.loadingFailed', (p) => { if (!p.canceled) { const s = `[network] ${p.errorText} ${p.requestId}`; errors.push(s); pageErrors.push(s); } });

    const evalJS = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error('页面脚本异常：' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    };
    const setViewport = async (width, height, mobile = false) => { await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }); };
    const goto = async (url) => {
      pageErrors.length = 0;
      const loaded = cdp.waitEvent('Page.loadEventFired', 20000);
      await cdp.send('Page.navigate', { url });
      await loaded;
      await sleep(500);
      try { await evalJS('document.fonts && document.fonts.ready.then(() => true)'); } catch (e) {}
    };
    const screenshot = async (name) => {
      const r = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      fs.writeFileSync(path.join(DOCS_DIR, name), Buffer.from(r.data, 'base64'));
    };
    const key = async (k, code = k) => {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
    };
    const click = async (selector) => evalJS(`(()=>{ const el=document.querySelector(${JSON.stringify(selector)}); if(!el) return false; el.click(); return true; })()`);

    await setViewport(1440, 900, false);
    console.log('\n[1] 桌面端首页加载与结构');
    await goto(base + '/');
    await sleep(700);
    let d = await evalJS(`({
      title: document.title,
      lang: document.documentElement.lang,
      cards: document.querySelectorAll('#projectGrid .project-card').length,
      privateCards: document.querySelectorAll('#privateGrid .private-card').length,
      privateTitles: Array.from(document.querySelectorAll('#privateGrid .private-card__title')).map(e => e.textContent),
      mailLinks: document.querySelectorAll('a[href^="mailto:"]').length,
      directDownloads: document.querySelectorAll('a[href*="releases/download/"]').length,
      oldMailGet: /邮件获取|邮箱联系获取|邮件联系获取/.test(document.body.innerText),
      leakedRepo: /wode-backup/i.test(document.documentElement.outerHTML),
      feedItems: document.querySelectorAll('#feedList .feed-item').length,
      feedCount: document.querySelector('#feedCount').textContent,
      siteLog: document.querySelectorAll('#siteLogList .sitelog__item').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      fonts: { display: document.fonts.check('16px "ZCOOL XiaoWei"') },
      fontsLoaded: Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')),
      heroImg: (()=>{ const i=document.querySelector('.portrait img'); return i && i.complete && i.naturalWidth>0; })(),
      hasData: !!window.CY_HOME_DATA,
      totals: window.CY_HOME_DATA.totals
    })`);
    check('标题与语言正确', d.title.includes('涟光集') && d.lang === 'zh-CN', d.title);
    check('10 张公开项目卡片', d.cards === 10, `cards=${d.cards}`);
    check('更新日志默认折叠显示 5 条 / 共 28 条', d.feedItems === 5 && d.feedCount === '28', `items=${d.feedItems} count=${d.feedCount}`);
    check('私有星藏 2 张卡片（番茄书阁 Windows / Android）', d.privateCards === 2 && d.privateTitles.some(t => t.includes('Windows')) && d.privateTitles.some(t => t.includes('Android')), d.privateTitles.join(' / '));
    check('全站卡片均有直链下载（10 公开 + 2 私有 = 12 个）、无邮件获取按钮', d.directDownloads === 12 && d.mailLinks > 0 && d.oldMailGet === false, `direct=${d.directDownloads} mailto=${d.mailLinks}`);
    check('页面不包含被排除的 wode-backup 仓库', d.leakedRepo === false);
    check('本站日志 7 条（最新 v1.5.0）', d.siteLog === 7, `log=${d.siteLog}`);
    check('桌面 1440px 无横向溢出', d.overflow <= 1, `overflow=${d.overflow}`);
    check('标题字体加载成功（仅站酷小薇体子集，无手写体）', d.fonts.display && !d.fontsLoaded.includes('Ma Shan Zheng'), JSON.stringify(d.fonts));
    check('首屏主视觉图片加载成功', !!d.heroImg);
    check('数据统计与实际一致（公开 10 / 28 / 81，私有 2 个 15 个版本，合计 12 个作品）', d.totals.repos === 10 && d.totals.releases === 28 && d.totals.assets === 81 && d.totals.privateRepos === 2 && d.totals.privateReleases === 15 && d.totals.totalWorks === 12, JSON.stringify(d.totals));

    // 滚动整页触发懒加载与显现
    const broken = await evalJS(`(async()=>{ const out=[]; const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const prev=document.documentElement.style.scrollBehavior; document.documentElement.style.scrollBehavior='auto'; const h=document.documentElement.scrollHeight; for(let y=0;y<h;y+=420){ window.scrollTo(0,y); await sleep(110); } await sleep(500); window.scrollTo(0,0); await sleep(400); document.documentElement.style.scrollBehavior=prev; for(const i of Array.from(document.images)){ if(i.getAttribute('src') && (!i.complete || i.naturalWidth===0)) out.push(i.currentSrc||i.src); } return out; })()`);
    check('首页全部图片加载成功（无破图）', broken.length === 0, broken.slice(0, 4).join(', '));
    await sleep(500);
    await screenshot('screenshot-home.png');
    // 私有星藏板块截图（等待显现动画完成后拍摄）
    await evalJS(`(()=>{ const prev=document.documentElement.style.scrollBehavior; document.documentElement.style.scrollBehavior='auto'; const el=document.querySelector('#private'); window.scrollTo(0, el.getBoundingClientRect().top+window.scrollY-86); document.documentElement.style.scrollBehavior=prev; })()`);
    await sleep(3200);
    await screenshot('screenshot-private.png');
    await evalJS('window.scrollTo(0,0)'); await sleep(400);

    console.log('\n[2] 作品筛选');
    for (const [f, expect] of [['android', 4], ['windows', 5], ['dsh', 3], ['all', 10]]) {
      await click(`.filter-btn[data-filter="${f}"]`);
      await sleep(350);
      const r = await evalJS(`({ n: document.querySelectorAll('#projectGrid .project-card').length, active: document.querySelector('.filter-btn.is-active').dataset.filter, names: Array.from(document.querySelectorAll('#projectGrid .project-card__title')).map(e=>e.textContent) })`);
      check(`筛选 ${f} → ${expect} 个项目`, r.n === expect && r.active === f, `names=${r.names.join(' / ')}`);
    }
    await click('a[href="#works"]'); await sleep(600);
    await screenshot('screenshot-works.png');

    console.log('\n[3] 项目详情弹层、下载附件与版本记录');
    await click('#projectGrid [data-detail="bili"]');
    await sleep(500);
    const bili = await evalJS(`({
      open: document.querySelector('#projectModal').classList.contains('is-open'),
      aria: document.querySelector('#projectModal').getAttribute('aria-hidden'),
      title: document.querySelector('#modalTitle')?.textContent,
      assets: Array.from(document.querySelectorAll('#modalContent .dl-item')).map(e=>({name:e.querySelector('.dl-item__name').textContent, href:e.querySelector('.dl-item__btn').getAttribute('href'), desc:e.querySelector('.dl-item__desc').textContent, size:e.querySelector('.dl-item__size').textContent})),
      gallery: document.querySelectorAll('#modalContent .gal-item').length,
      highlights: document.querySelectorAll('#modalContent .pd-highlights li').length,
      meta: document.querySelectorAll('#modalContent .pd-meta__item').length,
      downloadTitle: (document.querySelector('#pd-downloads h3') || {}).textContent || '',
      direct: document.querySelectorAll('#modalContent a[href*="releases/download"], #modalContent a[href*="releases/latest"]').length,
      bodyLocked: document.body.classList.contains('no-scroll'),
      hash: location.hash
    })`);
    check('涟音 BiliDown 弹层打开且锁定页面滚动', bili.open && bili.aria === 'false' && bili.bodyLocked && bili.hash === '#project/bili', `hash=${bili.hash}`);
    check('弹层标题正确', /涟音 BiliDown/.test(bili.title || ''), bili.title);
    check('最新 5 个文件全部列出，下载按钮均为 GitHub Releases 直链', bili.assets.length === 5 && bili.assets.every((a) => a.href.startsWith('https://github.com/Womanyi/BiliBilidownload-YIMAN/releases/download/') && a.href.endsWith('/' + a.name)), bili.assets.map((a) => a.name + ' ' + a.size).join(' | '));
    check('弹层下载区标题为「下载最新版」且直链数量 ≥ 5', bili.downloadTitle.includes('下载最新版') && bili.direct >= 5, `title=${bili.downloadTitle} direct=${bili.direct}`);
    check('附件说明与大小已生成', bili.assets.every((a) => a.desc && a.size), bili.assets.map((a) => a.desc).join(' / '));
    check('画廊 8 张、亮点 5 条、信息条 5 项', bili.gallery === 8 && bili.highlights === 5 && bili.meta === 5, `gal=${bili.gallery} hl=${bili.highlights} meta=${bili.meta}`);
    await screenshot('screenshot-project.png');

    // 灯箱
    await click('#modalContent .gal-item');
    await sleep(400);
    let lb = await evalJS(`({ open: document.querySelector('#lightbox').classList.contains('is-open'), count: document.querySelector('#lightboxCount').textContent, cap: document.querySelector('#lightboxCap').textContent, src: document.querySelector('#lightboxImg').getAttribute('src') })`);
    check('点击画廊打开灯箱', lb.open && lb.count === '1 / 8' && lb.src.includes('bili/'), `${lb.count} · ${lb.cap}`);
    await key('ArrowRight', 'ArrowRight'); await sleep(200);
    lb = await evalJS(`document.querySelector('#lightboxCount').textContent`);
    check('灯箱右方向键切到第 2 张', lb === '2 / 8', lb);
    await key('Escape', 'Escape'); await sleep(250);
    let state = await evalJS(`({ lb: document.querySelector('#lightbox').classList.contains('is-open'), modal: document.querySelector('#projectModal').classList.contains('is-open') })`);
    check('Esc 先关闭灯箱、保留弹层', !state.lb && state.modal);
    await key('Escape', 'Escape'); await sleep(300);
    state = await evalJS(`({ modal: document.querySelector('#projectModal').classList.contains('is-open'), locked: document.body.classList.contains('no-scroll'), hash: location.hash })`);
    check('再按 Esc 关闭弹层并解除滚动锁定', !state.modal && !state.locked && state.hash === '', JSON.stringify(state));

    // 遍历所有项目
    const allProjects = await evalJS(`(async()=>{ const out=[]; const sleep=ms=>new Promise(r=>setTimeout(r,ms)); for(const p of window.CY_HOME_DATA.projects){ const btn=document.querySelector('#projectGrid [data-detail="'+p.id+'"]'); if(!btn){ out.push({id:p.id,missing:true}); continue; } btn.click(); await sleep(90); const modal=document.querySelector('#projectModal'); const dls=Array.from(modal.querySelectorAll('.dl-item__btn')).map(a=>a.getAttribute('href')); const names=p.releases[0].assets.map(a=>a.name); out.push({ id:p.id, open:modal.classList.contains('is-open'), title:(document.querySelector('#modalTitle')||{}).textContent||'', assets:dls, expectedAssets:p.releases[0].assets.length, assetsOk:dls.length===names.length && dls.every((h,i)=>h.startsWith('https://github.com/Womanyi/'+p.repo+'/releases/download/') && h.endsWith('/'+names[i])), history:modal.querySelectorAll('.pd-hist').length, expectedHistory:p.releaseCount, historyLinks:modal.querySelectorAll('.pd-hist a').length, gallery:modal.querySelectorAll('.gal-item').length, expectedGallery:p.gallery.length, highlights:modal.querySelectorAll('.pd-highlights li').length, notice:((modal.querySelector('.pd-notice')||{}).textContent||'').length, direct:modal.querySelectorAll('a[href*="releases/download/"]').length, githubRepo:modal.querySelectorAll('a[href^="https://github.com/Womanyi/'+p.repo+'"]').length }); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await sleep(80); } return out; })()`);
    for (const p of allProjects) {
      const ok = !p.missing && p.open && p.assets.length === p.expectedAssets && p.assetsOk && p.direct >= p.expectedAssets && p.history === p.expectedHistory && p.historyLinks === p.expectedHistory && p.gallery === p.expectedGallery && p.highlights > 0 && p.notice > 10 && p.githubRepo > 0;
      check(`公开项目 ${p.id}：弹层 / 直链下载 ${p.expectedAssets} / 版本 ${p.expectedHistory} / 图文 ${p.expectedGallery}`, ok, ok ? p.title : JSON.stringify(p));
    }

    const privateProjects = await evalJS(`(async()=>{ const out=[]; const sleep=ms=>new Promise(r=>setTimeout(r,ms)); for(const p of window.CY_HOME_DATA.privateProjects){ const btn=document.querySelector('#privateGrid [data-detail="'+p.id+'"]'); if(!btn){ out.push({id:p.id,missing:true}); continue; } btn.click(); await sleep(100); const modal=document.querySelector('#projectModal'); const dls=Array.from(modal.querySelectorAll('.dl-item__btn')).map(a=>a.getAttribute('href')); const names=p.releases[0].assets.map(a=>a.name); out.push({ id:p.id, open:modal.classList.contains('is-open'), title:(document.querySelector('#modalTitle')||{}).textContent||'', assets:dls, expectedAssets:p.releases[0].assets.length, assetsOk:dls.length===names.length && dls.every((h,i)=>h.startsWith('https://github.com/Womanyi/Womanyi.github.io/releases/download/v1.5.0/') && h.endsWith('/'+names[i])), history:modal.querySelectorAll('.pd-hist').length, expectedHistory:p.releaseCount, historyLinks:modal.querySelectorAll('.pd-hist a').length, gallery:modal.querySelectorAll('.gal-item').length, expectedGallery:p.gallery.length, highlights:modal.querySelectorAll('.pd-highlights li').length, notice:((modal.querySelector('.pd-notice')||{}).textContent||'').length, downloadTitle:(modal.querySelector('#pd-downloads h3')||{}).textContent||'', metaText:Array.from(modal.querySelectorAll('.pd-meta__item')).map(e=>e.textContent).join('|'), privateRepoLinks:modal.querySelectorAll('a[href*="Tomato-book-Windows"], a[href*="Tomato-book-Android"]').length, direct:modal.querySelectorAll('a[href*="releases/download/"]').length }); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await sleep(80); } return out; })()`);
    for (const p of privateProjects) {
      const ok = !p.missing && p.open && /番茄书阁/.test(p.title) && p.assets.length === p.expectedAssets && p.assetsOk && p.direct >= p.expectedAssets && p.history === p.expectedHistory && p.historyLinks === 0 && p.privateRepoLinks === 0 && p.gallery === p.expectedGallery && p.highlights >= 5 && p.notice > 10 && p.downloadTitle.includes('下载最新版') && p.metaText.includes('仓库状态') && p.metaText.includes('私有仓库（源码不公开）');
      check(`私有项目 ${p.id}：弹层 / 本站 Release 直链 ${p.expectedAssets} / 版本 ${p.expectedHistory} / 无私有仓库链接`, ok, ok ? p.title : JSON.stringify(p));
    }

    console.log('\n[4] 更新日志与本站日志');
    await click('#feedMore'); await sleep(400);
    let feed = await evalJS(`({ n: document.querySelectorAll('#feedList .feed-item').length, expanded: document.querySelector('#feedMore').getAttribute('aria-expanded'), hidden: document.querySelector('#feedMore').hidden })`);
    check('展开全部 28 条', feed.n === 28 && feed.expanded === 'true', JSON.stringify(feed));
    await click('[data-feed-proj="githubup"]'); await sleep(400);
    feed = await evalJS(`({ n: document.querySelectorAll('#feedList .feed-item').length, hidden: document.querySelector('#feedMore').hidden, tags: Array.from(document.querySelectorAll('#feedList .feed-ver')).map(e=>e.textContent) })`);
    check('按 GithubUP 筛选显示 8 条且隐藏展开按钮', feed.n === 8 && feed.hidden === true, feed.tags.join(' '));
    await click('[data-feed-proj="all"]'); await sleep(400);
    await click('#tabSite'); await sleep(350);
    feed = await evalJS(`({ feedHidden: document.querySelector('#panelFeed').hidden, siteHidden: document.querySelector('#panelSite').hidden, log: document.querySelectorAll('#siteLogList .sitelog__item').length, ver: document.querySelector('.sitelog__ver').textContent })`);
    check('切换到本站更新并显示 7 条（最新 v1.5.0）', feed.feedHidden && !feed.siteHidden && feed.log === 7 && feed.ver === 'v1.5.0', JSON.stringify(feed));
    await click('#tabFeed'); await sleep(300);

    console.log('\n[5] 主题切换与持久化');
    await evalJS('window.scrollTo(0,0)'); await sleep(300);
    let initialTheme = await evalJS(`({ theme: document.documentElement.getAttribute('data-theme'), stored: localStorage.getItem('cyrene-theme') })`);
    check('默认日间主题（无 data-theme）', initialTheme.theme === null, JSON.stringify(initialTheme));
    await click('#themeToggle'); await sleep(450);
    let theme = await evalJS(`({ theme: document.documentElement.getAttribute('data-theme'), stored: localStorage.getItem('cyrene-theme'), bg: getComputedStyle(document.body).backgroundColor, label: document.querySelector('#themeToggle').getAttribute('aria-label') })`);
    check('切换到夜间模式并写入 localStorage', theme.theme === 'dark' && theme.stored === 'dark' && /日间/.test(theme.label), JSON.stringify(theme));
    await goto(base + '/');
    await sleep(400);
    theme = await evalJS(`({ theme: document.documentElement.getAttribute('data-theme'), fc: getComputedStyle(document.body).color })`);
    check('刷新后仍保持夜间模式', theme.theme === 'dark', JSON.stringify(theme));
    await click('#themeToggle'); await sleep(400);
    theme = await evalJS(`({ theme: document.documentElement.getAttribute('data-theme'), stored: localStorage.getItem('cyrene-theme') })`);
    check('切回日间模式', theme.theme === null && theme.stored === 'light', JSON.stringify(theme));

    console.log('\n[6] 移动端 390px / 平板 820px 响应式');
    await setViewport(390, 844, true);
    await goto(base + '/');
    await sleep(700);
    let mob = await evalJS(`({ overflow: document.documentElement.scrollWidth - window.innerWidth, cards: document.querySelectorAll('#projectGrid .project-card').length, privateCards: document.querySelectorAll('#privateGrid .private-card').length, heroTitle: getComputedStyle(document.querySelector('.hero__title')).fontSize, ghHidden: getComputedStyle(document.querySelector('.header__github')).display === 'none' })`);
    check('手机 390px 无横向溢出、公开 10 张 + 私有 2 张卡片齐全', mob.overflow <= 1 && mob.cards === 10 && mob.privateCards === 2, JSON.stringify(mob));
    await click('#navToggle'); await sleep(350);
    let nav = await evalJS(`({ open: document.querySelector('#siteNav').classList.contains('is-open'), exp: document.querySelector('#navToggle').getAttribute('aria-expanded'), vis: getComputedStyle(document.querySelector('#siteNav')).display })`);
    check('手机端汉堡菜单可展开', nav.open && nav.exp === 'true' && nav.vis !== 'none', JSON.stringify(nav));
    await click('#navToggle'); await sleep(250);
    await evalJS('window.scrollTo(0,0)'); await sleep(300);
    await screenshot('screenshot-mobile.png');
    const mbroken = await evalJS(`(async()=>{ const out=[]; const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const prev=document.documentElement.style.scrollBehavior; document.documentElement.style.scrollBehavior='auto'; const h=document.documentElement.scrollHeight; for(let y=0;y<h;y+=360){ window.scrollTo(0,y); await sleep(110); } await sleep(500); window.scrollTo(0,0); await sleep(300); document.documentElement.style.scrollBehavior=prev; for(const i of Array.from(document.images)){ if(i.getAttribute('src') && (!i.complete || i.naturalWidth===0)) out.push(i.currentSrc||i.src); } return out; })()`);
    check('手机端全部图片加载成功', mbroken.length === 0, mbroken.slice(0, 4).join(', '));

    await setViewport(820, 1180, true);
    await goto(base + '/');
    await sleep(500);
    const tab = await evalJS(`({ overflow: document.documentElement.scrollWidth - window.innerWidth, cards: document.querySelectorAll('#projectGrid .project-card').length })`);
    check('平板 820px 无横向溢出', tab.overflow <= 1 && tab.cards === 10, JSON.stringify(tab));

    await setViewport(1440, 900, false);

    console.log('\n[7] 深链接与减弱动效');
    await goto(base + '/?deep=1#project/ftp');
    await sleep(600);
    let deep = await evalJS(`({ open: document.querySelector('#projectModal').classList.contains('is-open'), title: (document.querySelector('#modalTitle')||{}).textContent||'' })`);
    check('深链接 #project/ftp 直接打开涟舟 FTP 详情', deep.open && /涟舟 FTP/.test(deep.title), JSON.stringify(deep));
    await key('Escape', 'Escape'); await sleep(250);

    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await goto(base + '/');
    await sleep(600);
    const rm = await evalJS(`({ heroAnim: getComputedStyle(document.querySelector('.hero'),'::before').animationName, petalAnim: getComputedStyle(document.querySelector('.hero__caption svg')).animationName, revealOpacity: getComputedStyle(document.querySelector('.reveal')).opacity, revealVisible: Array.from(document.querySelectorAll('.reveal')).every(el => el.classList.contains('is-visible') || getComputedStyle(el).opacity === '1'), cards: document.querySelectorAll('#projectGrid .project-card').length, privateCards: document.querySelectorAll('#privateGrid .private-card').length, oldFx: !!document.querySelector('#stars, .hero__canvas, .caret') })`);
    check('prefers-reduced-motion 下关闭动画、内容可见；页面无粒子/打字机残留', rm.heroAnim === 'none' && rm.petalAnim === 'none' && Number(rm.revealOpacity) > 0.9 && rm.revealVisible && rm.cards === 10 && rm.privateCards === 2 && rm.oldFx === false, JSON.stringify(rm));
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

    console.log('\n[8] 法务页面与 404');
    for (const [file, kw] of [['terms.html', '用户协议'], ['disclaimer.html', '免责声明'], ['licenses.html', '开源许可'], ['404.html', '404']]) {
      await goto(base + '/' + file);
      if (file === '404.html') {
        const nf = await evalJS(`({ code: (document.querySelector('.nf__code')||{}).textContent||'', title: document.title })`);
        check('404 页面可独立访问并有主题样式', nf.code.trim() === '404' && /404/.test(nf.title), nf.title);
      } else {
        const lg = await evalJS(`({ title: document.title, sections: document.querySelectorAll('.legal-card section').length, textLen: (document.querySelector('.legal-card').innerText||'').length, overflow: document.documentElement.scrollWidth - window.innerWidth, themeBtn: !!document.querySelector('#themeToggle') })`);
        check(`${kw} 页面内容完整、无溢出`, lg.title.includes(kw) && lg.sections >= 6 && lg.textLen > 1500 && lg.overflow <= 1 && lg.themeBtn, JSON.stringify({ sections: lg.sections, textLen: lg.textLen }));
      }
    }
    await goto(base + '/this-page-does-not-exist');
    const nf2 = await evalJS(`({ code: (document.querySelector('.nf__code')||{}).textContent||'', title: document.title })`);
    check('未知路径返回 404 页面', nf2.code.trim() === '404' && /404/.test(nf2.title), nf2.title);

    // 404 页预期有一次文档 404 资源记录，这里只统计意外错误
    const unexpected = errors.filter((e) => !/404|this-page-does-not-exist/.test(e));
    check('全程无 JavaScript 异常 / 控制台错误 / 资源加载失败', unexpected.length === 0, unexpected.slice(0, 5).join(' ;; '));

    console.log(`\n===== 自测结果：${results.filter((r) => r.ok).length} / ${results.length} 通过 =====`);
    fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify({ finishedAt: new Date().toISOString(), passed: results.filter((r) => r.ok).length, total: results.length, results, errors }, null, 2), 'utf8');
    if (results.some((r) => !r.ok)) process.exitCode = 1;
  } catch (err) {
    console.error('测试执行失败：', err);
    fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify({ error: String(err && err.stack || err), results }, null, 2), 'utf8');
    process.exitCode = 2;
  } finally {
    try { if (cdp) cdp.close(); } catch (e) {}
    try { server.close(); } catch (e) {}
    try { spawnSync('taskkill', ['/PID', String(edge.pid), '/T', '/F'], { stdio: 'ignore' }); } catch (e) {}
    // 某些 Windows 环境下 root 进程退出后子进程仍在运行，按独立 profile 名称清理残留进程
    try {
      const profileName = path.basename(profileDir);
      const ps = `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' or Name='chrome.exe'" | Where-Object { $_.CommandLine -like '*${profileName}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
      spawnSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'ignore' });
    } catch (e) {}
    await sleep(1500);
    try { fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 350 }); } catch (e) {}
  }
}

main();
