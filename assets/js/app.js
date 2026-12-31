/* ==========================================================================
   涟光集 — ManYi（LuLu）的个人站点 · 交互脚本
   作者：ManYi（LuLu） · womanyi2023@outlook.com · GPL-3.0-or-later
   v1.3.0：去掉粒子画布、打字机、数字滚动、卡片倾斜等装饰，只保留必要交互
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.CY_HOME_DATA;
  if (!DATA) { console.error('[涟光集] 未找到 CY_HOME_DATA'); return; }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 16) + '" height="' + (size || 16) + '" aria-hidden="true"><use href="#icon-' + name + '"></use></svg>';
  }
  function fmtDate(iso) {
    try {
      var parts = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(iso));
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      return { y: o.year, m: o.month, d: o.day, dot: o.year + '.' + o.month + '.' + o.day };
    } catch (e) {
      var s = String(iso || '').slice(0, 10);
      return { y: s.slice(0, 4), m: s.slice(5, 7), d: s.slice(8, 10), dot: s.replace(/-/g, '.') };
    }
  }
  function fmtSize(bytes) {
    var b = Number(bytes) || 0;
    if (b >= 1048576) return (b / 1048576).toFixed(1) + ' MB';
    if (b >= 1024) { var kb = b / 1024; return (kb >= 100 ? Math.round(kb) : Math.round(kb * 10) / 10) + ' KB'; }
    return b + ' B';
  }

  /* ---------- 提示条与复制 ---------- */
  var toastTimer = 0;
  function showToast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove('is-show'); }, 2200);
  }
  function copyText(text) {
    return new Promise(function (resolve, reject) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          ta.remove();
          if (ok) resolve(); else reject(new Error('copy failed'));
        } catch (e) { reject(e); }
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(resolve, fallback);
      else fallback();
    });
  }

  /* ---------- 主题：默认日间，可切夜间 ---------- */
  function initTheme() {
    var root = document.documentElement;
    var btn = $('#themeToggle');
    if (!btn) return;
    function apply(theme) {
      var dark = theme === 'dark';
      if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      var label = dark ? '切换到日间模式' : '切换到夜间模式';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      var meta = $('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', dark ? '#1b1720' : '#f8f3ef');
    }
    var stored = 'light';
    try { stored = localStorage.getItem('cyrene-theme') || 'light'; } catch (e) {}
    apply(stored);
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem('cyrene-theme', next); } catch (e) {}
      showToast(next === 'dark' ? '已切换到夜间模式' : '已切换到日间模式');
    });
  }

  /* ---------- 版本信息与同步时间 ---------- */
  function initMeta() {
    var year = $('#year'); if (year) year.textContent = String(new Date().getFullYear());
    var sv = $('#siteVersion'); if (sv) sv.textContent = DATA.site.version;
    var su = $('#siteUpdated'); if (su) su.textContent = DATA.site.updated;
    var fc = $('#feedCount'); if (fc) fc.textContent = String(DATA.feed.length);
    var sc = $('#siteCount'); if (sc) sc.textContent = String((DATA.siteChangelog || []).length);
    var synced = $('#syncedAt'); if (synced) synced.textContent = fmtDate(DATA.snapshotAt || DATA.generatedAt).dot;
    var t = DATA.totals || {};
    var facts = { factRepos: t.repos, factPrivate: t.privateRepos, factReleases: t.releases, factAssets: t.assets };
    Object.keys(facts).forEach(function (id) { var el = $('#' + id); if (el && facts[id] != null) el.textContent = String(facts[id]); });
    $$('.filter-btn').forEach(function (btn) {
      var f = btn.dataset.filter;
      var n = f === 'all' ? DATA.projects.length : DATA.projects.filter(function (p) { return p.filters.indexOf(f) !== -1; }).length;
      var sp = btn.querySelector('span'); if (sp) sp.textContent = String(n);
    });
  }

  /* ---------- 数据辅助 ---------- */
  function allProjects() { return (DATA.projects || []).concat(DATA.privateProjects || []); }
  function findProject(id) { return allProjects().find(function (p) { return p.id === id; }); }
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
    return latest.assets.find(function (a) { return a.url; }) || latest.assets[0];
  }

  /* ---------- 公开项目卡片 ---------- */
  function projectCardHTML(p, i) {
    var modeCls = p.coverMode === 'phone' ? ' project-card--phone' : (p.coverMode === 'art' ? ' project-card--art' : '');
    var primary = getPrimaryAsset(p);
    return '' +
      '<article class="project-card' + modeCls + '" style="--i:' + i + '">' +
        '<button class="project-card__cover" type="button" data-detail="' + esc(p.id) + '" aria-label="查看 ' + esc(p.name) + ' 的介绍与截图" tabindex="-1">' +
          '<img src="' + esc(p.cover) + '" alt="' + esc(p.coverAlt) + '" loading="lazy" decoding="async">' +
        '</button>' +
        '<div class="project-card__body">' +
          '<p class="project-card__meta"><span>' + esc(p.badge) + '</span><span>' + esc(p.language) + ' · ' + esc(p.license) + '</span></p>' +
          '<h3 class="project-card__title"><button class="title-btn" type="button" data-detail="' + esc(p.id) + '">' + esc(p.name) + '</button></h3>' +
          '<p class="project-card__tagline">' + esc(p.tagline) + '</p>' +
          '<div class="project-card__foot">' +
            '<span class="project-card__version">' + esc(p.latestTag) + ' · ' + fmtDate(p.latestAt).dot + '</span>' +
            '<div class="project-card__actions">' +
              '<button class="text-btn" type="button" data-detail="' + esc(p.id) + '">介绍与截图</button>' +
              (primary && primary.url ? '<a class="btn btn--primary btn--sm" href="' + esc(primary.url) + '" target="_blank" rel="noopener" title="下载 ' + esc(primary.name) + '">' + icon('download', 14) + ' 下载</a>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
  }
  function renderProjects(filter) {
    var grid = $('#projectGrid');
    if (!grid) return;
    var list = filter === 'all' ? DATA.projects : DATA.projects.filter(function (p) { return p.filters.indexOf(filter) !== -1; });
    grid.innerHTML = list.map(function (p, i) { return projectCardHTML(p, i); }).join('');
    if (!list.length) grid.innerHTML = '<p class="feed-empty">这个分类下暂时没有项目。</p>';
  }
  function initFilters() {
    var bar = $('.filter-bar');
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

  /* ---------- 私有项目卡片 ---------- */
  function privateCardHTML(p, i) {
    var primary = getPrimaryAsset(p);
    return '' +
      '<article class="private-card" style="--i:' + i + '">' +
        '<div class="private-card__media"><img src="' + esc(p.cover) + '" alt="' + esc(p.coverAlt) + '" loading="lazy" decoding="async"></div>' +
        '<div class="private-card__body">' +
          '<p class="private-card__meta"><span class="tag">私有源码</span><span>' + esc(p.badge) + '</span><span>' + esc(p.language) + ' · ' + esc(p.license) + '</span></p>' +
          '<h3 class="private-card__title">' + esc(p.name) + '</h3>' +
          '<p class="private-card__tagline">' + esc(p.tagline) + '</p>' +
          '<p class="private-card__summary">' + esc(p.summary) + '</p>' +
          '<ul class="private-card__points">' + p.highlights.slice(0, 4).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
          '<div class="private-card__foot">' +
            '<span class="private-card__version">' + esc(p.latestTag) + ' · ' + fmtDate(p.latestAt).dot + '</span>' +
            '<div class="private-card__actions">' +
              (primary && primary.url ? '<a class="btn btn--primary btn--sm" href="' + esc(primary.url) + '" target="_blank" rel="noopener">' + icon('download', 14) + ' 直链下载</a>' : '') +
              '<button class="btn btn--ghost btn--sm" type="button" data-detail="' + esc(p.id) + '">详情</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
  }
  function renderPrivateProjects() {
    var grid = $('#privateGrid');
    if (!grid) return;
    grid.innerHTML = (DATA.privateProjects || []).map(function (p, i) { return privateCardHTML(p, i); }).join('');
  }

  /* ---------- 更新记录 ---------- */
  var feedProject = 'all';
  var feedExpanded = false;
  var FEED_STEP = 5;
  function renderFeedFilters() {
    var box = $('#feedFilter');
    if (!box) return;
    var counts = {};
    DATA.feed.forEach(function (f) { counts[f.projectId] = (counts[f.projectId] || 0) + 1; });
    var items = [{ id: 'all', name: '全部', color: '#a85075', count: DATA.feed.length }].concat(
      DATA.projects.map(function (p) { return { id: p.id, name: p.name, color: p.accent || '#a85075', count: counts[p.id] || 0 }; })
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
      return '<article class="feed-item" style="--i:' + Math.min(i, 6) + '">' +
        '<div class="feed-date"><strong>' + esc(d.d) + '</strong><span>' + esc(d.y) + '.' + esc(d.m) + '</span></div>' +
        '<div class="feed-card">' +
          '<div class="feed-top">' +
            '<span class="proj-tag"><i style="--tag:' + esc(f.accent || '#a85075') + '"></i>' + esc(f.projectName) + '</span>' +
            '<span class="feed-ver">' + esc(f.tag) + '</span>' +
            (f.tags || []).map(function (t) { return '<span class="feed-label">' + esc(t) + '</span>'; }).join('') +
          '</div>' +
          '<h3>' + esc(f.title) + '</h3>' +
          '<p>' + esc(f.text) + '</p>' +
          '<div class="feed-bottom">' +
            '<a class="feed-link" href="' + esc(f.htmlUrl) + '" target="_blank" rel="noopener">查看 Release ' + icon('arrow-up-right', 13) + '</a>' +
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
        more.textContent = feedExpanded ? '收起，只看最近 ' + FEED_STEP + ' 条' : '展开全部 ' + all.length + ' 条';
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
      more.addEventListener('click', function () { feedExpanded = !feedExpanded; renderFeed(); });
    }
    renderFeed();
  }
  function renderSiteLog() {
    var box = $('#siteLogList');
    if (!box) return;
    box.innerHTML = (DATA.siteChangelog || []).map(function (c) {
      return '<article class="sitelog__item">' +
        '<div class="sitelog__aside"><span class="sitelog__ver">' + esc(c.version) + '</span><span class="sitelog__date">' + esc(c.date) + '</span><span class="sitelog__label">本站</span></div>' +
        '<div class="sitelog__main">' +
          '<h3 class="sitelog__title">' + esc(c.title) + '</h3>' +
          '<p class="sitelog__text">' + esc(c.text) + '</p>' +
          '<ul class="sitelog__items">' + c.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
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
    for (var i = 0; i < keys.length; i++) if (name.indexOf(keys[i]) !== -1) return map[keys[i]];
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
        ? { label: '仓库状态', value: '私有仓库（源码不公开）' }
        : { label: '源码仓库', value: '<a href="' + esc(p.github) + '" target="_blank" rel="noopener">' + esc(p.repo) + ' ↗</a>' }
    ];
    var galleryHTML = (p.gallery || []).map(function (g, i) {
      var kind = g.kind === 'phone' ? 'phone' : (g.kind === 'icon' ? 'icon' : 'desktop');
      return '<button type="button" class="gal-item gal-item--' + kind + '" data-lb-index="' + i + '" aria-label="查看大图：' + esc(g.caption) + '">' +
        '<span class="gal-item__img"><img src="' + esc(g.src) + '" alt="' + esc(g.caption) + '" loading="lazy" decoding="async"></span>' +
        '<span class="gal-item__cap">' + esc(g.caption) + ' ' + icon('external', 12) + '</span>' +
      '</button>';
    }).join('');
    var downloadsHTML = (latest && latest.assets && latest.assets.length) ? latest.assets.map(function (a) {
      var small = /\.(png|jpe?g|webp|gif)$/i.test(a.name);
      return '<div class="dl-item">' +
        '<span class="dl-item__icon">' + (small ? icon('file', 18) : icon('download', 18)) + '</span>' +
        '<span class="dl-item__info"><span class="dl-item__name">' + esc(a.name) + '</span><span class="dl-item__desc">' + esc(hintFor(p, a.name)) + '</span></span>' +
        '<span class="dl-item__size">' + fmtSize(a.size) + '</span>' +
        (a.url ? '<a class="dl-item__btn" href="' + esc(a.url) + '" target="_blank" rel="noopener" aria-label="下载 ' + esc(a.name) + '">' + icon('download', 13) + ' 下载</a>' : '') +
      '</div>';
    }).join('') : '<p>这个版本暂时没有提供文件。</p>';
    var historyHTML = p.releases.map(function (r) {
      return '<div class="pd-hist">' +
        '<span class="pd-hist__tag">' + esc(r.tag) + '</span>' +
        '<span class="pd-hist__date">' + fmtDate(r.publishedAt).dot + '</span>' +
        '<span class="pd-hist__name">' + esc(r.name || r.tag) + '</span>' +
        (r.htmlUrl ? '<a href="' + esc(r.htmlUrl) + '" target="_blank" rel="noopener">Release ' + icon('arrow-up-right', 12) + '</a>' : '') +
      '</div>';
    }).join('');
    var primary = getPrimaryAsset(p);
    var actionsHTML =
      (primary && primary.url ? '<a class="btn btn--primary btn--md" href="' + esc(primary.url) + '" target="_blank" rel="noopener">' + icon('download', 15) + ' 立即下载</a>' : '') +
      (isPrivate ? '' : '<a class="btn btn--ghost btn--md" href="' + esc(p.github) + '" target="_blank" rel="noopener">GitHub 仓库 ↗</a>') +
      '<button class="btn btn--ghost btn--md" type="button" data-copy-link>' + icon('copy', 15) + ' 复制项目链接</button>';
    var downloadText = isPrivate
      ? '「' + p.name + '」的源代码保存在私有仓库中、不公开；最新安装包由作者公开上传至本站 GitHub Release，可直接下载。'
      : '文件直接来自作者本人的 GitHub Releases，不在本站另行托管。';
    var repoFooter = isPrivate
      ? '<p class="pd-repo-note">' + esc(p.repoNote || '') + '</p>'
      : '<p class="pd-repo-note">' + esc(p.repoNote || '') + ' 项目主页：<a href="' + esc(p.github) + '" target="_blank" rel="noopener">' + esc(String(p.github).replace('https://', '')) + ' ↗</a></p>';

    modalContent.innerHTML = '' +
      '<div class="pd-head">' +
        '<p class="pd-kicker">' + esc(p.badge) + (isPrivate ? ' · 私有源码' : ' · 公开项目') + '</p>' +
        '<h2 id="modalTitle">' + esc(p.name) + '</h2>' +
        '<p class="pd-tagline">' + esc(p.tagline) + '</p>' +
      '</div>' +
      '<div class="pd-body">' +
        '<div class="pd-meta">' + metaItems.map(function (m) { return '<div class="pd-meta__item"><span>' + esc(m.label) + '</span><strong>' + m.value + '</strong></div>'; }).join('') + '</div>' +
        '<div class="pd-actions">' + actionsHTML + '</div>' +
        '<section class="pd-section"><h3>项目说明</h3><p>' + esc(p.summary) + '</p></section>' +
        '<section class="pd-section"><h3>主要功能</h3><ul class="pd-highlights">' + p.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></section>' +
        '<section class="pd-section"><h3>截图与图片</h3><p class="pd-gallery-note">' + esc(p.galleryNote || '') + '</p><div class="pd-gallery">' + galleryHTML + '</div></section>' +
        '<section class="pd-section" id="pd-downloads"><h3>下载最新版 <span>' + esc(p.latestTag) + '</span></h3>' +
          '<p>' + downloadText + ' 当前版本共 ' + (latest ? latest.assets.length : 0) + ' 个文件，更新于 ' + d.dot + '。</p>' +
          '<div class="dl-list">' + downloadsHTML + '</div>' +
          '<p class="pd-contact-note">' + icon('mail', 14) + ' 下载遇到问题？写信给作者：<a href="mailto:' + esc(DATA.site.author.email) + '">' + esc(DATA.site.author.email) + '</a></p>' +
          '<p class="pd-notice">' + esc(p.notice) + '</p>' +
        '</section>' +
        '<section class="pd-section"><h3>历史版本 <span>共 ' + p.releaseCount + ' 个版本</span></h3><div class="pd-history">' + historyHTML + '</div></section>' +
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
    openLightbox((lightboxIndex + delta + gallery.length) % gallery.length);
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
    if (!header) return;
    var nav = $('#siteNav');
    var toggle = $('#navToggle');
    var toTop = $('#toTop');
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        header.classList.toggle('is-scrolled', y > 16);
        if (toTop) toTop.classList.toggle('is-visible', y > 560);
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
    $$('.nav__link', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    var mobileGh = $('.nav__github-m', nav);
    if (mobileGh) mobileGh.addEventListener('click', function () { setNav(false); });
    document.addEventListener('click', function (e) {
      if (nav && nav.classList.contains('is-open') && !nav.contains(e.target) && toggle && !toggle.contains(e.target)) setNav(false);
    });
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
    if ('IntersectionObserver' in window) {
      var links = $$('.nav__link');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.id;
          links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + id); });
        });
      }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
      $$('main section[id]').forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- 滚动淡入 ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-visible'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 复制邮箱 ---------- */
  function initCopyEmail() {
    var btn = $('#copyEmail');
    if (btn) {
      btn.addEventListener('click', function () {
        var email = btn.dataset.email || DATA.site.author.email;
        copyText(email).then(function () { showToast('邮箱已复制：' + email); }, function () { showToast('复制失败，请手动选择邮箱'); });
      });
    }
  }

  /* ---------- 深链接 ---------- */
  function openFromHash() {
    var m = /^#project\/([A-Za-z0-9_-]+)$/.exec(window.location.hash || '');
    if (!m) return;
    if (findProject(m[1])) window.setTimeout(function () { openProject(m[1]); }, 100);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initTheme();
    initMeta();
    renderProjects('all');
    renderPrivateProjects();
    initFilters();
    initFeed();
    renderSiteLog();
    initTabs();
    initNav();
    initReveal();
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
