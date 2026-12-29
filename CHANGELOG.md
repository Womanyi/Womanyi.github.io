# 更新日志 · 涟光集 Cyrene Home

本站采用语义化版本号（`v主版本.次版本.修订号`）。每次更新都会同步到 [首页日志](https://womanyi.github.io/#journal) 的「本站日志」与 `data/projects.config.mjs` 的 `siteChangelog`。

---

## v1.2.0 — 2026-12-30 · 直链下载版

**主题：把每一份作品，都直接递到想认识它的人手里。**

### 变更

- **公开项目恢复直链下载**：7 个公开项目的卡片「下载」、详情弹层「立即下载」与文件列表「下载」全部指向各自 GitHub Releases 的原始附件（`https://github.com/Womanyi/<仓库>/releases/download/<标签>/<文件名>`）；公开项目继续保留 GitHub 仓库与 Release 说明页链接。
- **私有仓库作品公开提供安装包直链**：将「番茄书阁」Windows v2.97.0 的 4 个最新文件（安装包、绿色版 7z、运行库检测版、全包含版）与 Android v3.38.0 的通用 APK 公开上传到本站 GitHub Release **v1.2.0**，并在「私有星藏」卡片、详情弹层与文件列表中提供直接下载。5 个文件上传前已逐一核对与私有仓库原始发布文件的大小及 SHA-256 一致。
- **私有仓库源代码仍保持私有**：`Tomato-book-Windows` 与 `Tomato-book-Android` 的源代码、提交记录不公开；站点数据中仍不包含私有仓库链接、私有 Release 链接或源代码，仅包含本站 Release 的公开安装包直链。
- 移除 v1.1.0 引入的「邮件获取 / 邮箱联系获取」下载按钮与 `mailtoFor` 生成逻辑；联系邮箱仍保留在「关于我」「联系」与页脚，用于交流与反馈，不再承担下载申请功能。
- `build-data.mjs` 恢复输出公开项目附件 `url`，并保留私有项目的公开直链；新增直链完整性检查（若最新附件缺少 `url` 会告警并以非零退出码提示补充）。
- 私有项目最新文件说明与下载区标题更新：「下载最新版」、「立即下载」与「下载」按钮；弹层元信息「仓库状态」显示「私有仓库（源码不公开）」。
- 首页无 JavaScript 静态列表同步更新为直链（公开项目主文件与番茄书阁安装包 / APK），私有项目列表补充直接下载链接。
- `check-links.mjs` 升级为直链与隐私校验：检查公开项目直链是否指向对应仓库 Releases、私有项目直链是否指向本站 Release v1.2.0、私有仓库不得泄露、站点文件中禁止残留邮件获取字样与被排除的仓库名；`--online` 可一次性 HEAD 校验线上页面与全部 27 个最新附件直链。
- 用户协议、免责声明、开源许可页更新为 v1.2.0 直链下载条款，并说明番茄书阁安装包公开、源代码不公开及 GPL-3.0 许可情况。

### 公开上传到本站 Release v1.2.0 的番茄书阁文件

| 平台 | 文件 | 字节 | SHA-256（与私有仓库原始文件一致） |
| --- | --- | --- | --- |
| Windows | `TomatoBook-WinForms-v2.97.0-installer.exe` | 27,788,315 | `e17ecd739dace2364b402dab7aeb175b0a9deef6fb2f2834faa2fa1c188250ae` |
| Windows | `TomatoBook-WinForms-v2.97.0-portable.7z` | 25,745,229 | `faea2c2b3cabd8acd18e4b6617548e83ba628781430571293e70b95c3004101a` |
| Windows | `TomatoBook-WinForms-v2.97.0-runtime-check.exe` | 27,789,836 | `d3321bb84c719efbb0e50ccf9e33f953873e124953edc543ccfd91fb7fc57f4c` |
| Windows | `TomatoBook-WinForms-v2.97.0-full-bundled.exe` | 650,288,320 | `fd0145b9b1254fdf37602ca70afa440b9b92bdb6228f17bc3c98600bf49ed959` |
| Android | `FanqieShelf-3.38.0-android-universal.apk` | 38,223,982 | `623d5f396c1faada8ddb73db62126ee91a9f7040d693245add9b571255cfa167` |

> 全部文件直链前缀：`https://github.com/Womanyi/Womanyi.github.io/releases/download/v1.2.0/`。私有仓库本身不公开，介绍内容整理自项目 README，最新状态以项目实际为准；「番茄书阁」与番茄小说官方无任何关联，请遵守法律法规与平台协议、支持正版。

### 已知说明

- 卡片与详情弹层的默认「下载 / 立即下载」主文件：番茄书阁 Windows 版为 `portable.7z`（绿色版），Android 版为 `FanqieShelf-3.38.0-android-universal.apk`；全部 5 个文件均可在对应详情弹层下载。
- 后续上传番茄书阁新版本时，请同步上传新文件到本站 Release，并更新 `data/projects.config.mjs` 中 `privateProjects` 的 `latestTag`、`latestAt`、`releases[0].assets`（名称、大小与 `url`）。

---

## v1.1.0 — 2026-12-30 · 私有星藏与邮件联系获取

**主题：把藏起来的星，也轻轻介绍给你；把获取的方式，交还给一次真诚的通信。**

### 新增

- **「私有星藏」板块**：在作品星图之后新增独立板块，介绍两个私有仓库作品——「番茄书阁 · Windows 版」（`Tomato-book-Windows`，v2.97.0，WinForms + WebView2，Windows 10 1809 ～ 11 26H2）与「番茄书阁 · Android 版」（`Tomato-book-Android`，v3.38.0，Kotlin + 微涟 M3，Android 7.1+）。
- 每个私有作品都有独立卡片与「完整介绍」弹层：定位简介、亮点列表、最新版本与更新日期、可提供的文件名与大小、版本记录；卡片带锁标识「私有仓库」，不展示仓库链接与下载地址。
- **原创主题概念插画**：新增 `tomato-win.svg`（桌面书窗）、`tomato-android.svg`（掌中书阁）与 `icon-tomato.svg` 图标，均为本站原创，并非私有仓库素材或真实界面截图。
- 导航新增「私有」、页脚新增「私有星藏」入口；首页首屏数据概览加入「2 个私有项目」。
- 本站日志新增 v1.1.0 条目；用户协议、免责声明与开源许可页同步加入私有仓库、邮件获取与第三方学习研究工具相关说明。

### 变更

- **全站下载入口改为邮件联系**：项目卡片「下载」→「邮件获取」；详情弹层「下载最新版」→「邮箱联系获取」；文件列表每行「下载」→「邮件获取」。所有按钮均为 `mailto:womanyi2023@outlook.com`，由 `mailtoFor()` 预填项目名称、当前版本、文件名 / 大小与使用平台。
- **数据层去除下载链接**：`assets/js/data.js` 中所有附件只保留 `name` 与 `size`；`build-data.mjs` 在生成站点数据时剥离任何附件 URL。私有项目仅来源于人工维护的 `privateProjects` 配置，`github`、`archiveUrl` 与 Release `htmlUrl` 均置空，不保存任何私有仓库链接或源代码。
- 详情弹层的获取说明改为：「本站不提供直接下载链接。如需获取安装包，请邮件联系作者，并注明项目、版本与所需文件；作者会按实际情况回复。」私有项目改为「获取方式」与私有仓库说明。
- 公开项目仍保留 GitHub 仓库链接与 Release 说明页链接（方便阅读源码与更新记录），但站内不再出现 `releases/download`、`releases/latest` 或 `download` 类直链。
- 无 JavaScript 静态列表同步改为邮件获取 / 邮件联系链接，并加入私有仓库作品介绍；筛选按钮与统计仍以 7 个公开作品为准（`全部 7 / Android 3 / Windows 3 / DSH 插件 3`）。
- `check-links.mjs` 重写校验目标：校验站内资源、锚点、邮件链接预填数据、私有项目无链接泄露，并禁止页面与数据中出现直接下载地址与被排除的仓库名。
- 字体子集同步收录新增用字（私有板块标题、私有项目名、获取方式标题与两段手写标语）；开源字体子集大小约 169 KB + 77 KB。
- 本项目文档 `README.md` 全面更新；`data.js` 中不再保留旧字段 `totals.downloads`（避免继续暗示站内下载统计）。

### 私有作品快照（2026-12-29 读取自作者私有仓库）

| 作品 | 私有仓库 | 最新版本 | 版本数 | 最新版本文件 |
| --- | --- | --- | --- | --- |
| 番茄书阁 · Windows 版 | `Tomato-book-Windows` | v2.97.0 | 5 | 安装包、绿色版 7z、运行库检测版、全包含版（4 个） |
| 番茄书阁 · Android 版 | `Tomato-book-Android` | v3.38.0 | 4 | `FanqieShelf-3.38.0-android-universal.apk`（1 个） |

> 以上介绍整理自两个私有仓库的 README 与 Release 元数据；私有仓库源码与安装包不随本站公开。备份性质的私有仓库不在本站展示范围内。

### 已知说明

- 私有项目介绍可能滞后于私有仓库的实际开发进度；作者更新介绍时请在 `data/projects.config.mjs` 的 `privateProjects` 中调整版本号、日期与亮点。
- 公开项目更新日志仍同步自 GitHub Releases（16 条）；私有项目的版本记录仅在各自详情弹层展示标签、日期与名称，不提供 Release 链接。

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
