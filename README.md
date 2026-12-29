# 涟光集 · Cyrene Home

> 把散落的灵感，酿成可以握住的星光。
>
> **ManYi（LuLu）** 的个人作品集 · 昔涟主题 · 纯静态网站
>
> 在线访问：<https://womanyi.github.io/> · 作者邮箱：<womanyi2023@outlook.com> · GitHub：<https://github.com/Womanyi>

![首页截图（由无头浏览器生成）](docs/screenshot-home.png)

![私有星藏板块截图](docs/screenshot-private.png)

---

## 这是什么

「涟光集」是作者把公开作品与私有仓库作品收进同一片星光里的个人主页，**所有作品的安装包都可以直接下载**：

- **7 个公开项目**：Chatsuper（昔涟）、GithubUP、涟音 BiliDown、涟舟 FTP、SetupForge、Dsh-Retry 自动重试、系统提示词编辑器 —— 下载文件直接来自各自 GitHub Releases
- **2 个私有仓库作品**：「番茄书阁」Windows 版（v2.97.0）与 Android 版（v3.38.0）—— 源代码仍保存在私有仓库中不公开；最新安装包已由作者公开上传到本站 GitHub Release v1.2.0，页面提供直链下载
- **直链下载**：项目卡片「下载 / 直链下载」、详情弹层「立即下载」与文件列表「下载」全部指向真实文件地址，点击直接开始下载，无需邮件申请
- **「私有星藏」板块**：介绍两个私有仓库作品的定位、亮点、最新版本与文件清单，并明确标注「私有仓库（源码不公开）」
- **图文详情弹层**：真实界面画廊与灯箱（私有项目使用原创主题概念插画并明确标注）、亮点介绍、风险与许可提示、最新版本文件下载列表与版本记录
- **更新日志**：聚合公开项目 16 条 GitHub Release 时间轴（可按项目筛选、展开全部）+ 本站日志
- **双主题**：默认「星夜」，可切换「晨光」，选择保存在浏览器本地
- **完整法务页面**：用户协议、免责声明、开源许可与第三方声明、404 页面
- **无第三方运行时依赖**：HTML + CSS + 原生 JavaScript + SVG，字体与图片全部本地自托管

## 页面结构

| 区块 | 说明 |
| --- | --- |
| Hero 首屏 | 昔涟壁纸主视觉、星尘粒子画布、逐字焕光标题、角色打字轮播、主按钮；数据概览含 7 个开源项目 / 2 个私有项目 |
| 数据星屑 | 公开项目 / 公开版本发布 / 公开发布附件 / 端覆盖 四个滚动计数 |
| 关于我 | 头像名片卡、温柔自述、手写引语、事实清单、写信与复制邮箱 |
| 作品星图（02） | 7 张公开项目卡片（全部 / Android / Windows / DSH 插件筛选）；每张卡可直达 GitHub 仓库、直接下载最新主文件、打开图文详情 |
| 私有星藏（03） | 2 张私有项目卡片（番茄书阁 Windows / Android 版）：锁标识、原创概念插画、定位与亮点、最新版本、直链下载、完整介绍弹层 |
| 精选速览（04） | 涟音 BiliDown、涟舟 FTP、SetupForge 三组真实界面拼贴 |
| 更新日志（05） | 项目更新（公开项目时间轴 + 项目筛选 + 展开全部）与 本站日志 双栏切换 |
| 联系 | 大号柔光卡片、邮箱与 GitHub 直达 |

## 下载直链（重点）

