#!/usr/bin/env node
/**
 * 涟光集 · 站内资源、邮件联系与隐私校验
 * 用法：node scripts/check-links.mjs [--online]
 *   --online 额外检查线上站点主要页面是否可访问（HEAD）
 * 校验要点：
 *   1) HTML / CSS / data.js 中引用的本地文件全部存在，锚点全部有效
 *   2) 站点页面与 data.js 中不包含任何直接安装包下载链接
 *   3) 所有项目（公开 + 私有）的最新附件均生成对应的邮件获取数据
 *   4) 私有项目不包含仓库链接、Release 链接或下载地址；不出现被排除的仓库名
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ONLINE = process.argv.includes('--online');
const errors = [];
const stats = { localFiles: 0, anchors: 0, mailto: 0, projects: 0, privateProjects: 0, onlinePages: 0, onlineOk: 0 };
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

const EMAIL = 'womanyi2023@outlook.com';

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
for (const s of DATA.showcases) for (const m of s.media) scan(m.src);
for (const rel of localAssets) { stats.localFiles++; if (!exists(rel)) errors.push(`data.js: 图片不存在 ${rel}`); }

// 5) 项目、附件与邮件获取数据检查
for (const p of DATA.projects) {
  stats.projects++;
  if (p.private) errors.push(`公开项目列表中混入了私有项目：${p.id}`);
  if (!p.releases.length) errors.push(`${p.name}: 没有 Release`);
  if (!/^https:\/\/github\.com\/Womanyi\/[A-Za-z0-9_.-]+$/.test(p.github)) errors.push(`${p.name}: 仓库链接异常 ${p.github}`);
  for (const r of p.releases) {
    if (!r.htmlUrl.startsWith(`https://github.com/Womanyi/${p.repo}/releases/tag/`)) errors.push(`${p.name}: Release 说明链接异常 ${r.htmlUrl}`);
    for (const a of r.assets) if (a.url || a.downloadCount !== undefined) errors.push(`${p.name}: 附件仍包含下载链接或下载统计`);
  }
  if (!p.releases[0].assets.every((a) => a.name && typeof a.size === 'number')) errors.push(`${p.name}: 附件缺少名称或大小`);
}
for (const p of DATA.privateProjects || []) {
  stats.privateProjects++;
  if (!p.private) errors.push(`私有项目缺少 private 标记：${p.id}`);
  if (p.github || p.archiveUrl) errors.push(`私有项目暴露了仓库地址：${p.id}`);
  if (!p.releases.length) errors.push(`${p.name}: 私有项目缺少版本数据`);
  for (const r of p.releases) {
    if (r.htmlUrl) errors.push(`私有项目暴露了 Release 链接：${p.id} ${r.tag}`);
    for (const a of r.assets) if (a.url) errors.push(`私有项目附件包含下载链接：${p.id} ${a.name}`);
  }
  if (!p.releases[0].assets.length) errors.push(`${p.name}: 私有项目最新版本缺少文件列表`);
  if (!(p.highlights && p.highlights.length)) errors.push(`${p.name}: 私有项目缺少亮点介绍`);
}
if ((DATA.privateProjects || []).length !== 2) errors.push(`私有项目应为 2 个，实际 ${(DATA.privateProjects || []).length}`);
if (DATA.totals.privateRepos !== 2 || DATA.totals.totalWorks !== all.length) errors.push('totals 中私有项目统计不正确');

// 6) 禁止出现直接下载链接与被排除的仓库
const siteFiles = ['index.html', '404.html', 'assets/js/data.js', 'assets/js/app.js', 'assets/css/style.css'];
const banned = [/releases\/download/i, /browser_download_url/i, /releases\/latest/i, /\bwode-backup\b/i];
for (const file of siteFiles) {
  const txt = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const re of banned) if (re.test(txt)) errors.push(`${file}: 出现禁止内容 ${re}`);
}
const appSrc = fs.readFileSync(path.join(ROOT, 'assets/js/app.js'), 'utf8');
if (!appSrc.includes('function mailtoFor')) errors.push('app.js 缺少 mailtoFor 邮件生成函数');
if (!appSrc.includes(EMAIL)) errors.push('app.js 缺少作者邮箱');
if (!appSrc.includes('README') && !appSrc.includes('mailtoFor(p, primary)')) errors.push('app.js 卡片缺少邮件获取入口');
if (!fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').includes('id="privateGrid"')) errors.push('index.html 缺少私有星藏容器');
const svgFiles = ['assets/img/concepts/tomato-win.svg', 'assets/img/concepts/tomato-android.svg', 'assets/img/concepts/icon-tomato.svg'];
for (const s of svgFiles) { if (!exists(s)) errors.push(`缺少私有项目原创插画 ${s}`); else stats.localFiles++; }
if (!exists('assets/fonts/ZCOOLXiaoWei-Subset.woff2') || !exists('assets/fonts/MaShanZheng-Subset.woff2')) errors.push('字体子集文件缺失');

// 7) 在线检查线上主要页面
if (ONLINE) {
  const pages = ['/', '/terms.html', '/disclaimer.html', '/licenses.html', '/assets/css/style.css', '/assets/js/data.js', '/assets/js/app.js', '/assets/img/concepts/tomato-win.svg', '/assets/img/concepts/tomato-android.svg'];
  console.log(`在线检查 ${pages.length} 个线上地址（HEAD）…`);
  for (const p of pages) {
    stats.onlinePages++;
    try {
      const res = await fetch('https://womanyi.github.io' + p, { method: 'HEAD', headers: { 'User-Agent': 'ManYi-CyreneHome-Check' } });
      if (res.ok) { stats.onlineOk++; console.log(`  ✓ ${p}`); } else errors.push(`线上不可用：${p} — HTTP ${res.status}`);
    } catch (e) { errors.push(`线上不可用：${p} — ${e.message}`); }
  }
}

console.log('\n===== 链接与隐私校验结果 =====');
console.log(`站内文件 ${stats.localFiles} 个 / 锚点 ${stats.anchors} 个 / mailto ${stats.mailto} 个 / 公开项目 ${stats.projects} 个 / 私有项目 ${stats.privateProjects} 个${ONLINE ? ` / 线上页面 ${stats.onlineOk}/${stats.onlinePages}` : ''}`);
if (errors.length) {
  console.log(`✗ 发现 ${errors.length} 个问题：`);
  errors.forEach((e) => console.log('  -', e));
  process.exitCode = 1;
} else {
  console.log('✓ 全部通过：无直接下载链接，私有项目不含链接泄露，邮件获取数据完整');
}
