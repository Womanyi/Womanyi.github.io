# 涟光集 · Cyrene Home

> 把散落的灵感，酿成可以握住的星光。
>
> **ManYi（LuLu）** 的个人作品集 · 昔涟主题 · 纯静态网站
>
> 在线访问：<https://womanyi.github.io/> · 作者邮箱：<womanyi2023@outlook.com> · GitHub：<https://github.com/Womanyi>

![首页截图（由无头浏览器生成）](docs/screenshot-home.png)

---

## 这是什么

「涟光集」是作者把七个开源项目收进同一片星光里的个人主页：

- **7 个真实项目**：Chatsuper（昔涟）、GithubUP、涟音 BiliDown、涟舟 FTP、SetupForge、Dsh-Retry 自动重试、系统提示词编辑器
- **16 次版本发布 / 42 个下载附件**：数据来自 GitHub 公开 API（快照时间 2026-12-29），每个下载按钮直达对应 Release 原始附件
- **图文详情弹层**：真实截图画廊 + 灯箱放大、项目亮点、注意事项、完整版本记录与下载列表
- **更新日志**：聚合全部 Release 时间轴（可按项目筛选、展开全部）+ 本站日志
- **双主题**：默认「星夜」，可切换「晨光」，选择保存在浏览器本地
- **完整法务页面**：用户协议、免责声明、开源许可与第三方声明、404 页面
- **无第三方运行时依赖**：HTML + CSS + 原生 JavaScript + SVG，字体与图片全部本地自托管

## 页面结构

| 区块 | 说明 |
| --- | --- |
| Hero 首屏 | 昔涟壁纸主视觉、星尘粒子画布、逐字焕光标题、角色打字轮播、主按钮 |
| 数据星屑 | 开源项目 / 发布次数 / 附件数量 / 端覆盖 四个滚动计数 |
| 关于我 | 头像名片卡、温柔自述、手写引语、事实清单、写信与复制邮箱 |
| 作品星图 | 7 张项目卡片（支持 全部 / Android / Windows / DSH 插件 筛选）、悬停微倾斜、快捷下载与 GitHub |
| 精选速览 | 涟音 BiliDown、涟舟 FTP、SetupForge 三组真实界面拼贴 |
| 更新日志 | 项目更新（左侧项目筛选 + 时间轴 + 展开全部）与 本站日志 双栏切换 |
| 联系 | 大号柔光卡片、邮箱与 GitHub 直达 |

## 目录结构

```text
Womanyi.github.io/
├─ index.html                  # 首页
├─ terms.html                  # 用户协议
├─ disclaimer.html             # 免责声明
├─ licenses.html               # 开源许可与第三方声明
├─ 404.html                    # 404 页
├─ CHANGELOG.md                # 本站更新日志
├─ LICENSE                     # GPL-3.0 全文
├─ robots.txt / sitemap.xml / .nojekyll
├─ assets/
│  ├─ css/style.css            # 全站样式与动效（双主题）
│  ├─ js/data.js               # 生成的项目与日志数据（勿手改）
│  ├─ js/app.js                # 交互脚本
│  ├─ fonts/                   # 子集化 woff2 字体 + OFL 许可原文
│  └─ img/                     # 头像、壁纸、截图、图标、概念插画、分享封面
├─ data/
│  ├─ github-snapshot.json     # GitHub 公开数据快照（仓库 / Release / 附件）
│  ├─ projects.config.mjs      # 人工维护的项目文案与配置
│  ├─ release-feed.json        # 聚合后的更新日志
│  ├─ assets-manifest.json     # 素材下载清单
│  └─ readmes/                 # 各项目 README 原文（用于核对文案）
└─ scripts/
   ├─ fetch-github.mjs         # 同步 GitHub 数据
   ├─ fetch-assets.py          # 下载并压缩图片 / 字体
   ├─ build-data.mjs           # 合并配置与快照 → assets/js/data.js
   ├─ subset-fonts.py          # 字体子集化
   ├─ make-og.py               # 生成分享封面 og-cover.jpg
   ├─ check-links.mjs          # 校验站内资源与附件链接
   └─ test-site.mjs            # 无头浏览器自测（基于 Edge CDP）
```

## 本地预览

站点为纯静态页面，且所有数据已打包进 `assets/js/data.js`，可以直接双击 `index.html` 打开；也可以用任意静态服务器：

```powershell
# 任选其一
python -m http.server 8080
# 或者
npx serve .
```

然后访问 `http://localhost:8080/`。

> 切换路由带 `#project/<id>` 的地址可直接打开对应项目详情（例如 `index.html#project/bili`）。