- **公开项目**：卡片「下载」、详情弹层「立即下载」、文件列表「下载」均指向 `https://github.com/Womanyi/<仓库>/releases/download/<标签>/<文件名>`，文件由各项目 GitHub Releases 直接提供。
- **私有仓库作品**：番茄书阁 Windows v2.97.0 的 4 个文件与 Android v3.38.0 的 APK 已公开上传到本站 GitHub Release **v1.2.0**，直链为 `https://github.com/Womanyi/Womanyi.github.io/releases/download/v1.2.0/<文件名>`；私有仓库的源代码与提交记录仍然不公开。
- `assets/js/data.js` 中每个项目最新版本的附件均包含 `name`、`size` 与 `url`（直链）；历史版本只保留标签、名称与日期。
- `app.js` 的 `getPrimaryAsset()` 通过 `primaryAsset` 正则（或内置优先级）选出卡片与弹层主按钮对应的主文件；其余文件在详情弹层列表与 Release 中提供。
- `scripts/check-links.mjs` 会校验每个附件直链的前缀、文件名与在线可用性，并确保私有仓库链接与被排除的仓库名不会出现在站点文件中。

### 番茄书阁公开上传到本站 Release v1.2.0 的文件

| 平台 | 文件名 | 大小 | 说明 |
| --- | --- | --- | --- |
| Windows | `TomatoBook-WinForms-v2.97.0-installer.exe` | 27,788,315 字节（26.5 MB） | Inno Setup 安装包，静默安装与干净卸载 |
| Windows | `TomatoBook-WinForms-v2.97.0-portable.7z` | 25,745,229 字节（24.6 MB） | 绿色压缩包，解压即用（卡片默认主文件） |
| Windows | `TomatoBook-WinForms-v2.97.0-runtime-check.exe` | 27,789,836 字节（26.5 MB） | 运行库检测版（检测 .NET Framework 4.7.2 与 WebView2） |
| Windows | `TomatoBook-WinForms-v2.97.0-full-bundled.exe` | 650,288,320 字节（620.2 MB） | 全包含版，内置 WebView2 与 .NET Framework 4.7.2 离线运行库 |
| Android | `FanqieShelf-3.38.0-android-universal.apk` | 38,223,982 字节（36.5 MB） | 通用 APK，Android 7.1+，含 arm64-v8a / armeabi-v7a / x86_64 |

> 以上 5 个文件与私有仓库发布时的原始文件字节 / SHA-256 完全一致（上传前逐一核对）。私有仓库的源代码与提交记录仍不公开。

## 私有仓库作品说明

| 作品 | 私有仓库名 | 版本 | 平台 | 说明 |
| --- | --- | --- | --- | --- |
| 番茄书阁 · Windows 版 | Tomato-book-Windows | v2.97.0（共 5 个版本） | Windows 10 1809 ～ 11 26H2 | WinForms + WebView2；搜索、阅读、多 AI 音色 / 真人讲书、下载缓存、书架管理、SMTC 与耳机媒体键 |
| 番茄书阁 · Android 版 | Tomato-book-Android | v3.38.0（共 4 个版本） | Android 7.1+ | Kotlin + 微涟 M3；推荐 / 搜索 / 排行、阅读、在线听书与音色切换、下载缓存、耳机控制 |

- 两个仓库均为**私有仓库**：不公开源代码与提交记录；本仓库只保存人工整理的公开介绍、版本号、文件列表与公开 Release 上的安装包直链，不保存私有仓库链接或源代码。
- 介绍内容整理自项目 README（2026-12-29）；私有项目卡片封面与图标（`tomato-win.svg`、`tomato-android.svg`、`icon-tomato.svg`）为本站原创，并非其仓库素材或真实界面截图。
- 「番茄书阁」为作者独立开发的第三方学习研究工具，与番茄小说官方无任何关联；请遵守当地法律法规与平台协议，支持正版。
- 另一个私有备份仓库不在本站展示范围内。

## 目录结构

