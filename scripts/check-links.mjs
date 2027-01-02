#!/usr/bin/env node
/**
 * 涟光集 · 站内资源、直链下载与隐私校验（v1.5.0）
 * 用法：node scripts/check-links.mjs [--online]
 *   --online 额外检查线上页面与全部最新附件的直链是否可下载（HEAD，跟随跳转）
 * 校验要点：
 *   1) HTML / CSS / data.js 中引用的本地文件全部存在，锚点全部有效
 *   2) 每个项目（公开 + 私有）最新版本的每个文件都有直链地址
 *   3) 公开项目直链必须是各自 GitHub Releases 的下载地址；私有项目直链必须是本站 GitHub Release（v1.5.0）的下载地址
 *   4) 私有项目不包含私有仓库链接或 Release 链接；不出现被排除的仓库名
 *   5) 页面中不再有邮件获取 / 邮箱联系获取的下载按钮
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ONLINE = process.argv.includes('--online');
const errors = [];
const stats = { localFiles: 0, anchors: 0, mailto: 0, projects: 0, privateProjects: 0, latestAssets: 0, onlineAssets: 0, onlineOk: 0, onlinePages: 0, onlinePageOk: 0 };
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const SITE_RELEASE_PREFIX = 'https://github.com/Womanyi/Womanyi.github.io/releases/download/v1.5.0/';

// 1) 读取 data.js
const dataSrc = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'data.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(dataSrc, sandbox);
const DATA = sandbox.window.CY_HOME_DATA;

// 2) 检查 HTML 引用、锚点、站内页面
const htmlFiles = ['index.html', 'terms.html', 'disclaimer.html', 'licenses.html', '404.html'];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const refs = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const raw of refs) {
    const ref = raw.replace(/&amp;/g, '&');
    if (!ref || ref.startsWith('http:') || ref.startsWith('https:') || ref.startsWith('data:') || ref.startsWith('javascript:')) continue;
    if (ref.startsWith('mailto:')) { stats.mailto++; continue; }
    if (ref.startsWith('#')) {
      stats.anchors++;
      if (ref.length > 1 && !ids.has(ref.slice(1))) errors.push(`${file}: 锚点不存在 ${ref}`);
      continue;
    }
    const [pathPart] = ref.split('#');
    const clean = decodeURIComponent(pathPart.split('?')[0]);
    stats.localFiles++;
    if (!exists(clean)) errors.push(`${file}: 本地文件不存在 ${ref}`);
  }
}

// 3) 检查 CSS 内的 url(...)
const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'style.css'), 'utf8');
for (const m of css.matchAll(/url\(['"]?([^)'"]+)['"]?\)/g)) {
  const u = m[1];
  if (u.startsWith('data:') || u.startsWith('http')) continue;
  const rel = path.posix.normalize(path.posix.join('assets/css', u));
  stats.localFiles++;
  if (!exists(rel)) errors.push(`style.css: 引用的文件不存在 ${u}`);
}

// 4) 检查 data.js 中所有站内图片
const localAssets = new Set();
const scan = (s) => { if (typeof s === 'string') for (const m of s.matchAll(/assets\/img\/[A-Za-z0-9_\-./]+\.(?:webp|svg|png|jpg|jpeg)/g)) localAssets.add(m[0]); };
const all = [...DATA.projects, ...(DATA.privateProjects || [])];
for (const p of all) {
  scan(p.cover); scan(p.icon); for (const g of p.gallery || []) scan(g.src);
}
for (const s of DATA.showcases || []) for (const m of s.media) scan(m.src);
for (const rel of localAssets) { stats.localFiles++; if (!exists(rel)) errors.push(`data.js: 图片不存在 ${rel}`); }

// 5) 项目、附件直链与私有项目链接检查
const latestUrls = [];
for (const p of DATA.projects) {
  stats.projects++;
  if (p.private) errors.push(`公开项目列表中混入了私有项目：${p.id}`);
  if (!p.releases.length) errors.push(`${p.name}: 没有 Release`);
  if (!/^https:\/\/github\.com\/Womanyi\/[A-Za-z0-9_.-]+$/.test(p.github)) errors.push(`${p.name}: 仓库链接异常 ${p.github}`);
  const prefix = `https://github.com/Womanyi/${p.repo}/releases/download/`;
  for (const r of p.releases) {
    if (!r.htmlUrl.startsWith(`https://github.com/Womanyi/${p.repo}/releases/tag/`)) errors.push(`${p.name}: Release 说明链接异常 ${r.htmlUrl}`);
    for (const a of r.assets) {
      if (!a.url || !a.url.startsWith(prefix) || !a.url.endsWith('/' + a.name)) errors.push(`${p.name}: 附件直链异常 ${a.name} -> ${a.url}`);
    }
  }
  const latest = p.releases[0];
  if (!latest.assets.length) errors.push(`${p.name}: 最新版本没有附件`);
  for (const a of latest.assets) { stats.latestAssets++; latestUrls.push({ project: p.name, ...a }); }
}
for (const p of DATA.privateProjects || []) {
  stats.privateProjects++;
  if (!p.private) errors.push(`私有项目缺少 private 标记：${p.id}`);
  if (p.github || p.archiveUrl) errors.push(`私有项目暴露了私有仓库地址：${p.id}`);
  if (!p.releases.length) errors.push(`${p.name}: 私有项目缺少版本数据`);
  for (const r of p.releases) {
    if (r.htmlUrl) errors.push(`私有项目暴露了私有 Release 链接：${p.id} ${r.tag}`);
  }
  const latest = p.releases[0];
  if (!latest.assets.length) errors.push(`${p.name}: 私有项目最新版本缺少文件列表`);
  for (const a of latest.assets) {
    stats.latestAssets++;
    if (!a.url || !a.url.startsWith(SITE_RELEASE_PREFIX) || !a.url.endsWith('/' + a.name)) errors.push(`私有项目直链未指向本站 v1.5.0 Release：${p.id} ${a.name} -> ${a.url}`);
    latestUrls.push({ project: p.name, ...a });
  }
  if (!(p.highlights && p.highlights.length)) errors.push(`${p.name}: 私有项目缺少亮点介绍`);
  if (dataSrc.includes(`github.com/Womanyi/${p.repo}`)) errors.push(`data.js 中出现了私有仓库地址：${p.repo}`);
}
if ((DATA.privateProjects || []).length !== 2) errors.push(`私有项目应为 2 个，实际 ${(DATA.privateProjects || []).length}`);
if (DATA.totals.privateRepos !== 2 || DATA.totals.totalWorks !== all.length) errors.push('totals 中私有项目统计不正确');
const sitePrivate = (DATA.privateProjects || []).find((p) => p.id === 'tomato-win');
if (sitePrivate && sitePrivate.releases[0].assets.length !== 4) errors.push(`番茄书阁 Windows 最新文件数应为 4（含全包含版），实际 ${sitePrivate.releases[0].assets.length}`);
const sitePrivateAndroid = (DATA.privateProjects || []).find((p) => p.id === 'tomato-android');
if (sitePrivateAndroid && sitePrivateAndroid.releases[0].assets.length !== 1) errors.push('番茄书阁 Android 最新文件数应为 1');

// 6) 禁止出现被排除的仓库与旧版邮件获取下载按钮
const siteFiles = ['index.html', 'terms.html', 'disclaimer.html', 'licenses.html', '404.html', 'assets/js/data.js', 'assets/js/app.js', 'assets/css/style.css'];
const banned = [/\bwode-backup\b/i];
for (const file of siteFiles) {
  const txt = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const re of banned) if (re.test(txt)) errors.push(`${file}: 出现禁止内容 ${re}`);
}
// 旧版邮件获取按钮文字只允许出现在历史更新日志（data.js 的 siteChangelog）中，不允许出现在页面与交互脚本
const bannedUi = [/mailtoFor/, /data-copy-email/, /data-scroll-contact/, /邮件获取/, /邮箱联系获取/, /邮件联系获取/];
for (const file of ['index.html', 'terms.html', 'disclaimer.html', 'licenses.html', '404.html', 'assets/js/app.js']) {
  const txt = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const re of bannedUi) if (re.test(txt)) errors.push(`${file}: 仍残留旧版邮件获取内容 ${re}`);
}
const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
if (!appSrc.includes('dl-item__btn') || !appSrc.includes('立即下载') || !appSrc.includes('直链下载')) errors.push('app.js 缺少直链下载按钮');
if (!fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').includes('id="privateGrid"')) errors.push('index.html 缺少私有星藏容器');
const svgFiles = ['assets/img/concepts/tomato-win.svg', 'assets/img/concepts/tomato-android.svg', 'assets/img/concepts/icon-tomato.svg'];
for (const s of svgFiles) { if (!exists(s)) errors.push(`缺少私有项目原创插画 ${s}`); else stats.localFiles++; }
if (!exists('assets/fonts/ZCOOLXiaoWei-Subset.woff2')) errors.push('标题字体子集缺失');
if (exists('assets/fonts/MaShanZheng-Subset.woff2')) errors.push('已停用的手写字体仍在 assets/fonts 中');

// 7) 在线检查：线上页面 + 全部最新附件直链
if (ONLINE) {
  const pages = ['/', '/terms.html', '/disclaimer.html', '/licenses.html', '/assets/js/data.js', '/assets/js/app.js', '/assets/img/concepts/tomato-win.svg', '/assets/img/concepts/tomato-android.svg'];
  console.log(`在线检查 ${pages.length} 个线上地址与 ${latestUrls.length} 个附件直链（HEAD）…`);
  async function head(url, tries = 3) {
    let lastErr = '';
    for (let i = 1; i <= tries; i++) {
      try {
        const res = await fetch(url, { method: 'HEAD', redirect: 'follow', headers: { 'User-Agent': 'ManYi-CyreneHome-Check' } });
        if (res.ok) return { ok: true, status: res.status };
        lastErr = 'HTTP ' + res.status;
      } catch (e) { lastErr = e.message; }
      await new Promise((r) => setTimeout(r, 600 * i));
    }
    return { ok: false, err: lastErr };
  }
  for (const p of pages) {
    stats.onlinePages++;
    const r = await head('https://womanyi.github.io' + p);
    if (r.ok) { stats.onlinePageOk++; console.log(`  ✓ 页面 ${p}`); } else errors.push(`线上页面不可用：${p} — ${r.err}`);
  }
  let idx = 0;
  async function worker() {
    while (idx < latestUrls.length) {
      const a = latestUrls[idx++];
      stats.onlineAssets++;
      const r = await head(a.url);
      if (r.ok) { stats.onlineOk++; console.log(`  ✓ ${a.project} · ${a.name} (${(a.size / 1048576).toFixed(1)} MB)`); }
      else errors.push(`直链不可用：${a.project} / ${a.name} — ${r.err}`);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
}

console.log('\n===== 直链与隐私校验结果 =====');
console.log(`站内文件 ${stats.localFiles} 个 / 锚点 ${stats.anchors} 个 / mailto ${stats.mailto} 个 / 公开项目 ${stats.projects} 个 / 私有项目 ${stats.privateProjects} 个 / 最新附件 ${stats.latestAssets} 个${ONLINE ? ` / 线上附件可用 ${stats.onlineOk}/${stats.onlineAssets} / 线上页面 ${stats.onlinePageOk}/${stats.onlinePages}` : ''}`);
if (errors.length) {
  console.log(`✗ 发现 ${errors.length} 个问题：`);
  errors.forEach((e) => console.log('  -', e));
  process.exitCode = 1;
} else {
  console.log('✓ 全部通过：所有最新附件均有可用直链，私有仓库无链接泄露，无被排除的仓库名');
}
