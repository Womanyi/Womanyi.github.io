#!/usr/bin/env node
/**
 * 涟光集 · 数据打包脚本
 * 输入：data/github-snapshot.json + data/projects.config.mjs
 * 输出：assets/js/data.js（window.CY_HOME_DATA）
 *       data/release-feed.json（聚合后的更新日志，供核对）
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
      assets: r.assets,
      note: cfg.releaseNotes[`${repo.name}@${r.tag}`] || { title: r.name, text: '', tags: [] },
    })),
  };
});

if (missingNotes.length) {
  console.warn('⚠ 以下 Release 缺少人工摘要，请补充到 data/projects.config.mjs 的 releaseNotes：');
  missingNotes.forEach((k) => console.warn('  -', k));
}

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
  downloads: projects.reduce((n, p) => n + (p.releases[0]?.assets?.reduce((m, a) => m + (a.downloadCount || 0), 0) || 0), 0),
  stars: projects.reduce((n, p) => n + (p.stars || 0), 0),
};

const data = {
  site: cfg.site,
  about: cfg.about,
  heroLine: cfg.heroLine,
  generatedAt: new Date().toISOString(),
  snapshotAt: snapshot.syncedAt,
  totals,
  projects,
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

console.log(`✓ 已生成 data.js：${projects.length} 个项目 / ${feed.length} 条 Release / ${totals.assets} 个附件`);
console.log(`  首发下载累计 ${totals.downloads} 次，Star 合计 ${totals.stars}`);
if (missingNotes.length) process.exitCode = 2;