```text
Womanyi.github.io/
├─ index.html                  # 首页（公开作品 + 私有星藏 + 精选速览 + 日志 + 联系）
├─ terms.html                  # 用户协议（含直链下载与私有仓库条款）
├─ disclaimer.html             # 免责声明（含私有仓库与第三方学习研究工具声明）
├─ licenses.html               # 开源许可与第三方声明（含私有仓库说明）
├─ 404.html                    # 404 页
├─ CHANGELOG.md                # 本站更新日志
├─ LICENSE                     # GPL-3.0 全文
├─ robots.txt / sitemap.xml / .nojekyll
├─ assets/
│  ├─ css/style.css            # 全站样式与动效（双主题）
│  ├─ js/data.js               # 生成的数据（含全部项目的附件直链与私有项目介绍）
│  ├─ js/app.js                # 交互脚本（getPrimaryAsset、直链下载与私有作品渲染）
│  ├─ fonts/                   # 子集化 woff2 字体 + OFL 许可原文
│  └─ img/                     # 头像、壁纸、截图、图标、原创概念插画（含番茄书阁三幅）、分享封面
├─ data/
│  ├─ github-snapshot.json     # GitHub 公开数据快照（仓库 / Release / 附件）
│  ├─ projects.config.mjs      # 人工维护：公开项目文案 + 私有项目介绍与公开 Release 直链 + 站点配置
│  ├─ release-feed.json        # 公开项目聚合更新日志
│  ├─ assets-manifest.json     # 公开素材下载清单
│  └─ readmes/                 # 各公开项目 README 原文（用于核对文案）
├─ docs/                       # 自测截图（含 screenshot-private.png）
└─ scripts/
   ├─ fetch-github.mjs         # 同步公开 GitHub 数据
   ├─ fetch-assets.py          # 下载并压缩公开素材 / 开源字体
   ├─ build-data.mjs           # 合并配置与快照 → assets/js/data.js（保留附件直链）
   ├─ subset-fonts.py          # 字体子集化
   ├─ make-og.py               # 生成分享封面 og-cover.jpg
   ├─ check-links.mjs          # 校验站内资源、附件直链、私有项目无链接泄露
   └─ test-site.mjs             # 无头浏览器自测（Edge CDP）
```

## 本地预览

站点为纯静态页面，且所有数据已打包进 `assets/js/data.js`，可以直接双击 `index.html` 打开；也可以用任意静态服务器：

```powershell
python -m http.server 8080
# 或
npx serve .
```

然后访问 `http://localhost:8080/`。带 `#project/<id>` 的地址可直接打开对应项目详情，例如 `index.html#project/bili`、`index.html#project/tomato-win`。

## 更新内容

### 同步公开 GitHub 数据

需要 Node.js 22+（无需安装任何依赖）：

```powershell
node scripts/fetch-github.mjs      # 重新抓取公开仓库、Release 与 README 原文（可用 GITHUB_TOKEN 提高限额）
node scripts/build-data.mjs        # 重新生成 assets/js/data.js（公共附件直链 + 私有项目介绍）
```

- 新增公开项目 Release 时，若 `build-data.mjs` 提示缺少中文摘要，请到 `data/projects.config.mjs` 的 `releaseNotes` 中按 `仓库名@Tag` 补一条 `{ title, text, tags }`。
- 公开项目文案、亮点、画廊与 `primaryAsset`（卡片「下载」默认引用的文件名）均在 `data/projects.config.mjs` 中维护。
- **私有项目**在 `data/projects.config.mjs` 的 `privateProjects` 中维护：填写可公开的介绍、亮点、版本号与文件名/大小，以及公开上传后的直链 `url`（指向本站 GitHub Release）；**不要**填写私有仓库链接、源代码或私有仓库的 Release 链接。上传新版本安装包时，请同步更新这里的 `url`、版本号、日期与文件大小。`build-data.mjs` 会检查每个最新附件是否都有直链。

### 重新下载素材与字体（一般不需要）

```powershell
python scripts/fetch-assets.py      # 需要 Pillow；并发下载并转为 WebP（仅公开项目素材）
python scripts/subset-fonts.py <pydeps>   # 需要 fonttools + brotli；按实际用字重新子集化字体
python scripts/make-og.py <pydeps>  # 生成 assets/img/og-cover.jpg
```

> 公开素材来源均为作者本人的 GitHub 仓库（`Womanyi/*`）与 Google Fonts 开源仓库；字体许可见 [licenses.html](licenses.html)。私有项目的概念插画为本站原创，不走下载脚本。

