# 涟光集 — ManYi（LuLu）的个人站点

独立开发者 ManYi（LuLu）的个人主页：放自己写的 Android、Windows 应用和 DeepSeek Harness 插件，也有私有项目「番茄书阁」的介绍与安装包。

- 在线访问：<https://womanyi.github.io/>
- 作者：ManYi（LuLu） · <womanyi2023@outlook.com> · GitHub：[@Womanyi](https://github.com/Womanyi)
- 当前版本：**v1.5.0**（2027-01-02）· 站点源码 GNU GPL-3.0-or-later

![首页截图](docs/screenshot-home.png)

![私有项目截图](docs/screenshot-private.png)

---

## 页面内容

| 区块 | 内容 |
| --- | --- |
| 首屏 | 自我介绍、GitHub 链接、作品数量、昔涟壁纸（来自 CyreneChatAndroid 仓库内置图库） |
| 关于 | 头像、联系方式、几段平实的自述 |
| 公开项目 | 10 个开源项目（CyreneChatAndroid、PinkNote Pro、GithubUP、DesktopUPsetting · 星启、AppCertBlocker、涟音 BiliDown、涟舟 FTP、SetupForge、Dsh-Retry、系统提示词编辑器），可按 Android / Windows / DSH 插件筛选；卡片直接下载主文件，点标题或图片看详情 |
| 私有项目 | 番茄书阁 Windows 版 v2.99.0、Android 版 v3.41.0：源码在私有仓库，最新安装包已公开上传到本站 Release v1.5.0，可直接下载 |
| 更新记录 | 公开项目的 28 条 GitHub Release 时间轴（按项目筛选、展开全部）+ 本站更新日志 |
| 联系 | 邮箱、复制邮箱、GitHub |
| 详情弹层 | 项目说明、主要功能、截图与图片（灯箱可放大）、最新版本的完整文件列表与直链下载、历史版本 |
| 法务页面 | `terms.html` 用户协议、`disclaimer.html` 免责声明、`licenses.html` 开源许可与第三方声明、`404.html` |

所有下载按钮都是真实文件直链：

- 公开项目：`https://github.com/Womanyi/<仓库>/releases/download/<标签>/<文件名>`
- 番茄书阁：`https://github.com/Womanyi/Womanyi.github.io/releases/download/v1.5.0/<文件名>`

## 关于 v1.3.x 的改动

v1.5.0：同步新年更新。PinkNote Pro 更新到 1.1.0（所见即所得预览编辑、只读源码视图、自动标题识别，截图换为 v1.1.0）；番茄书阁 Windows 2.99.0 / Android 3.41.0 新安装包公开上传到本站 Release v1.5.0，直链与历史版本同步；公开数据刷新为 10 个项目 / 28 条 Release / 81 个附件。

v1.4.0：公开项目增加到 10 个，新增 PinkNote Pro（Android 离线 Markdown 笔记）、DesktopUPsetting · 星启（Windows 开机自启动管家）、AppCertBlocker（Windows 应用与证书黑名单管理器），Chatsuper（昔涟）同步到 14.8；首页数量、筛选计数与开源许可表格同步更新。

v1.3.1：把首屏、关于、项目和区域说明的文案改短，只留必要信息；视觉与功能不变。

v1.3.0 把站点从深色霓虹卡片风改成了暖纸色的简洁排版，主要是去掉「模板味 / AI 味」：

- 默认日间模式（暖纸色背景、深墨色文字、少量玫瑰粉点缀），右上角可切换夜间模式
- 去掉 Canvas 星尘粒子、极光光斑、渐变文字、发光按钮、打字机、数字滚动、卡片 3D 倾斜、点击水波纹和重复的「精选速览」大图区
- 标题不再使用英文小标签（ABOUT ME 之类）与编号，改成直接的中文栏目
- 重写首屏、关于和各项目的一句话说明，用平时说话的语气，讲清楚「是什么、给谁用」
- 只保留细微的过渡：首屏一团缓慢的玫瑰色光晕、标题下方的花瓣小图标轻轻摆动、卡片淡入、链接下划线与悬停变色；全部尊重 `prefers-reduced-motion`
- 字体只保留「站酷小薇体 ZCOOL XiaoWei」标题子集（约 99 KB，字体文件本身仍在仓库 `assets/fonts/`，页面按需加载）；手写体 Ma Shan Zheng 已移除
- 直链下载、私有仓库说明、法务页面、更新日志等功能全部保留

## 目录结构

```text
Womanyi.github.io/
├─ index.html                  # 首页
├─ terms.html / disclaimer.html / licenses.html / 404.html
├─ CHANGELOG.md                # 站点更新日志
├─ LICENSE                     # GPL-3.0 全文
├─ robots.txt / sitemap.xml / .nojekyll
├─ assets/
│  ├─ css/style.css            # 全站样式（暖纸色 · 日间 / 夜间）
│  ├─ js/data.js               # 生成的数据（项目、附件直链、更新记录、本站日志）
│  ├─ js/app.js                # 交互脚本（主题、筛选、详情弹层、灯箱、更新记录）
│  ├─ fonts/                   # ZCOOLXiaoWei-Subset.woff2 与 OFL 许可原文
│  └─ img/                     # 头像、壁纸、截图、图标、原创概念插画、分享封面
├─ data/
│  ├─ github-snapshot.json     # GitHub 公开数据快照（仓库 / Release / 附件）
│  ├─ projects.config.mjs      # 人工维护：站点信息、公开项目文案、私有项目介绍与公开 Release 直链、更新日志
│  ├─ release-feed.json        # 公开项目聚合更新日志
│  ├─ assets-manifest.json     # 素材下载清单
│  └─ readmes/                 # 各公开项目 README 原文（核对文案用）
├─ docs/                       # 自测截图
└─ scripts/
   ├─ fetch-github.mjs         # 同步公开 GitHub 数据
   ├─ fetch-assets.py          # 下载并压缩公开素材
   ├─ build-data.mjs           # 合并配置与快照 → assets/js/data.js
   ├─ subset-fonts.py          # 站酷小薇体标题子集
   ├─ make-og.py               # 生成 1200×630 分享封面
   ├─ check-links.mjs          # 校验站内资源、附件直链、私有项目无链接泄露
   └─ test-site.mjs            # 无头浏览器自测（Edge DevTools Protocol）
```

## 本地预览

纯静态站点，数据已打包进 `assets/js/data.js`，可以直接双击 `index.html` 打开；也可以用任意静态服务器：

```powershell
python -m http.server 8080
```

访问 `http://localhost:8080/`。带 `#project/<id>` 的链接会直接打开对应项目详情，例如 `index.html#project/bili`、`index.html#project/tomato-win`。

## 更新与维护

### 同步公开 GitHub 数据

需要 Node.js 22+，无需安装依赖：

```powershell
node scripts/fetch-github.mjs      # 重新抓取公开仓库、Release 与 README 原文（可设 GITHUB_TOKEN 提高限额）
node scripts/build-data.mjs        # 重新生成 assets/js/data.js
```

- 新增公开项目 Release 后，如果 `build-data.mjs` 提示缺少中文摘要，请在 `data/projects.config.mjs` 的 `releaseNotes` 中按 `仓库名@Tag` 补一条 `{ title, text, tags }`。
- 公开项目的名称、一句话说明、`primaryAsset`（卡片「下载」默认指向的文件）等都在 `data/projects.config.mjs` 里维护。
- **私有项目**在 `privateProjects` 中维护：填写可公开的介绍、亮点、版本号与文件列表，以及公开上传后的直链 `url`（指向本站 GitHub Release）。不要把私有仓库地址、源代码或私有 Release 链接写进去。`build-data.mjs` 会检查最新附件是否都带 `url`。

### 素材与字体（一般不常运行）

```powershell
python scripts/fetch-assets.py               # 需要 Pillow；并发下载并转为 WebP
python scripts/subset-fonts.py <pydeps>       # 需要 fonttools + brotli；生成标题字体子集
python scripts/make-og.py                     # 生成 assets/img/og-cover.jpg（使用系统微软雅黑）
```

> 公开素材来自作者本人的 GitHub 仓库（`Womanyi/*`）与 Google Fonts；字体许可见 [licenses.html](licenses.html)。私有项目的封面插画为本站原创，不走下载脚本。

### 更新日志

1. 在 `data/projects.config.mjs` 的 `siteChangelog` 顶部追加新版本条目；
2. 在 `CHANGELOG.md` 顶部追加同版本说明；
3. 更新 `site.version` 与 `site.updated`；
4. 运行 `node scripts/build-data.mjs`，重新测试并推送。

## 测试

```powershell
node scripts/check-links.mjs            # 站内资源、锚点、附件直链、私有项目隐私校验
node scripts/check-links.mjs --online   # 额外 HEAD 检查线上页面与全部 27 个最新附件直链
node scripts/test-site.mjs              # Edge 无头浏览器交互与响应式自测，并更新 docs 截图
```

自测覆盖：控制台错误与资源加载、桌面 / 平板 / 手机横向溢出、4 个筛选状态、10 个公开项目详情与 GitHub 直链、2 个私有项目详情与本站 Release 直链及无私有仓库链接、画廊灯箱与键盘切换、主题切换与持久化（默认日间）、更新记录筛选 / 展开 / 本站更新、深链接直达、`prefers-reduced-motion` 降级、三份法务页与 404。

## 设计说明

- **颜色**：日间为暖纸色 `#f8f3ef` 底、近白卡片与深墨色文字；夜间为暖炭紫底与柔和的字色。强调色使用低饱和的玫瑰粉（日间 `#a85075`，夜间 `#e7a3b9`），来源是昔涟主题，但只做点缀
- **字体**：标题用开源「站酷小薇体」，正文使用系统无衬线字体（Segoe UI / PingFang SC / 微软雅黑等）
- **排版**：1120px 内容宽度，三列项目网格，细边框卡片、10–14px 圆角，尽量少用大圆角与阴影
- **动效**：只保留极少量的缓慢光晕呼吸、花瓣摆动、淡入与悬停反馈；没有粒子画布、视差、倾斜或连环动画，且全部在 `prefers-reduced-motion` 下关闭
- **无障碍**：语义化标签、跳到主内容链接、可见焦点、弹层焦点圈禁、Esc 关闭、灯箱左右方向键、`aria-*` 状态同步；关闭 JavaScript 时仍可阅读静态项目列表与下载链接

## 作者与许可

- **作者**：ManYi（LuLu） · <womanyi2023@outlook.com> · GitHub [@Womanyi](https://github.com/Womanyi)
- **站点源码**：GNU General Public License v3.0 or later（见 [LICENSE](LICENSE)）
- **公开项目**：按各仓库许可证（GPL-3.0 / GPL-3.0-or-later / MIT）
- **私有项目**：番茄书阁 Windows / Android 版源代码保存在私有仓库中不公开，代码许可证为 GPL-3.0；其最新安装包公开存放在本站 GitHub Release
- **第三方素材与字体**：见 [licenses.html](licenses.html)。「昔涟」主题仅作个人喜好展示，与米哈游 / HoYoverse、DeepSeek、哔哩哔哩、番茄小说等官方均无隶属或背书关系
