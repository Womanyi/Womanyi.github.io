# 更新日志 · 涟光集 Cyrene Home

本站采用语义化版本号（`v主版本.次版本.修订号`）。每次更新都会同步到 [首页日志](https://womanyi.github.io/#journal) 的「本站日志」与 `data/projects.config.mjs` 的 `siteChangelog`。

---

## v1.0.0 — 2026-12-29 · 首次上线

**主题：把散落的灵感，酿成可以握住的星光。**

首个公开版本上线 GitHub Pages（<https://womanyi.github.io/>），昔涟主题个人作品集正式与大家见面。

### 新增

- **视觉与主题**：深夜靛紫 × 昔涟粉 × 紫藤 × 星蓝的「星涟梦境」配色；「星夜 / 晨光」双主题切换并记住选择；Canvas 星尘、花瓣与涟漪粒子、极光渐变、逐字焕光标题、打字轮播、点击水波纹、滚动进度线、数字滚动、卡片悬停 3D 轻倾斜与聚光、弹层与灯箱过渡，完整支持 `prefers-reduced-motion`。
- **作品星图**：7 个开源项目的卡片（Chatsuper（昔涟）、GithubUP、涟音 BiliDown、涟舟 FTP、SetupForge、Dsh-Retry 自动重试、系统提示词编辑器），支持 全部 / Android / Windows / DSH 插件 筛选；每张卡片可直达 GitHub 仓库、下载最新版主附件、打开图文详情。
- **图文详情弹层**：项目封面横幅、最新版本 / 更新日期 / 平台 / 语言与许可 / 源码仓库信息条、亮点列表、真实界面截图或原创主题概念插画（明确标注）画廊与灯箱（左右键切换、Esc 关闭）、全部最新 Release 附件（含大小与用途说明）、完整版本记录、风险与许可提示。
- **精选速览**：涟音 BiliDown、涟舟 FTP、SetupForge 三组真实界面拼贴展示，点击可进入对应详情。
- **更新日志**：聚合来自 GitHub Releases 的 16 条项目更新（按项目筛选、时间轴展示、展开全部），以及本站日志；页面标注数据同步时间。
- **关于与联系**：个人头像名片、温柔自述、手写引语、事实清单、写信与复制邮箱按钮、大号联系卡片。
- **法务页面**：独立的用户协议、免责声明、开源许可与第三方声明页面，以及昔涟主题 404 页面。
- **数据工程**：`scripts/fetch-github.mjs` 从 GitHub 公开 API 同步仓库 / Release / README；`scripts/build-data.mjs` 合并人工文案生成 `assets/js/data.js`；提供 `check-links.mjs` 与基于 Edge CDP 的 `test-site.mjs` 自测脚本。
- **素材与优化**：真实项目截图与昔涟壁纸本地化为 WebP；开源字体「站酷小薇体」「马善政毛笔楷书」按实际用字子集化为 woff2 并自托管（附 OFL 原文）；生成 1200×630 Open Graph 分享封面；SEO 元信息、JSON-LD 结构化数据、`sitemap.xml`、`robots.txt`；全部动效尊重减弱动态效果偏好。
- **文档**：`README.md`、`CHANGELOG.md`、GPL-3.0 `LICENSE`、开源字体 OFL 许可。

### 数据快照（2026-12-29）

| 项目 | 最新版本 | 发布数 | 最新附件数 |
| --- | --- | --- | --- |
| Chatsuper（昔涟） | v14.7.2 | 1 | 1 |
| GithubUP | v0.8.0 | 8 | 3 |
| 涟音 BiliDown | v1.3.0 / v1.2.1 | 1 | 5 |
| 涟舟 FTP | v1.0.3 | 1 | 1 |
| SetupForge | v2.0.0 | 1 | 4 |
| Dsh-Retry 自动重试 | v1.1.1 | 3 | 3 |
| 系统提示词编辑器 | v1.0.1 | 1 | 5 |
| **合计** | — | **16** | **42** |

> 项目实际数据以作者 GitHub 仓库与 Releases 为准；更新项目版本后请重新运行同步与构建脚本。

### 已知说明

- 「今日」相关日期显示统一使用 `Asia/Shanghai` 时区。
- Chatsuper（昔涟）仓库未提供界面截图，本站展示其内置昔涟主题壁纸并明确标注并非应用界面截图；GithubUP、Dsh-Retry、系统提示词编辑器使用原创主题概念插画，应用图标来自各自仓库。
- 本站为纯静态页面，不收集访客个人数据；主题偏好仅保存在浏览器 `localStorage`。