### 更新本站日志

1. 在 `data/projects.config.mjs` 的 `siteChangelog` 追加新版本条目；
2. 在 `CHANGELOG.md` 顶部追加同版本说明；
3. 更新 `site.version` 与 `site.updated`；
4. 运行 `node scripts/build-data.mjs`。

## 测试

```powershell
node scripts/check-links.mjs            # 站内资源、锚点、附件直链完整性、私有项目无链接泄露校验
node scripts/check-links.mjs --online   # 额外 HEAD 检查线上页面与全部最新附件直链是否可下载
node scripts/test-site.mjs              # 用本机 Edge 无头浏览器跑交互与响应式自测并截图
```

自测覆盖：控制台错误、桌面/平板/手机宽度横向溢出、4 个筛选状态、7 个公开项目弹层与 GitHub 直链下载、2 个私有项目弹层（本站 Release 直链、无私有仓库链接）、图库灯箱与键盘切换、双主题切换持久化、日志 Tab 切换、展开全部、深链接直达、`prefers-reduced-motion` 降级、三份法务页与 404。

## 设计说明

- **色板**：深夜靛紫背景 + 昔涟粉 `#ffb0d4` / 霞光玫 `#ff8cc0` / 紫藤 `#b79cff` / 星蓝 `#8fd4ff` / 香槟金 `#ffd9a0` / 珠光白；晨光主题使用粉白底与加深后的粉紫蓝强调色，保证对比可读
- **私有星藏**：与公开作品统一的卡片语言，使用暖橙 / 星紫的番茄书阁专属渐变与锁标识，强调「源码藏于匣中、安装包可直接下载」的差别
- **字体**：标题用开源「站酷小薇体 ZCOOL XiaoWei」，手写引语用「马善政毛笔楷书 Ma Shan Zheng」，正文使用系统无衬线字体栈；两套字体按实际用字子集化并自托管
- **动效**：Canvas 星尘 + 花瓣 + 涟漪、极光渐变、鼠标点击水波纹、滚动进度线、`IntersectionObserver` 错落淡入、数字滚动、打字轮播、卡片 3D 轻倾斜与聚光、弹层与灯箱过渡；尊重 `prefers-reduced-motion`
- **可访问性**：语义化标签、跳转链接、焦点可见、弹层焦点圈禁与 Esc 关闭、键盘左右键切换灯箱、`aria-*` 状态同步、对比度适配；关闭 JavaScript 时仍可阅读静态作品列表、私有作品介绍与主要文件的直接下载链接
- **性能**：无框架、无 CDN、无追踪；图片 WebP + `loading="lazy"`、关键壁纸与字体预加载、动画仅使用 `transform/opacity`、Canvas 在不可见或标签页隐藏时暂停

## 浏览器支持

- 现代浏览器（最近两年的 Chrome / Edge / Firefox / Safari / 移动端浏览器）
- 使用了 `aspect-ratio`、`backdrop-filter`、`color-mix` 等现代 CSS 特性；在不支持的旧浏览器中会优雅降级为基础布局，不影响阅读与下载

## 作者与许可

- **作者**：ManYi（LuLu） · <womanyi2023@outlook.com> · GitHub [@Womanyi](https://github.com/Womanyi)
- **站点源码**：GNU General Public License v3.0 or later（见 [LICENSE](LICENSE)）
- **公开项目**：按其各自仓库许可证（GPL-3.0 / GPL-3.0-or-later / MIT）发布
- **私有项目**：番茄书阁 Windows / Android 版源代码保存在私有仓库中不公开，代码许可证为 GPL-3.0；其最新安装包由作者公开上传至本站 GitHub Release v1.2.0
- **第三方素材与字体**：见 [licenses.html](licenses.html)。「昔涟」主题为个人喜爱的设计灵感，与米哈游 / HoYoverse、DeepSeek、哔哩哔哩、番茄小说等官方均无隶属或背书关系
