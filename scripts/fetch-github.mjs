#!/usr/bin/env node
/**
 * 涟光集 · GitHub 数据同步脚本
 * 用法：node scripts/fetch-github.mjs
 * 输出：data/github-snapshot.json（仓库 + 正式 Release + 附件）
 *       data/readmes/<repo>.md（各项目 README 原文，便于人工核对文案）
 * 仅使用公开 REST API；支持 GITHUB_TOKEN 环境变量提高限额。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USER = 'Womanyi';
// 不当作作品展示的仓库：站点自身、私人备份仓库
const EXCLUDE = new Set(['Womanyi.github.io', 'wode-backup']);
const HEADERS = {
  'User-Agent': 'ManYi-CyreneHome-Sync',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function getJSON(url, tries = 4) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { headers: HEADERS });
      if (res.status === 404) return null;
      if (res.status === 403 || res.status === 429) {
        const wait = Number(res.headers.get('x-ratelimit-reset') || 0) * 1000 - Date.now();
        if (i < tries && wait > 0 && wait < 90_000) {
          await new Promise((r) => setTimeout(r, Math.min(wait + 500, 90_000)));
          continue;
        }
      }
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} @ ${url}`);
      return await res.json();
    } catch (err) {
      if (i === tries) throw err;
      await new Promise((r) => setTimeout(r, 800 * i));
    }
  }
}

async function getText(url, tries = 4) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { headers: { ...HEADERS, Accept: 'application/vnd.github.raw+json' } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} @ ${url}`);
      return await res.text();
    } catch (err) {
      if (i === tries) throw err;
      await new Promise((r) => setTimeout(r, 800 * i));
    }
  }
}

async function main() {
  fs.mkdirSync(path.join(ROOT, 'data', 'readmes'), { recursive: true });
  console.log('→ 读取仓库列表…');
  const allRepos = await getJSON(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated&type=owner`);
  if (!Array.isArray(allRepos)) throw new Error('仓库列表获取失败');
  const repos = allRepos.filter((r) => !EXCLUDE.has(r.name));

  const snapshot = {
    syncedAt: new Date().toISOString(),
    owner: USER,
    profile: {
      login: USER,
      avatar: 'https://github.com/Womanyi.png?size=460',
      url: 'https://github.com/Womanyi',
    },
    repos: [],
  };

  // 页面展示顺序（旗舰优先），未列出的仓库排在后面
  const order = [
    'CyreneChatAndroid', 'PinkNote-Pro', 'GithubUP', 'DesktopUPsetting', 'AppCertBlocker',
    'BiliBilidownload-YIMAN', 'FPTBrowser', 'SetUPForge', 'Dsh-Retry', 'dsh-prompts-fix',
  ];

  for (const r of repos) {
    console.log('  ·', r.name);
    const [releases, readme] = await Promise.all([
      getJSON(`https://api.github.com/repos/${USER}/${r.name}/releases?per_page=100`),
      getText(`https://api.github.com/repos/${USER}/${r.name}/readme`),
    ]);
    if (readme) fs.writeFileSync(path.join(ROOT, 'data', 'readmes', `${r.name}.md`), readme, 'utf8');

    const rels = (releases || [])
      .filter((x) => !x.draft)
      .map((x) => ({
        tag: x.tag_name,
        name: x.name,
        body: x.body || '',
        publishedAt: x.published_at,
        prerelease: x.prerelease,
        htmlUrl: x.html_url,
        assets: (x.assets || []).map((a) => ({
          name: a.name,
          size: a.size,
          contentType: a.content_type,
          downloadCount: a.download_count,
          updatedAt: a.updated_at,
          url: a.browser_download_url,
        })),
      }))
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    snapshot.repos.push({
      name: r.name,
      fullName: r.full_name,
      description: r.description || '',
      htmlUrl: r.html_url,
      homepage: r.homepage || '',
      language: r.language || '',
      license: r.license?.spdx_id || '',
      stars: r.stargazers_count,
      forks: r.forks_count,
      openIssues: r.open_issues_count,
      defaultBranch: r.default_branch,
      topics: r.topics || [],
      archived: r.archived,
      fork: r.fork,
      sizeKB: r.size,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      pushedAt: r.pushed_at,
      releases: rels,
    });
  }

  snapshot.repos.sort((a, b) => {
    const ia = order.indexOf(a.name);
    const ib = order.indexOf(b.name);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  snapshot.totals = {
    repos: snapshot.repos.length,
    releases: snapshot.repos.reduce((n, r) => n + r.releases.length, 0),
    assets: snapshot.repos.reduce((n, r) => n + r.releases.reduce((m, x) => m + x.assets.length, 0), 0),
    languages: [...new Set(snapshot.repos.map((r) => r.language).filter(Boolean))],
  };

  fs.writeFileSync(path.join(ROOT, 'data', 'github-snapshot.json'), JSON.stringify(snapshot, null, 2), 'utf8');
  console.log(`✓ 已同步 ${snapshot.totals.repos} 个仓库 / ${snapshot.totals.releases} 个发布 / ${snapshot.totals.assets} 个附件`);
  console.log(`  同步时间：${snapshot.syncedAt}`);
}

main().catch((err) => {
  console.error('✗ 同步失败：', err.message);
  process.exit(1);
});