## 更新内容

### 同步 GitHub 数据

需要 Node.js 22+（无需安装任何依赖）：

```powershell
node scripts/fetch-github.mjs      # 重新抓取仓库、Release 与 README 原文（可用 GITHUB_TOKEN 提高限额）
node scripts/build-data.mjs        # 重新生成 assets/js/data.js
```

- 新增 Release 时，若 `build-data.mjs` 提示缺少中文摘要，请到 `data/projects.config.mjs` 的 `releaseNotes` 中按 `仓库名@Tag` 补一条 `{ title, text, tags }`。
- 项目文案、亮点、画廊与下载说明均在 `data/projects.config.mjs` 中维护；`primaryAsset` 用于指定卡片上「下载」按钮默认指向的附件。

### 重新下载素材（一般不需要）

```powershell
python scripts/fetch-assets.py      # 需要 Pillow；并发下载并转为 WebP
python scripts/subset-fonts.py <pydeps>   # 需要 fonttools + brotli；按实际用字重新子集化字体
python scripts/make-og.py           # 生成 assets/img/og-cover.jpg
```

> 素材来源均为作者本人的 GitHub 仓库（`Womanyi/*`）与 Google Fonts 开源仓库，许可见 [licenses.html](licenses.html)。

### 更新本站日志

1. 在 `data/projects.config.mjs` 的 `siteChangelog` 追加新版本条目；
2. 在 `CHANGELOG.md` 顶部追加同版本说明；
3. 更新 `site.version` 与 `site.updated`；
4. 运行 `node scripts/build-data.mjs`。

## 测试

```powershell
node scripts/check-links.mjs   # 校验站内资源、Release 附件链接（需联网）
node scripts/test-site.mjs     # 用本机 Edge 无头浏览器跑交互与响应式自测并截图
```

自测覆盖：控制台错误、桌面/平板/手机宽度横向溢出、筛选 4 个状态、卡片详情弹层、下载链接数量、版本记录、图库灯箱与键盘切换、双主题切换持久化、日志 Tab 切换、展开全部、深链接直达、`prefers-reduced-motion` 降级。

## 设计说明

- **色板**：深夜靛紫背景 + 昔涟粉 `#ffb0d4` / 霞光玫 `#ff8cc0` / 紫藤 `#b79cff` / 星蓝 `#8fd4ff` / 香槟金 `#ffd9a0` / 珠光白；晨光主题使用粉白底与加深后的粉紫蓝强调色，保证对比可读
- **字体**：标题用开源「站酷小薇体 ZCOOL XiaoWei」，手写引语用「马善政毛笔楷书 Ma Shan Zheng」，正文使用系统无衬线字体栈；两套字体按实际用字子集化并自托管
- **动效**：Canvas 星尘 + 花瓣 + 涟漪、极光渐变、鼠标点击水波纹、滚动进度线、`IntersectionObserver` 错落淡入、数字滚动、打字轮播、卡片 3D 轻倾斜与聚光、弹层与灯箱过渡；尊重 `prefers-reduced-motion`
- **可访问性**：语义化标签、跳转链接、焦点可见、弹层焦点圈禁与 Esc 关闭、键盘左右键切换灯箱、`aria-*` 状态同步、对比度适配；关闭 JavaScript 时仍可阅读静态作品列表与全部外链
- **性能**：无框架、无 CDN、无追踪；图片 WebP + `loading="lazy"`、关键壁纸与字体预加载、动画仅使用 `transform/opacity`、Canvas 在不可见或标签页隐藏时暂停

## 浏览器支持

- 现代浏览器（最近两年的 Chrome / Edge / Firefox / Safari / 移动端浏览器）
- 使用了 `aspect-ratio`、`backdrop-filter`、`color-mix` 等现代 CSS 特性；在不支持的旧浏览器中会优雅降级为基础布局，不影响阅读与下载

## 作者与许可

- **作者**：ManYi（LuLu） · <womanyi2023@outlook.com> · GitHub [@Womanyi](https://github.com/Womanyi)
- **站点源码**：GNU General Public License v3.0 or later（见 [LICENSE](LICENSE)）
- **各展示项目**：按其各自仓库许可证（GPL-3.0 / GPL-3.0-or-later / MIT）发布
- **第三方素材与字体**：见 [licenses.html](licenses.html)。「昔涟」主题为个人喜爱的设计灵感，与米哈游 / HoYoverse 等官方无隶属关系

> 网站图标、概念插画与页面代码由 ManYi（LuLu）创作；下载文件均托管于作者本人的 GitHub Releases，本站不直接托管安装包。
