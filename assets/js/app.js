/* ==========================================================================
   涟光集 · Cyrene Home — 交互脚本
   作者：ManYi（LuLu） · womanyi2023@outlook.com · GPL-3.0-or-later
   无第三方依赖；所有项目数据来自 window.CY_HOME_DATA（assets/js/data.js）
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.CY_HOME_DATA;
  if (!DATA) { console.error('[涟光集] 未找到 CY_HOME_DATA，请先运行 node scripts/build-data.mjs'); return; }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hoverFine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function icon(name, size) {
    var s = size || 16;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><use href="#icon-' + name + '"></use></svg>';
  }
  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      var parts = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var y = o.year, m = o.month, day = o.day;
      return { y: y, m: m, d: day, dot: y + '.' + m + '.' + day, slash: y + '/' + m + '/' + day };
    } catch (e) {
      var s = String(iso || '').slice(0, 10);
      return { y: s.slice(0, 4), m: s.slice(5, 7), d: s.slice(8, 10), dot: s.replace(/-/g, '.'), slash: s };
    }
  }
  function fmtSize(bytes) {
    var b = Number(bytes) || 0;
    if (b >= 1048576) return (b / 1048576).toFixed(1) + ' MB';
    if (b >= 1024) {
      var kb = b / 1024;
      return (kb >= 100 ? Math.round(kb) : Math.round(kb * 10) / 10) + ' KB';
    }
    return b + ' B';
  }

  /* ---------- 提示条 ---------- */
  var toastTimer = 0;
  function showToast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove('is-show'); }, 2400);
  }
  function copyText(text) {
    return new Promise(function (resolve, reject) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          ta.remove();
          if (ok) resolve(); else reject(new Error('copy failed'));
        } catch (e) { reject(e); }
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(resolve, fallback);
      } else { fallback(); }
    });
  }

  /* ---------- 主题 ---------- */
  function initTheme() {
    var root = document.documentElement;
    var btn = $('#themeToggle');
    if (!btn) return;
    function apply(theme) {
      var light = theme === 'light';
      if (light) root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
      btn.setAttribute('aria-label', light ? '切换为星夜主题' : '切换为晨光主题');
      btn.setAttribute('title', light ? '当前：晨光 · 点击切换到星夜' : '当前：星夜 · 点击切换到晨光');
      var meta = $('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', light ? '#fff7fb' : '#080512');
      try { window.dispatchEvent(new CustomEvent('cyrene:theme', { detail: { theme: light ? 'light' : 'dark' } })); } catch (e) {}
    }
    var stored = 'dark';
    try { stored = localStorage.getItem('cyrene-theme') || 'dark'; } catch (e) {}
    apply(stored);
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      apply(next);
      try { localStorage.setItem('cyrene-theme', next); } catch (e) {}
      showToast(next === 'light' ? '已切换到晨光主题' : '已切换到星夜主题');
    });
  }

  /* ---------- 数据元信息 ---------- */
  function initMeta() {
    var totals = DATA.totals || {};
    var vals = [totals.repos, totals.releases, totals.assets, totals.platforms];
    $$('.stat__num').forEach(function (el, i) {
      if (vals[i] != null) { el.dataset.count = vals[i]; el.textContent = vals[i]; }
    });
    var year = $('#year'); if (year) year.textContent = String(new Date().getFullYear());
    var sv = $('#siteVersion'); if (sv) sv.textContent = DATA.site.version;
    var su = $('#siteUpdated'); if (su) su.textContent = DATA.site.updated;
    var fc = $('#feedCount'); if (fc) fc.textContent = String(DATA.feed.length);
    var sc = $('#siteCount'); if (sc) sc.textContent = String(DATA.siteChangelog.length);
    var synced = $('#syncedAt'); if (synced) synced.textContent = fmtDate(DATA.generatedAt).dot;
  }

  /* ---------- 项目卡片 ---------- */
  function allProjects() {
    return (DATA.projects || []).concat(DATA.privateProjects || []);
  }
  function findProject(id) {
    return allProjects().find(function (p) { return p.id === id; });
  }
  /**
   * 生成邮件联系链接：全站所有「获取 / 下载」入口统一使用它，
   * 不再提供任何直接的安装包下载地址。
   */
  function mailtoFor(p, asset) {
    var email = DATA.site.author.email;
    var subject = '【涟光集】咨询「' + p.name + '」' + (p.latestTag ? ' ' + p.latestTag : '');
    var platform = String(p.badge || '').replace(/^私有\s*·\s*/, '').replace(/^旗舰\s*·\s*/, '');
    var lines = [
      '你好，ManYi：',
      '',
      '我在「涟光集」看到了「' + p.name + '」（' + (p.latestTag || '最新版本') + '），想' + (p.private ? '了解或获取' : '获取') + '：',
      asset ? '- 文件：' + asset.name + '（' + fmtSize(asset.size) + '）' : '- 想了解的内容：',
      '- 我的使用平台：' + platform,
      '',
      '（请补充你的使用场景或问题）'
    ];
    return 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
  }
  function getPrimaryAsset(p) {
    var latest = p.releases && p.releases[0];
    if (!latest || !latest.assets || !latest.assets.length) return null;
    if (p.primaryAsset) {
      try {
        var re = new RegExp(p.primaryAsset, 'i');
        var hit = latest.assets.find(function (a) { return re.test(a.name); });
        if (hit) return hit;
      } catch (e) {}
    }
    var order = ['-Setup-x64\\.exe$', 'fdd-setup\\.exe$', 'Setup\\.exe$', '\\.apk$', '\\.tgz$', '\\.zip$', '\\.7z$'];
    for (var i = 0; i < order.length; i++) {
      var re2 = new RegExp(order[i], 'i');
      var hit2 = latest.assets.find(function (a) { return re2.test(a.name); });
      if (hit2) return hit2;
    }
    return latest.assets[0];
  }
  function projectCardHTML(p, i) {
    var modeCls = p.coverMode === 'phone' ? 'card-media--phone' : (p.coverMode === 'art' ? 'card-media--art' : 'card-media--desktop');
    var primary = getPrimaryAsset(p);
    var date = fmtDate(p.latestAt).dot;
    return '' +
      '<article class="project-card' + (p.layout === 'wide' ? ' is-wide' : '') + '" style="--accent:' + esc(p.accent) + ';--i:' + i + '" aria-labelledby="card-title-' + esc(p.id) + '">' +
        '<div class="card-media ' + modeCls + '">' +
          '<img src="' + esc(p.cover) + '" alt="' + esc(p.coverAlt) + '" loading="lazy" decoding="async">' +
          '<span class="card-badge">' + esc(p.badge) + '</span>' +
          '<span class="card-ver">' + esc(p.latestTag || '—') + '</span>' +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-head">' +
            '<span class="card-icon"><img src="' + esc(p.icon) + '" alt="" loading="lazy" width="42" height="42"></span>' +
            '<div><h3 class="card-title" id="card-title-' + esc(p.id) + '">' + esc(p.name) + '</h3><p class="card-en">' + esc(p.en) + '</p></div>' +
          '</div>' +
          '<p class="card-tagline">' + esc(p.tagline) + '</p>' +
          '<ul class="card-tags" aria-label="技术标签">' + p.tags.slice(0, 3).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
          '<div class="card-foot">' +
            '<div class="card-statline"><span>更新于 ' + date + '</span><span><strong>' + esc(p.license) + '</strong> · ' + p.releaseCount + ' 个版本</span></div>' +
            '<div class="card-actions">' +
              (p.github ? '<a class="mini-btn mini-btn--ghost" href="' + esc(p.github) + '" target="_blank" rel="noopener" aria-label="' + esc(p.name) + ' 的 GitHub 仓库" title="GitHub 仓库">' + icon('github', 16) + '</a>' : '') +
              '<a class="mini-btn mini-btn--soft" href="' + esc(mailtoFor(p, primary)) + '" title="邮件联系获取' + (primary ? ' ' + esc(primary.name) : '') + '">' + icon('mail', 15) + '<span>邮件获取</span></a>' +
              '<button class="mini-btn mini-btn--primary" type="button" data-detail="' + esc(p.id) + '">图文详情 ' + icon('arrow-up-right', 14) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
  }
  function renderProjects(filter) {
    var grid = $('#projectGrid');
    if (!grid) return;
    var list = filter === 'all' ? DATA.projects : DATA.projects.filter(function (p) { return p.filters.indexOf(filter) !== -1; });
    grid.classList.toggle('is-filtered', filter !== 'all');
    grid.innerHTML = list.map(function (p, i) { return projectCardHTML(p, i); }).join('');
    if (!list.length) grid.innerHTML = '<p class="feed-empty">这个分类下暂时还没有作品。</p>';
    initTilt();
  }
  function initFilters() {
    var bar = $('#filterBar');
    if (!bar) return;
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      $$('[data-filter]', bar).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderProjects(btn.dataset.filter);
    });
  }

  /* ---------- 私有星藏 ---------- */
  function privateCardHTML(p, i) {
    var date = fmtDate(p.latestAt).dot;
    return '' +
      '<article class="private-card" style="--accent:' + esc(p.accent) + ';--accent2:' + esc(p.accent2) + ';--i:' + i + '" aria-labelledby="priv-title-' + esc(p.id) + '">' +
        '<div class="private-card__media">' +
          '<img src="' + esc(p.cover) + '" alt="' + esc(p.coverAlt) + '" loading="lazy" decoding="async">' +
          '<span class="card-badge">' + esc(p.badge) + '</span>' +
          '<span class="card-ver">' + esc(p.latestTag) + '</span>' +
          '<span class="private-lock">' + icon('lock', 13) + ' 私有仓库</span>' +
        '</div>' +
        '<div class="private-card__body">' +
          '<div class="private-card__head">' +
            '<span class="card-icon"><img src="' + esc(p.icon) + '" alt="" loading="lazy" width="42" height="42"></span>' +
            '<div><h3 class="private-card__title" id="priv-title-' + esc(p.id) + '">' + esc(p.name) + '</h3><p class="card-en">' + esc(p.en) + '</p></div>' +
          '</div>' +
          '<p class="private-card__tagline">' + esc(p.tagline) + '</p>' +
          '<p class="private-card__summary">' + esc(p.summary) + '</p>' +
          '<ul class="private-card__points">' + p.highlights.slice(0, 4).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
          '<ul class="card-tags" aria-label="技术与平台标签">' + p.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
          '<div class="private-card__foot">' +
            '<div class="card-statline"><span>更新于 ' + date + '</span><span><strong>' + esc(p.latestTag) + '</strong> · ' + p.releaseCount + ' 个版本</span></div>' +
            '<div class="private-card__actions">' +
              '<a class="mini-btn mini-btn--primary" href="' + esc(mailtoFor(p, null)) + '">' + icon('mail', 15) + ' 邮件联系获取</a>' +
              '<button class="mini-btn mini-btn--soft" type="button" data-detail="' + esc(p.id) + '">完整介绍 ' + icon('arrow-up-right', 14) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
  }
  function renderPrivateProjects() {
    var grid = $('#privateGrid');
    if (!grid) return;
    var list = DATA.privateProjects || [];
    grid.innerHTML = list.map(function (p, i) { return privateCardHTML(p, i); }).join('');
    initTilt();
  }

  /* ---------- 卡片轻倾斜 ---------- */
  function initTilt() {
    if (reduceMotion || !hoverFine) return;
    $$('.project-card, .private-card').forEach(function (card) {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var rx = (0.5 - py) * 4.5;
        var ry = (px - 0.5) * 5.5;
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        card.style.transform = 'perspective(950px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 精选速览 ---------- */
  function frameHTML(mode, media, projectId, title) {
    var img = '<img src="' + esc(media.src) + '" alt="' + esc(media.alt) + '" loading="lazy" decoding="async">';
    if (mode === 'phone') {
      return '<button type="button" class="phone-frame ' + esc(media.frame) + '" data-detail="' + esc(projectId) + '" aria-label="打开 ' + esc(title) + ' 图文详情：' + esc(media.alt) + '">' + img + '</button>';
    }
    var mini = media.frame !== 'desktop-main';
    return '<button type="button" class="win-frame ' + (mini ? 'win-frame--mini ' : '') + esc(media.frame) + '" data-detail="' + esc(projectId) + '" aria-label="打开 ' + esc(title) + ' 图文详情：' + esc(media.alt) + '">' +
      '<span class="win-bar" aria-hidden="true"><i></i><i></i><i></i><b></b></span>' + img + '</button>';
  }
  function renderShowcases() {
    var wrap = $('#showcaseList');
    if (!wrap) return;
    wrap.innerHTML = DATA.showcases.map(function (s, idx) {
      var p = DATA.projects.find(function (x) { return x.id === s.project; });
      if (!p) return '';
      var mode = p.coverMode === 'phone' ? 'phone' : 'desktop';
      var frames = s.media.map(function (m) { return frameHTML(mode, m, p.id, s.title); }).join('');
      return '' +
        '<article class="showcase" aria-label="' + esc(s.title) + ' 精选速览">' +
          '<div class="showcase__media reveal" style="--delay:' + (idx * 30) + '">' +
            '<div class="sc-media sc-media--' + mode + '">' + frames + '</div>' +
          '</div>' +
          '<div class="showcase__content reveal" style="--delay:120">' +
            '<span class="showcase__index" aria-hidden="true">' + esc(s.index) + '</span>' +
            '<p class="showcase__eyebrow">' + esc(s.eyebrow) + '</p>' +
            '<h3 class="showcase__title">' + esc(s.title) + '</h3>' +
            '<p class="showcase__tagline">' + esc(s.tagline) + '</p>' +
            '<p class="showcase__text">' + esc(s.text) + '</p>' +
            '<ul class="showcase__points">' + s.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
            '<div class="showcase__actions">' +
              '<button class="btn btn--primary btn--md" type="button" data-detail="' + esc(p.id) + '">' + icon('sparkle', 16) + ' 查看图文详情</button>' +
              '<a class="btn btn--glass btn--md" href="' + esc(p.github) + '" target="_blank" rel="noopener">' + icon('github', 16) + ' GitHub</a>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------- 更新日志 ---------- */
  var feedProject = 'all';
  var feedExpanded = false;
  var FEED_STEP = 5;
  function renderFeedFilters() {
    var box = $('#feedFilter');
    if (!box) return;
    var counts = {};
    DATA.feed.forEach(function (f) { counts[f.projectId] = (counts[f.projectId] || 0) + 1; });
    var items = [{ id: 'all', name: '全部更新', color: '#ffb0d4', count: DATA.feed.length }].concat(
      DATA.projects.map(function (p) { return { id: p.id, name: p.name, color: p.accent, count: counts[p.id] || 0 }; })
    );
    box.innerHTML = items.map(function (it) {
      return '<button type="button" class="feed-chip' + (feedProject === it.id ? ' is-active' : '') + '" data-feed-proj="' + esc(it.id) + '" aria-pressed="' + (feedProject === it.id ? 'true' : 'false') + '">' +
        '<span class="feed-chip__left"><i style="--dot:' + esc(it.color) + '"></i>' + esc(it.name) + '</span><em>' + it.count + '</em></button>';
    }).join('');
  }
  function renderFeed() {
    renderFeedFilters();
    var list = $('#feedList');
    if (!list) return;
    var all = feedProject === 'all' ? DATA.feed : DATA.feed.filter(function (f) { return f.projectId === feedProject; });
    var visible = (feedProject === 'all' && !feedExpanded) ? all.slice(0, FEED_STEP) : all;
    if (!visible.length) { list.innerHTML = '<p class="feed-empty">暂时没有更新记录。</p>'; return; }
    list.innerHTML = visible.map(function (f, i) {
      var d = fmtDate(f.publishedAt);
      return '<article class="feed-item" style="--dot:' + esc(f.accent) + ';--i:' + Math.min(i, 6) + '">' +
        '<div class="feed-date"><strong>' + esc(d.d) + '</strong><span>' + esc(d.y) + '.' + esc(d.m) + '</span></div>' +
        '<div class="feed-card">' +
          '<div class="feed-top">' +
            '<span class="proj-tag" style="--tag:' + esc(f.accent) + '"><i></i>' + esc(f.projectName) + '</span>' +
            '<span class="feed-ver">' + esc(f.tag) + '</span>' +
            (f.tags || []).map(function (t) { return '<span class="feed-label">' + esc(t) + '</span>'; }).join('') +
          '</div>' +
          '<h3>' + esc(f.title) + '</h3>' +
          '<p>' + esc(f.text) + '</p>' +
          '<div class="feed-bottom">' +
            '<a class="feed-link" href="' + esc(f.htmlUrl) + '" target="_blank" rel="noopener">查看 Release ' + icon('arrow-up-right', 14) + '</a>' +
            '<span class="feed-assets">' + f.assetCount + ' 个附件</span>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
    var more = $('#feedMore');
    if (more) {
      if (feedProject !== 'all' || all.length <= FEED_STEP) { more.hidden = true; }
      else {
        more.hidden = false;
        more.textContent = feedExpanded ? '收起，只看最近 ' + FEED_STEP + ' 条' : '展开全部 ' + all.length + ' 条（还有 ' + (all.length - FEED_STEP) + ' 条）';
        more.setAttribute('aria-expanded', feedExpanded ? 'true' : 'false');
      }
    }
  }
  function initFeed() {
    var box = $('#feedFilter');
    if (box) {
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-feed-proj]');
        if (!b) return;
        feedProject = b.dataset.feedProj;
        feedExpanded = false;
        renderFeed();
      });
    }
    var more = $('#feedMore');
    if (more) {
      more.addEventListener('click', function () {
        feedExpanded = !feedExpanded;
        renderFeed();
        if (!feedExpanded) {
          var j = $('#journal');
          if (j) window.scrollTo({ top: j.getBoundingClientRect().top + window.scrollY - 90, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      });
    }
    renderFeed();
  }
  function renderSiteLog() {
    var box = $('#siteLogList');
    if (!box) return;
    box.innerHTML = DATA.siteChangelog.map(function (c) {
      return '<article class="sitelog__item">' +
        '<div class="sitelog__head">' +
          '<span class="sitelog__ver">' + esc(c.version) + '</span>' +
          '<span class="sitelog__date">' + esc(c.date) + '</span>' +
          '<span class="feed-label">本站</span>' +
        '</div>' +
        '<h3 class="sitelog__title">' + esc(c.title) + '</h3>' +
        '<p class="sitelog__text">' + esc(c.text) + '</p>' +
        '<ul class="sitelog__items">' + c.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '</article>';
    }).join('');
  }
  function initTabs() {
    var tabs = [$('#tabFeed'), $('#tabSite')];
    var panels = [$('#panelFeed'), $('#panelSite')];
    tabs.forEach(function (tab, i) {
      if (!tab) return;
      tab.addEventListener('click', function () {
        tabs.forEach(function (t, j) {
          if (!t) return;
          var on = j === i;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          if (panels[j]) panels[j].hidden = !on;
        });
      });
    });
  }

  /* ---------- 项目详情弹层 ---------- */
  var modal = $('#projectModal');
  var modalContent = $('#modalContent');
  var modalDialog = modal ? $('.modal__dialog', modal) : null;
  var activeProject = null;
  var gallery = [];
  var lightboxIndex = 0;
  var modalOpen = false;
  var lightboxOpen = false;
  var lastFocused = null;

  function hintFor(p, name) {
    var map = p.assetHints || {};
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      if (name.indexOf(keys[i]) !== -1) return map[keys[i]];
    }
    var n = name.toLowerCase();
    if (n.indexOf('sha256') !== -1) return 'SHA-256 校验值';
    if (/\.apk$/.test(n)) return 'Android 安装包（APK）';
    if (/\.exe$/.test(n)) return 'Windows 可执行文件 / 安装包';
    if (/\.7z$/.test(n)) return '7-Zip 绿色压缩包';
    if (/\.zip$/.test(n)) return 'ZIP 压缩包';
    if (/\.tgz$/.test(n)) return 'npm 包（tar.gz）';
    if (/\.md$/.test(n)) return '说明文档';
    return '发布附件';
  }
  function buildModal(p) {
    var latest = p.releases[0];
    var d = fmtDate(p.latestAt);
    var isPrivate = !!p.private;
    var metaItems = [
      { label: '最新版本', value: p.latestTag || '—' },
      { label: '更新日期', value: d.dot },
      { label: '适用平台', value: p.badge },
      { label: '语言 / 许可', value: (p.language || '—') + ' · ' + (p.license || '—') },
      isPrivate
        ? { label: '仓库状态', value: '私有仓库（不公开）' }
        : { label: '源码仓库', value: '<a href="' + esc(p.github) + '" target="_blank" rel="noopener">' + esc(p.repo) + ' ↗</a>' }
    ];
    var galleryHTML = (p.gallery || []).map(function (g, i) {
      var kind = g.kind === 'phone' ? 'phone' : (g.kind === 'icon' ? 'icon' : 'desktop');
      return '<button type="button" class="gal-item gal-item--' + kind + '" data-lb-index="' + i + '" aria-label="查看大图：' + esc(g.caption) + '">' +
        '<span class="gal-item__img"><img src="' + esc(g.src) + '" alt="' + esc(g.caption) + '" loading="lazy" decoding="async"></span>' +
        '<span class="gal-item__cap">' + esc(g.caption) + ' ' + icon('external', 13) + '</span>' +
      '</button>';
    }).join('');
    var downloadsHTML = (latest && latest.assets && latest.assets.length) ? latest.assets.map(function (a) {
      var small = /\.(png|jpe?g|webp|gif)$/i.test(a.name);
      return '<div class="dl-item">' +
        '<span class="dl-item__icon">' + (small ? icon('file', 19) : icon('download', 19)) + '</span>' +
        '<span class="dl-item__info"><span class="dl-item__name">' + esc(a.name) + '</span><span class="dl-item__desc">' + esc(hintFor(p, a.name)) + '</span></span>' +
        '<span class="dl-item__size">' + fmtSize(a.size) + '</span>' +
        '<a class="dl-item__btn" href="' + esc(mailtoFor(p, a)) + '" aria-label="邮件联系获取 ' + esc(a.name) + '">' + icon('mail', 13) + ' 邮件获取</a>' +
      '</div>';
    }).join('') : '<p>如需了解可提供的版本，请邮件联系。</p>';
    var historyHTML = p.releases.map(function (r) {
      return '<div class="pd-hist">' +
        '<span class="pd-hist__tag">' + esc(r.tag) + '</span>' +
        '<span class="pd-hist__date">' + fmtDate(r.publishedAt).dot + '</span>' +
        '<span class="pd-hist__name">' + esc(r.name || r.tag) + '</span>' +
        (r.htmlUrl ? '<a href="' + esc(r.htmlUrl) + '" target="_blank" rel="noopener">Release ' + icon('arrow-up-right', 13) + '</a>' : '') +
      '</div>';
    }).join('');
    var actionsHTML =
      '<a class="btn btn--primary btn--md" href="' + esc(mailtoFor(p, null)) + '">' + icon('mail', 16) + ' 邮箱联系获取</a>' +
      (isPrivate
        ? '<button class="btn btn--glass btn--md" type="button" data-copy-email>' + icon('copy', 16) + ' 复制邮箱</button>'
        : '<a class="btn btn--glass btn--md" href="' + esc(p.github) + '" target="_blank" rel="noopener">' + icon('github', 16) + ' GitHub 仓库</a>') +
      '<button class="btn btn--glass btn--md" type="button" data-copy-link>' + icon('copy', 16) + ' 复制项目链接</button>';
    var contactTitle = isPrivate ? '获取方式' : '获取安装包';
    var contactText = isPrivate
      ? '「' + p.name + '」保存在私有仓库中，源码与安装包不公开展示。如需试用或交流，请邮件联系作者，并注明项目、版本与使用平台。'
      : '本站不提供直接下载链接。如需获取安装包，请邮件联系作者，并注明项目、版本与所需文件；作者会按实际情况回复。';
    var repoFooter = isPrivate
      ? '<p class="pd-repo-note">' + esc(p.repoNote || '') + '</p>'
      : '<p class="pd-repo-note">' + esc(p.repoNote || '') + ' 项目主页：<a href="' + esc(p.github) + '" target="_blank" rel="noopener" style="color:var(--pink)">' + esc(String(p.github).replace('https://', '')) + ' ↗</a></p>';

    modalContent.innerHTML = '' +
      '<div class="pd-hero" style="--accent:' + esc(p.accent) + '">' +
        '<img src="' + esc(p.cover) + '" alt="' + esc(p.coverAlt) + '">' +
        '<div class="pd-hero__text">' +
          '<span class="pd-badge">' + esc(p.badge) + '</span>' +
          '<h2 id="modalTitle">' + esc(p.name) + '</h2>' +
          '<p class="pd-en">' + esc(p.en) + '</p>' +
          '<p class="pd-tagline">' + esc(p.tagline) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="pd-body">' +
        '<div class="pd-meta">' + metaItems.map(function (m) { return '<div class="pd-meta__item"><span>' + esc(m.label) + '</span><strong>' + m.value + '</strong></div>'; }).join('') + '</div>' +
        '<div class="pd-actions">' + actionsHTML + '</div>' +
        '<section class="pd-section"><h3>关于这个作品</h3><p>' + esc(p.summary) + '</p></section>' +
        '<section class="pd-section"><h3>亮点</h3><ul class="pd-highlights">' + p.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></section>' +
        '<section class="pd-section"><h3>图文预览</h3><p class="pd-gallery-note">' + esc(p.galleryNote || '') + '</p><div class="pd-gallery">' + galleryHTML + '</div></section>' +
        '<section class="pd-section" id="pd-downloads"><h3>' + contactTitle + '</h3>' +
          '<p>当前版本 <strong>' + esc(p.latestTag) + '</strong> · 更新于 ' + d.dot + ' · ' + (latest ? latest.assets.length : 0) + ' 个文件。' + contactText + '</p>' +
          '<div class="dl-list" style="margin-top:14px">' + downloadsHTML + '</div>' +
          '<p class="pd-contact-note">' + icon('mail', 14) + ' 联系邮箱：<a href="mailto:' + esc(DATA.site.author.email) + '">' + esc(DATA.site.author.email) + '</a> · 作者：ManYi（LuLu）</p>' +
          '<p class="pd-notice">' + icon('shield', 14) + ' ' + esc(p.notice) + '</p>' +
        '</section>' +
        '<section class="pd-section"><h3>版本记录 <span style="font-family:var(--font-mono);font-size:.72rem;color:var(--text-muted);letter-spacing:.04em">共 ' + p.releaseCount + ' 个版本</span></h3><div class="pd-history">' + historyHTML + '</div></section>' +
        repoFooter +
      '</div>';
  }
  function openProject(id) {
    var p = findProject(id);
    if (!p || !modal) return;
    if (lightboxOpen) closeLightbox();
    activeProject = p;
    gallery = p.gallery || [];
    buildModal(p);
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    modalOpen = true;
    try { history.replaceState(null, '', '#project/' + id); } catch (e) {}
    window.setTimeout(function () {
      if (modalContent) modalContent.scrollTop = 0;
      if (modalDialog) modalDialog.focus({ preventScroll: true });
    }, 30);
  }
  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
    var target = lastFocused;
    activeProject = null;
    if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
  }
  function initModal() {
    if (!modal) return;
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-detail]');
      if (!trigger) return;
      var id = trigger.getAttribute('data-detail');
      if (id) openProject(id);
    });
    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-modal]')) { closeModal(); return; }
      var scrollBtn = e.target.closest('[data-scroll-contact]');
      if (scrollBtn) {
        e.preventDefault();
        var sec = $('#pd-downloads', modalContent);
        if (sec) sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      var copyEmailBtn = e.target.closest('[data-copy-email]');
      if (copyEmailBtn) {
        copyText(DATA.site.author.email).then(function () { showToast('邮箱已复制：' + DATA.site.author.email); }, function () { showToast('复制失败，请手动复制邮箱'); });
        return;
      }
      var gal = e.target.closest('[data-lb-index]');
      if (gal) { openLightbox(Number(gal.dataset.lbIndex)); return; }
      var dup = e.target.closest('[data-copy-link]');
      if (dup && activeProject) {
        copyText(DATA.site.url + '#project/' + activeProject.id).then(function () { showToast('项目链接已复制'); }, function () { showToast('复制失败，请手动复制地址栏链接'); });
      }
    });
  }

  /* ---------- 灯箱 ---------- */
  var lightbox = $('#lightbox');
  function openLightbox(index) {
    if (!lightbox || !gallery.length) return;
    lightboxIndex = (index + gallery.length) % gallery.length;
    var g = gallery[lightboxIndex];
    var img = $('#lightboxImg');
    img.src = g.src;
    img.alt = g.caption || '';
    $('#lightboxCap').textContent = g.caption || '';
    $('#lightboxCount').textContent = (lightboxIndex + 1) + ' / ' + gallery.length;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightboxOpen = true;
    $$('[data-lb-prev],[data-lb-next]', lightbox).forEach(function (b) { b.disabled = gallery.length <= 1; });
    var closeBtn = $('.lightbox__close', lightbox);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (!lightbox || !lightboxOpen) return;
    lightboxOpen = false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    var back = modalContent ? $('[data-lb-index="' + lightboxIndex + '"]', modalContent) : null;
    if (back) back.focus({ preventScroll: true }); else if (modalDialog) modalDialog.focus({ preventScroll: true });
  }
  function stepLightbox(delta) {
    if (!lightboxOpen || gallery.length <= 1) return;
    var i = (lightboxIndex + delta + gallery.length) % gallery.length;
    openLightbox(i);
  }
  function initLightbox() {
    if (!lightbox) return;
    lightbox.addEventListener('click', function (e) {
      if (e.target.closest('[data-lb-close]') || e.target === lightbox) { closeLightbox(); return; }
      if (e.target.closest('[data-lb-prev]')) { stepLightbox(-1); return; }
      if (e.target.closest('[data-lb-next]')) { stepLightbox(1); }
    });
  }
  function initKeydown() {
    document.addEventListener('keydown', function (e) {
      if (!modalOpen && !lightboxOpen) return;
      if (e.key === 'Escape') {
        if (lightboxOpen) closeLightbox(); else if (modalOpen) closeModal();
        return;
      }
      if (lightboxOpen) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
      }
      if (e.key === 'Tab') {
        var container = lightboxOpen ? lightbox : modalDialog;
        if (!container) return;
        var focusables = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', container).filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- 导航与滚动 ---------- */
  function initNav() {
    var header = $('#siteHeader');
    var nav = $('#siteNav');
    var toggle = $('#navToggle');
    var links = $$('.nav__link');
    var toTop = $('#toTop');
    var bar = $('#scrollProgress');
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        if (header) header.classList.toggle('is-scrolled', y > 24);
        if (toTop) toTop.classList.toggle('is-visible', y > 640);
        if (bar) {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0) + ')';
        }
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    function setNav(open) {
      if (!nav || !toggle) return;
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    }
    if (toggle) toggle.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('click', function (e) {
      if (nav && nav.classList.contains('is-open') && !nav.contains(e.target) && toggle && !toggle.contains(e.target)) setNav(false);
    });
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

    if ('IntersectionObserver' in window) {
      var sections = $$('main section[id]');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.id;
          links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + id); });
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      sections.forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- 滚动显现 ---------- */
  var revealObserver = null;
  function initReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          revealObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 数字滚动 ---------- */
  function animateCount(el, target) {
    if (reduceMotion) { el.textContent = String(target); return; }
    var dur = 1400;
    var start = null;
    function frame(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }
  function initCounters() {
    var nums = $$('[data-count]');
    if (!('IntersectionObserver' in window)) {
      nums.forEach(function (el) { el.textContent = el.dataset.count; });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        animateCount(el, Number(el.dataset.count));
      });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 打字轮播 ---------- */
  function initTyper() {
    var el = $('#typer');
    if (!el) return;
    var roles = (DATA.site && DATA.site.roles) || [];
    if (!roles.length) return;
    if (reduceMotion) {
      el.textContent = roles[0];
      var caret = $('.caret');
      if (caret) caret.style.display = 'none';
      return;
    }
    var ri = 0, ci = 0, deleting = false;
    el.textContent = '';
    function step() {
      var word = roles[ri];
      if (!deleting) {
        ci++;
        el.textContent = word.slice(0, ci);
        if (ci >= word.length) { deleting = true; window.setTimeout(step, 2000); return; }
        window.setTimeout(step, 105);
      } else {
        ci--;
        el.textContent = word.slice(0, ci);
        if (ci <= 0) { deleting = false; ri = (ri + 1) % roles.length; window.setTimeout(step, 420); return; }
        window.setTimeout(step, 46);
      }
    }
    window.setTimeout(step, 650);
  }

  /* ---------- 星尘粒子画布 ---------- */
  function initStars() {
    var canvas = $('#stars');
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = 0, h = 0, dpr = 1;
    var stars = [], petals = [], rings = [];
    var rafId = 0, last = 0, running = false, inView = true;
    var palettes = {
      dark: { star: ['255,255,255', '255,196,228', '198,178,255', '160,216,255'], petal: ['255,168,210', '205,175,255', '255,214,170'], ring: '255,180,220' },
      light: { star: ['214,110,170', '160,130,235', '90,160,220', '235,150,190'], petal: ['240,130,185', '170,140,240', '240,170,120'], ring: '214,110,170' }
    };
    var pal = palettes.dark;

    function rand(a, b) { return a + Math.random() * (b - a); }
    function build() {
      var area = w * h;
      var nStars = Math.max(34, Math.min(120, Math.round(area / 13000)));
      var nPetals = Math.max(6, Math.min(18, Math.round(w / 78)));
      stars = []; petals = []; rings = [];
      for (var i = 0; i < nStars; i++) {
        stars.push({ x: rand(0, w), y: rand(0, h), r: rand(0.6, 1.9), a: rand(0.25, 0.85), phase: rand(0, 6.28), speed: rand(0.3, 1.4), drift: rand(-4, 4), c: Math.floor(Math.random() * 4) });
      }
      for (var j = 0; j < nPetals; j++) {
        petals.push({ x: rand(0, w), y: rand(-h * 0.2, h), size: rand(5, 12), rot: rand(0, 6.28), vr: rand(-0.4, 0.4), vy: rand(10, 26), vx: rand(-12, 12), sw: rand(18, 46), phase: rand(0, 6.28), c: Math.floor(Math.random() * 3), a: rand(0.2, 0.5) });
      }
    }
    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      w = rect.width; h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function draw(now) {
      if (!running) return;
      var t = (now || 0) / 1000;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      ctx.clearRect(0, 0, w, h);

      // 星点
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.y += s.drift * dt * 0.15;
        if (s.y < -4) s.y = h + 4; else if (s.y > h + 4) s.y = -4;
        var tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + pal.star[s.c] + ',' + (s.a * tw).toFixed(3) + ')';
        ctx.fill();
        if (s.r > 1.55) {
          var gl = 4.5 + tw * 2.5;
          ctx.strokeStyle = 'rgba(' + pal.star[s.c] + ',' + (s.a * tw * 0.5).toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - gl, s.y); ctx.lineTo(s.x + gl, s.y);
          ctx.moveTo(s.x, s.y - gl); ctx.lineTo(s.x, s.y + gl);
          ctx.stroke();
        }
      }

      // 花瓣
      for (var j = 0; j < petals.length; j++) {
        var p = petals[j];
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(t * 0.7 + p.phase) * p.sw) * dt;
        p.rot += p.vr * dt;
        if (p.y > h + 24) { p.y = -20; p.x = rand(0, w); }
        if (p.x < -30) p.x = w + 20; else if (p.x > w + 30) p.x = -20;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot + Math.sin(t * 0.9 + p.phase) * 0.4);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + pal.petal[p.c] + ',' + (p.a * (0.75 + 0.25 * Math.sin(t + p.phase))).toFixed(3) + ')';
        ctx.fill();
        ctx.restore();
      }

      // 涟漪
      if (!rings.length || t - rings[rings.length - 1].born > 3.2) {
        rings.push({ born: t, x: rand(w * 0.12, w * 0.88), y: rand(h * 0.35, h * 0.9), maxR: rand(50, 120) });
        if (rings.length > 4) rings.shift();
      }
      for (var k = rings.length - 1; k >= 0; k--) {
        var g = rings[k];
        var age = t - g.born;
        var life = 3.2;
        if (age > life) { rings.splice(k, 1); continue; }
        var pr = age / life;
        var rr = 8 + g.maxR * (1 - Math.pow(1 - pr, 2));
        var al = (1 - pr) * 0.3;
        ctx.beginPath();
        ctx.arc(g.x, g.y, rr, 0, 6.2832);
        ctx.strokeStyle = 'rgba(' + pal.ring + ',' + al.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      rafId = window.requestAnimationFrame(draw);
    }
    function start() {
      if (running) return;
      if (document.hidden || !inView) return;
      if (!w || !h) resize();
      if (!stars.length) build();
      running = true;
      last = 0;
      rafId = window.requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    function setPalette(theme) { pal = palettes[theme] || palettes.dark; }
    setPalette(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    window.addEventListener('cyrene:theme', function (e) { setPalette(e.detail && e.detail.theme === 'light' ? 'light' : 'dark'); });
    resize();
    var resizeTimer = 0;
    window.addEventListener('resize', function () { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(function () { resize(); }, 180); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { inView = en.isIntersecting; if (inView) start(); else stop(); });
      }, { threshold: 0.02 });
      io.observe(canvas);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (inView) start(); });
    start();
  }

  /* ---------- 点击涟漪 ---------- */
  function initRipple() {
    if (reduceMotion) return;
    document.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      var r = document.createElement('span');
      r.className = 'click-ripple';
      r.style.left = e.clientX + 'px';
      r.style.top = e.clientY + 'px';
      document.body.appendChild(r);
      window.setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 760);
    }, { passive: true });
  }

  /* ---------- 复制邮箱 ---------- */
  function initCopyEmail() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('#copyEmail');
      if (!b) return;
      var email = b.dataset.email || DATA.site.author.email;
      copyText(email).then(function () { showToast('邮箱已复制：' + email); }, function () { showToast('复制失败，请手动选择邮箱'); });
    });
  }

  /* ---------- 深链接 ---------- */
  function openFromHash() {
    var m = /^#project\/([A-Za-z0-9_-]+)$/.exec(window.location.hash || '');
    if (!m) return;
    var id = m[1];
    if (findProject(id)) window.setTimeout(function () { openProject(id); }, 140);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initTheme();
    initMeta();
    renderShowcases();
    renderProjects('all');
    renderPrivateProjects();
    initFilters();
    initFeed();
    renderSiteLog();
    initTabs();
    initNav();
    initReveal();
    initCounters();
    initTyper();
    initStars();
    initTilt();
    initRipple();
    initCopyEmail();
    initModal();
    initLightbox();
    initKeydown();
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
