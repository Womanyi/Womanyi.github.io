#!/usr/bin/env node
/**
 * 涟光集 · 数据打包脚本
 * 输入：data/github-snapshot.json + data/projects.config.mjs
 * 输出：assets/js/data.js（window.CY_HOME_DATA）
 *       data/release-feed.json（聚合后的更新日志，供核对）
 * 注意：data.js 中公开项目的附件 URL 指向各自 GitHub Releases 原始附件；
 *       私有项目（番茄书阁）的安装包 URL 指向本站公开 Release（源代码仍不公开）。
 * 用法：node scripts/build-data.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = await import(pathToFileURL(path.join(ROOT, 'data', 'projects.config.mjs')).href + `?t=${Date.now()}`);
const snapshot = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'github-snapshot.json'), 'utf8'));
const byRepo = new Map(snapshot.repos.map((r) => [r.name, r]));

const missingNotes = [];
const projects = cfg.projects.map((p) => {
  const repo = byRepo.get(p.repo);
  if (!repo) throw new Error(`仓库不存在于快照：${p.repo}`);
  const releases = repo.releases;
  const latest = releases[0] || null;
  for (const rel of releases) {
    const key = `${repo.name}@${rel.tag}`;
    if (!cfg.releaseNotes[key]) missingNotes.push(key);
  }
  return {
    ...p,
    github: repo.htmlUrl,
    archiveUrl: `${repo.htmlUrl}/archive/refs/heads/${repo.defaultBranch}.zip`,
    language: repo.language,
    license: repo.license,
    stars: repo.stars,
    forks: repo.forks,
    createdAt: repo.createdAt,
    pushedAt: repo.pushedAt,
    repoDesc: repo.description,
    latestTag: latest?.tag || '',
    latestAt: latest?.publishedAt || '',
    latestName: latest?.name || '',
    releaseCount: releases.length,
    releases: releases.map((r) => ({
      tag: r.tag,
      name: r.name,
      publishedAt: r.publishedAt,
      htmlUrl: r.htmlUrl,
      prerelease: r.prerelease,
      // 公开项目附件直链：GitHub Releases 原始附件
      assets: (r.assets || []).map((a) => ({ name: a.name, size: a.size, url: a.url || '' })),
      note: cfg.releaseNotes[`${repo.name}@${r.tag}`] || { title: r.name, text: '', tags: [] },
    })),
  };
});

// 私有仓库作品：人工整理的公开介绍 + 本站公开 Release 上的安装包直链（不带任何私有仓库链接）
const privateProjects = (cfg.privateProjects || []).map((p) => {
  const releases = (p.releases || []).map((r) => ({
    tag: r.tag,
    name: r.name || r.tag,
    publishedAt: r.publishedAt,
    htmlUrl: '',
    prerelease: false,
    assets: (r.assets || []).map((a) => ({ name: a.name, size: a.size, url: a.url || '' })),
    note: { title: r.name || r.tag, text: '', tags: [] },
  }));
  const latest = releases[0] || null;
  return {
    ...p,
    github: '',
    archiveUrl: '',
    stars: 0,
    forks: 0,
    createdAt: '',
    pushedAt: latest?.publishedAt || '',
    latestTag: latest?.tag || p.latestTag || '',
    latestAt: latest?.publishedAt || p.latestAt || '',
    latestName: latest?.name || '',
    releaseCount: releases.length,
    releases,
  };
});

if (missingNotes.length) {
  console.warn('⚠ 以下 Release 缺少人工摘要，请补充到 data/projects.config.mjs 的 releaseNotes：');
  missingNotes.forEach((k) => console.warn('  -', k));
}

// 直链完整性检查：每个项目最新版本的所有文件都应有下载地址
const noUrl = [];
for (const p of [...projects, ...privateProjects]) {
  const latest = p.releases[0];
  if (!latest) continue;
  for (const a of latest.assets) if (!a.url) noUrl.push(`${p.id}: ${a.name}`);
}
if (noUrl.length) console.warn('⚠ 以下最新附件缺少直链地址，请补充到 data/projects.config.mjs：\n  ' + noUrl.join('\n  '));

// 聚合更新日志（所有项目的正式 Release 按发布时间倒序）
const feed = [];
for (const p of projects) {
  for (const r of p.releases) {
    feed.push({
      projectId: p.id,
      projectName: p.name,
      accent: p.accent,
      accent2: p.accent2,
      tag: r.tag,
      title: r.note.title || r.name || r.tag,
      text: r.note.text || '',
      tags: r.note.tags || [],
      publishedAt: r.publishedAt,
      htmlUrl: r.htmlUrl,
      assetCount: r.assets.length,
    });
  }
}
feed.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

const totals = {
  repos: projects.length,
  releases: feed.length,
  assets: projects.reduce((n, p) => n + p.releases.reduce((m, r) => m + r.assets.length, 0), 0),
  platforms: ['Windows', 'Android', 'DSH 插件'].length,
  stars: projects.reduce((n, p) => n + (p.stars || 0), 0),
  privateRepos: privateProjects.length,
  privateReleases: privateProjects.reduce((n, p) => n + p.releaseCount, 0),
  totalWorks: projects.length + privateProjects.length,
};

const data = {
  site: cfg.site,
  about: cfg.about,
  heroLine: cfg.heroLine,
  generatedAt: new Date().toISOString(),
  snapshotAt: snapshot.syncedAt,
  totals,
  projects,
  privateProjects,
  showcases: cfg.showcases,
  feed,
  siteChangelog: cfg.siteChangelog,
  filters: [
    { id: 'all', label: '全部作品' },
    { id: 'android', label: 'Android' },
    { id: 'windows', label: 'Windows' },
    { id: 'dsh', label: 'DSH 插件' },
  ],
};

fs.mkdirSync(path.join(ROOT, 'assets', 'js'), { recursive: true });
const banner = `/* 涟光集 Cyrene Home · 数据由 scripts/build-data.mjs 生成（GitHub 快照 ${snapshot.syncedAt}），请勿手改 */\n`;
fs.writeFileSync(path.join(ROOT, 'assets', 'js', 'data.js'), `${banner}window.CY_HOME_DATA = ${JSON.stringify(data, null, 2)};\n`, 'utf8');
fs.writeFileSync(path.join(ROOT, 'data', 'release-feed.json'), JSON.stringify({ generatedAt: data.generatedAt, totals, feed }, null, 2), 'utf8');

console.log(`✓ 已生成 data.js：${projects.length} 个公开项目 / ${feed.length} 条 Release / ${totals.assets} 个附件`);
console.log(`  私有项目 ${privateProjects.length} 个（${totals.privateReleases} 个版本），合计 ${totals.totalWorks} 个作品；Star 合计 ${totals.stars}`);
console.log('  附件直链：公开项目来自各自 GitHub Releases；私有项目来自本站公开 Release。');
if (noUrl.length) process.exitCode = 2;
if (missingNotes.length) process.exitCode = 2;
