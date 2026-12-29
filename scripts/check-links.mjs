#!/usr/bin/env node
/**
 * 涟光集 · 站内资源与下载链接校验
 * 用法：node scripts/check-links.mjs [--online]
 *   --online 额外请求 GitHub Releases 附件地址（HEAD，跟随跳转）确认可下载
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ONLINE = process.argv.includes('--online');
const errors = [];
const stats = { localFiles: 0, anchors: 0, onlineAssets: 0, onlineOk: 0 };
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

// 1) 读取 data.js
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'js', 'data.js'), 'utf8'), sandbox);
const DATA = sandbox.window.CY_HOME_DATA;

// 2) 检查 HTML 引用、锚点、站内页面
const htmlFiles = ['index.html', 'terms.html', 'disclaimer.html', 'licenses.html', '404.html'];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const refs = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const raw of refs) {
    const ref = raw.replace(/&amp;/g, '&');
    if (!ref || ref.startsWith('http:') || ref.startsWith('https:') || ref.startsWith('mailto:') || ref.startsWith('data:') || ref.startsWith('javascript:')) continue;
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
// 3) 检查 CSS 内的 url(...) 与字体引用
const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'style.css'), 'utf8');
for (const m of css.matchAll(/url\(['"]?([^)'"]+)['"]?\)/g)) {
  const u = m[1];
  if (u.startsWith('data:') || u.startsWith('http')) continue;
  const rel = path.posix.normalize(path.posix.join('assets/css', u));
  stats.localFiles++;
  if (!exists(rel)) errors.push(`style.css: 引用的文件不存在 ${u}`);
}
// 4) 检查 data.js 中所有站内图片与 lighthouse 预加载
const localAssets = new Set();
const scan = (s) => { if (typeof s === 'string') for (const m of s.matchAll(/assets\/img\/[A-Za-z0-9_\-./]+\.(?:webp|svg|png|jpg|jpeg)/g)) localAssets.add(m[0]); };
for (const p of DATA.projects) { scan(p.cover); scan(p.icon); scan(p.coverAlt); for (const g of p.gallery) scan(g.src); }
for (const s of DATA.showcases) for (const m of s.media) scan(m.src);
for (const rel of localAssets) { stats.localFiles++; if (!exists(rel)) errors.push(`data.js: 图片不存在 ${rel}`); }

// 5) 检查每个项目的 Release 数据与下载链接格式
let totalAssets = 0;
for (const p of DATA.projects) {
  if (!p.releases.length) errors.push(`${p.name}: 没有 Release`);
  const latest = p.releases[0];
  const prefix = `https://github.com/Womanyi/${p.repo}/releases/download/`;
  for (const a of latest.assets) {
    totalAssets++;
    if (!a.url.startsWith(prefix) || !a.url.endsWith('/' + a.name)) errors.push(`${p.name}: 附件链接异常 ${a.url}`);
  }
  if (!/^https:\/\/github\.com\/Womanyi\/[A-Za-z0-9_.-]+$/.test(p.github)) errors.push(`${p.name}: 仓库链接异常 ${p.github}`);
  for (const r of p.releases) {
    if (!r.htmlUrl.startsWith(`https://github.com/Womanyi/${p.repo}/releases/tag/`)) errors.push(`${p.name}: Release 链接异常 ${r.htmlUrl}`);
  }
}
// 6) 在线检查 GitHub Release 附件
if (ONLINE) {
  console.log(`在线检查 ${totalAssets} 个最新 Release 附件（HEAD，跟随跳转）…`);
  const jobs = [];
  for (const p of DATA.projects) for (const a of p.releases[0].assets) jobs.push({ p, a });
  let idx = 0;
  async function worker() {
    while (idx < jobs.length) {
      const { p, a } = jobs[idx++];
      stats.onlineAssets++;
      let ok = false, lastErr = '';
      for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
        try {
          const res = await fetch(a.url, { method: 'HEAD', redirect: 'follow', headers: { 'User-Agent': 'ManYi-CyreneHome-Check' } });
          if (res.ok) { ok = true; break; }
          lastErr = `HTTP ${res.status}`;
        } catch (e) { lastErr = e.message; }
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
      if (ok) { stats.onlineOk++; console.log(`  ✓ ${a.name} (${(a.size / 1048576).toFixed(1)} MB)`); }
      else errors.push(`在线附件不可用：${p.name} / ${a.name} — ${lastErr}`);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
}

console.log('\n===== 链接检查结果 =====');
console.log(`站内文件引用 ${stats.localFiles} 个 / 锚点 ${stats.anchors} 个 / 最新附件 ${totalAssets} 个${ONLINE ? ` / 在线可用 ${stats.onlineOk}/${stats.onlineAssets}` : ''}`);
if (errors.length) {
  console.log(`✗ 发现 ${errors.length} 个问题：`);
  errors.forEach((e) => console.log('  -', e));
  process.exitCode = 1;
} else {
  console.log('✓ 全部通过');
}
