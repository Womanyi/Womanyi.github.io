# PinkNote Pro

**一套微涟 M3 设计的、离线优先、原生支持 Markdown 写作与编辑的私人小本子。**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)

- GitHub：[Womanyi/PinkNote-Pro](https://github.com/Womanyi/PinkNote-Pro)（公开仓库）
- 作者：**ManYi（LuLu）**
- 邮箱：**womanyi2023@outlook.com**
- 版本：**1.0.1** · 2026-12-31
- 包名：`com.manyi.pinknotepro`
- 最低：Android 7.1（API 25）· targetSdk 34

---

## 为什么是 PinkNote Pro

借鉴前作 PinkNote 1.4.0 的功能骨架（文件夹 + 富文本 + 表情贴纸 + 本地备份 + 局域网分享），按微涟 M3 设计系统整体重做，并把 **Markdown 编辑 / 预览 / 表格 / 公式 / 代码高亮 / 附件 / 导出 PDF 与 .md** 做成核心能力。所有渲染资源随 APK 打包，**不开网络也能完整使用**。

## 功能

- **微涟 M3 统一视觉**：粉紫渐变品牌头、20dp 圆角卡片、14dp 按钮/输入框、浅色与暮色两套 Material 3 配色（跟随系统 / 手动切换）。
- **Markdown 编辑与实时高亮**：Markwon（`editor` 模块）在源码编辑时实时着色；工具栏可一键「隐藏/展开工具」并带分组分隔线，按钮全部写明用途；自动保存/手动保存会在顶部滑出带时间的保存徽标，状态栏显示「未保存 · N 字 / 已保存 HH:mm」（H1 标题 / H2 副标题 / H3 小标题 / 加粗 / 斜体 / 删除线 / 行内代码 / 代码块 / 表格 / 公式 / 引用 / 列表 / 任务列表 / 分割线 / 链接 / 图片 / 附件 / 表情贴纸 / 撤销 / 重做）。
- **选择一段文字即可套格式**（不懂 Markdown 也能用）：
  - 编辑模式：选中文字后出现提示条，点「H1 标题 / 加粗 / 斜体…」即可套用；标题支持多行/整段选中；选区包裹会自动加/去标记；选中文字后点工具按钮不会丢失选区。
  - 查看（预览）模式：选中文字自动浮现格式条（H1 标题、H2 副标题、H3 小标题、正文、加粗、斜体、删除线），修改即时回写 Markdown 源。
- **离线预览（本地 WebView，不联网）**：markdown-it + KaTeX + highlight.js 全部在 APK 内，无任何网络请求；支持 GFM 表格、任务列表、删除线、引用、代码高亮（语言标签 + 复制按钮）、行内 `$…$` 与块级 `$$…$$` 数学公式。
- **添加表格更好用**：
  - 弹层顶部「快速插入」6×8 格子矩阵，点一下即可按所选 **行×列** 直接生成表格；
  - 下方保留自定义：列 1–8、行 2–30、每列对齐（左/中/右）、逐格填写；
  - 编辑模式光标位于已有表格内时，点「表格」自动回填该表，可修改后「更新表格」；
  - **查看模式直接编辑表格**：预览中表格可点单元格改字、带「＋行 / ＋列 / －行 / －列 / 删表」按钮，所有改动实时回写 Markdown 源并自动保存。
- **查看模式快捷栏**：预览底部可「＋ 添加表格」「＋ 公式」「＋ 代码块」，不必先切回编辑模式。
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

| 首页（空态） | 添加表格（快速格子 + 自定义） |
|---|---|
| ![首页](docs/screenshots/04-home-empty.png) | ![表格](docs/screenshots/09-add-table-sheet.png) |

| 离线预览（全能力渲染） | 查看模式选中文字 → 格式条 |
|---|---|
| ![离线预览](docs/screenshots/06-preview-full-offline.png) | ![选区格式](docs/screenshots/07-preview-selection-bar.png) |

| 查看模式加表格 | 最终 release 离线预览 |
|---|---|
| ![预览加表](docs/screenshots/10-preview-two-tables.png) | ![release](docs/screenshots/13-release-preview-offline.png) |

> 以上截图均由本次模拟器实测过程直接截取，未做后期处理；更多截图见 `docs/screenshots/`。

## 下载与安装

从 GitHub Releases 下载最新 APK：`PinkNotePro-v1.0.1.apk`（见 [Releases](https://github.com/Womanyi/PinkNote-Pro/releases)）。

- 通用 APK，不区分 ABI，不包含 native so。
- Release 使用项目本地 RSA 4096 密钥签名（证书 DN：`CN=ManYi (LuLu), OU=PinkNotePro, O=ManYi`）。
- SHA-256 见 `dist/SHA256.txt` 与 Release 附件。

```powershell
adb install -r .\PinkNotePro-v1.0.1.apk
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
# JVM 逻辑测试（36 个用例：Markdown 动作 / 表格读写 / 编解码 / 备份相关纯逻辑）
# 注意：当前环境 Gradle 单测 worker 受中文路径影响无法启动（GradleWorkerMain），
# 可先 gradle :app:compileDebugUnitTestKotlin 编译后直接用 JUnitCore 运行：
java -cp "app/build/tmp/kotlin-classes/debugUnitTest;app/build/tmp/kotlin-classes/debug;<junit>;<hamcrest>;<kotlin-stdlib>;<android.jar>" `
  org.junit.runner.JUnitCore com.manyi.pinknotepro.MarkdownActionsTest com.manyi.pinknotepro.DataLayerTest

# 预览渲染脚本自测（Node.js，17 项：标题/表格/任务列表/KaTeX/代码高亮/图片映射/安全过滤/行号标注）
node tools/preview-selftest.js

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
app/src/main/assets/web/      markdown-it 15.3.0、KaTeX 0.19.6、highlight.js 11.11.1、preview.js、weilian.css、formula.html
app/src/main/assets/docs/     应用内协议、免责声明、更新日志、开源许可
docs/            用户协议、免责声明、版权与开源许可、设计规范（微涟 M3）、Markdown 与导出能力说明、测试报告、截图
tools/           preview-selftest.js、vm/（ADB/CDP 模拟器测试辅助）
dist/            PinkNotePro-v1.0.1.apk、SHA256.txt、sample_output/（实测导出的 .md 与 .pdf）
```

## 开源与致谢

- **微涟 M3 设计系统**：由 ManYi（LuLu）设计，沿用自同作者的 Android 作品（浅/深令牌、圆角卡片、轻动效、底部弹层）。
- 运行时依赖：Markwon 4.6.2（Apache-2.0，内置 commonmark-java 0.13.0 BSD-2-Clause）、markdown-it 15.3.0（MIT）、KaTeX 0.19.6（MIT）、highlight.js 11.11.1（BSD-3-Clause）、AndroidX / Material（Apache-2.0）、Kotlin / kotlinx.coroutines（Apache-2.0）。
- 交互借鉴：[Markor](https://github.com/gsantner/markor)（Apache-2.0）的源码编辑 + 高亮 + 预览切换模式；同作者 `chat.windows.yiman` 的代码块复制 / 公式能力清单。
- 许可：**GPL-3.0**，详见 [LICENSE](LICENSE) 与 [开源许可](docs/版权与开源许可.md)。

---

> 仓库：<https://github.com/Womanyi/PinkNote-Pro> · 实测记录见 docs/测试报告.md
