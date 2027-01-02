# PinkNote Pro

**一套微涟 M3 设计的、离线优先、原生支持 Markdown 写作与编辑的私人小本子。**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)

- GitHub：[Womanyi/PinkNote-Pro](https://github.com/Womanyi/PinkNote-Pro)（公开仓库）
- 作者：**ManYi（LuLu）**
- 邮箱：**womanyi2023@outlook.com**
- 版本：**1.1.0** · 2026-12-31
- 包名：`com.manyi.pinknotepro`
- 最低：Android 7.1（API 25）· targetSdk 34

---

## 为什么是 PinkNote Pro

借鉴前作 PinkNote 1.4.0 的功能骨架（文件夹 + 富文本 + 表情贴纸 + 本地备份 + 局域网分享），按微涟 M3 设计系统整体重做，并把 **Markdown 编辑 / 预览 / 表格 / 公式 / 代码高亮 / 附件 / 导出 PDF 与 .md** 做成核心能力。所有渲染资源随 APK 打包，**不开网络也能完整使用**。

## 功能

- **微涟 M3 统一视觉**：粉紫渐变品牌头、20dp 圆角卡片、14dp 按钮/输入框、浅色与暮色两套 Material 3 配色（跟随系统 / 手动切换）。
- **所见即所得编辑（v1.1.0 起，已删除独立源码编辑模式）**：打开笔记即进入可编辑预览——点按段落 / 标题 / 引用 / 列表 / 任务列表即可直接打字，回车拆段，选中文字点「加粗 / 斜体 / 删除线 / 行内代码」即可套用；工具栏可一键「隐藏/展开工具」并带分组分隔线；自动保存/手动保存会在顶部滑出带时间的保存徽标，状态栏显示「未保存 · N 字 / 已保存 HH:mm」。
- **自动识别源码**：顶栏「预览 | 源码」一键切换；源码视图为只读等宽高亮，原样显示自动生成的 Markdown（`#`、`**`、围栏、`$…$` 全部保留），可长按选择或点「复制源码」，随编辑实时刷新。
- **标题逻辑优化**：顶部标题栏独立显示，正文 H1 不再重复出现在页头；标题为空时优先取正文第一个 H1、否则取首行作为显示标题；首次通过工具栏/输入添加 H1 时自动回填标题栏（已有标题不会被覆盖）。
- **原子块点按编辑**：公式块、代码块点按弹出原编辑面板并回填内容，保存后原位替换；表格继续支持直接点单元格改字与「＋行/＋列/－行/－列/删表」。
- **离线预览（本地 WebView，不联网）**：markdown-it + KaTeX + highlight.js 全部在 APK 内，无任何网络请求；支持 GFM 表格、任务列表、删除线、引用、代码高亮（语言标签 + 复制按钮）、行内 `$…$` 与块级 `$$…$$` 数学公式。
- **添加表格更好用**：
  - 弹层顶部「快速插入」6×8 格子矩阵，点一下即可按所选 **行×列** 直接生成表格；
  - 下方保留自定义：列 1–8、行 2–30、每列对齐（左/中/右）、逐格填写；
  - **直接编辑表格**：预览中表格可点单元格改字、带「＋行 / ＋列 / －行 / －列 / 删表」按钮，所有改动实时回写 Markdown 源并自动保存。
- **导出**：单篇 `.md`（原文）；单篇 `.pdf`（离线微涟打印样式 → 直接生成 A4 PDF 文件，经系统文件选择器保存，不依赖系统打印面板）；全部 Markdown 打包 `.zip`；全部纯文本 `.txt`。
- **附件**：任意类型文件，多选添加，复制进应用私有目录，单文件上限 100MB；卡片列表（类型图标、大小、时间）、打开 / 重命名 / 分享 / 移除 / 插入附件引用；随备份携带，彻底删除时同步清理。
- **表情与贴纸**：80 个表情字符、10 类颜文字、12 枚原创微涟风贴纸（Canvas 自绘）+ 用户可导入自己的贴图。
- **回收站**：删除进入回收站，30 天内可恢复 / 彻底删除 / 清空；启动时自动清理过期项与孤儿附件。
- **整理**：文件夹（名称、颜色、图标）、置顶、搜索、三种排序（最近修改 / 创建时间 / 标题）、多选批量置顶 / 移动 / 删除。
- **完整备份**：`.pinknote` 为 ZIP（manifest + notes.json + images + stickers + attachments）；兼容导入旧版 PinkNote 1.4.0 的纯 JSON `.pinknote`。
- **局域网分享**：只读 HTTP 服务（默认端口 8765），网页与 App 共用同一套渲染资源，支持搜索、笔记详情、图片 / 贴纸 / 附件下载、完整备份下载。
- **外观设置**：6 套快捷预设、字体 70%–180%、界面 70%–150%、4 款品牌区渐变。
- **合规与隐私**：首次强制同意《用户协议与免责声明》、4 页新手引导；全局崩溃日志仅写本机；**完全离线、零收集**，无统计 / 广告 SDK，关闭系统云备份。

## 截图（MuMu 模拟器 · Android 12 · 飞行模式实测）

| 协议与免责声明 | 新手引导 |
|---|---|
| ![协议](docs/screenshots/01-agreement.png) | ![引导](docs/screenshots/02-tutorial-1.png) |

| v1.1.0：新建笔记（预览即可编辑） | v1.1.0：H1 自动回填标题栏 |
|---|---|
| ![新建笔记](docs/screenshots/27-v110-new-empty.png) | ![标题回填](docs/screenshots/29-v110-autotitle-h1.png) |

| v1.1.0：只读源码视图 | v1.1.0：表格直接编辑 |
|---|---|
| ![源码视图](docs/screenshots/30-v110-source-hello.png) | ![表格编辑](docs/screenshots/33-v110-table-cell-typed.png) |

| v1.1.0：点按代码块回填编辑 | v1.1.0：点按公式块回填编辑 |
|---|---|
| ![编辑代码块](docs/screenshots/34-v110-code-edit-sheet.png) | ![编辑公式](docs/screenshots/35-v110-formula-edit-sheet.png) |

> 以上截图均由本次模拟器实测过程直接截取，未做后期处理；更多截图见 `docs/screenshots/`。

## 下载与安装

从 GitHub Releases 下载最新 APK：`PinkNotePro-v1.1.0.apk`（见 [Releases](https://github.com/Womanyi/PinkNote-Pro/releases)）。

- 通用 APK，不区分 ABI，不包含 native so。
- Release 使用项目本地 RSA 4096 密钥签名（证书 DN：`CN=ManYi (LuLu), OU=PinkNotePro, O=ManYi`）。
- SHA-256 见 `dist/SHA256.txt` 与 Release 附件。

```powershell
adb install -r .\PinkNotePro-v1.1.0.apk
```

## 构建

环境：JDK 17、Gradle 8.7、Android SDK Platform 34、Build-Tools 34.0.0、AGP 8.5.2、Kotlin 1.9.24。

```properties
# local.properties（不要提交）
sdk.dir=C:/path/to/android-sdk
```

```powershell
gradle :app:assembleRelease
```

可选签名配置（不提交）：

```properties
# keystore.properties
storeFile=keystore/your-release.jks
storePassword=***
keyAlias=***
keyPassword=***
```

仓库不包含作者签名密钥、密码或 `keystore.properties`。

### 测试

```powershell
# JVM 逻辑测试（39 个用例：Markdown 动作 / 标题自动识别 / 表格读写 / 编解码 / 备份相关纯逻辑）
# 注意：当前环境 Gradle 单测 worker 受中文路径影响无法启动（GradleWorkerMain），
# 可先 gradle :app:compileDebugUnitTestKotlin 编译后直接用 JUnitCore 运行：
java -cp "app/build/tmp/kotlin-classes/debugUnitTest;app/build/tmp/kotlin-classes/debug;<junit>;<hamcrest>;<kotlin-stdlib>;<android.jar>" `
  org.junit.runner.JUnitCore com.manyi.pinknotepro.MarkdownActionsTest com.manyi.pinknotepro.DataLayerTest

# 预览渲染基础脚本自测（Node.js，17 项：标题/表格/任务列表/KaTeX/代码高亮/图片映射/安全过滤/块行号标注）
node tools/preview-selftest.js

# 所见即所得编辑脚本回归（无头 Edge/Chromium + CDP，53 项：直接输入/回车/行内格式/标题/引用/三种列表/
# 任务勾选/表格加减行列/插入与替换原子块/远程图片与公式保留/特殊字符转义）
# 启动带 --remote-debugging-port=9344 的 Edge 打开 tools/web-test/harness.html 后：
node tools/editor-web-test.js

# 模拟器 UI 自动化（需 MuMu 实例在线，见 tools/vm/ui.ps1 / cdp.js）
```

## 目录

```text
app/src/main/java/com/manyi/pinknotepro/
  PinkNoteApp.kt / MainActivity.kt / EditorActivity.kt / SettingsActivity.kt
  TrashActivity.kt / LanShareActivity.kt / AgreementActivity.kt / TutorialActivity.kt / DocumentActivity.kt
  data/       Models、Json、NoteCodec、Repository、PinkBackup、AttachmentStore、
              BuiltinStickers、StickerStore、Kaomoji、MarkdownActions
  preview/    PreviewHtml、PreviewAssets（离线资源拦截）、MarkdownPreviewView
  export/     MarkdownExporter、PdfExporter（PdfDocument 直接生成）
  net/        LanShareServer、LanShareManager
  ui/         Palette、UiScale、BaseActivities、UiKit、sheets/（TableEditSheet、FormulaEditSheet、
              CodeBlockEditSheet、InsertPanel）、widget/StickerView、design/（微涟 M3：WeilianUi、WeilianDialogs）
app/src/main/assets/web/      markdown-it 15.3.0、KaTeX 0.19.6、highlight.js 11.11.1、preview.js、editor.js（所见即所得编辑）、weilian.css、formula.html
app/src/main/assets/docs/     应用内协议、免责声明、更新日志、开源许可
docs/            用户协议、免责声明、版权与开源许可、设计规范（微涟 M3）、Markdown 与导出能力说明、测试报告、截图
tools/           preview-selftest.js、editor-web-test.js、web-test/harness.html、vm/（ADB/CDP 模拟器测试辅助）
dist/            PinkNotePro-v1.1.0.apk、SHA256.txt、sample_output/（实测导出的 .md 与 .pdf）
```

## 开源与致谢

- **微涟 M3 设计系统**：由 ManYi（LuLu）设计，沿用自同作者的 Android 作品（浅/深令牌、圆角卡片、轻动效、底部弹层）。
- 运行时依赖：markdown-it 15.3.0（MIT）、KaTeX 0.19.6（MIT）、highlight.js 11.11.1（BSD-3-Clause）、AndroidX / Material（Apache-2.0）、Kotlin / kotlinx.coroutines（Apache-2.0）。v1.1.0 起已移除 Markwon 编辑依赖。
- 交互借鉴：同作者 `chat.windows.yiman` 的代码块复制 / 公式能力清单；所见即所得预览编辑器 `assets/web/editor.js` 为本项目原创（GPL-3.0）。
- 许可：**GPL-3.0**，详见 [LICENSE](LICENSE) 与 [开源许可](docs/版权与开源许可.md)。

---

> 仓库：<https://github.com/Womanyi/PinkNote-Pro> · 实测记录见 docs/测试报告.md
