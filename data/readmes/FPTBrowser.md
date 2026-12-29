# 涟舟 FTP

**把远方的文件，轻轻带到手边。**

一个为 Android 打造的多账号 FTP / FTPS 文件管理器。支持多地址、应用内预览、删除、批量下载、上传与传输队列，界面遵循微涟 M3 设计系统。

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)

- GitHub：[Womanyi/FPTBrowser](https://github.com/Womanyi/FPTBrowser)
- Releases：[下载最新安装包](https://github.com/Womanyi/FPTBrowser/releases/latest)
- 作者：**ManYi（LuLu）**
- 邮箱：**womanyi2023@outlook.com**
- 版本：**1.0.3** · 2026-12-27
- 包名：`com.manyi.lianzhouftp`

---

## 功能

- **多账号**：账号卡片、首页搜索、浏览页内快速切换。
- **多地址**：一个账号可保存多个 FTP / FTPES / FTPS 地址，支持主地址、备注、根路径、编码、被动模式和 TLS 校验。
- **默认服务器**：首次使用会预置 `192.168.6.3:21` 匿名账号（GBK），可直接浏览，也可编辑或删除。
- **浏览**：目录列表、面包屑、下拉刷新、排序、隐藏文件、文件详情。
- **预览**：图片缩放、文本阅读、PDF 分页、音频播放、视频播放；其它类型调用系统应用打开。
- **删除**：单删、多选批量删、文件夹递归删除、二次确认、失败汇总。
- **批量下载**：多选文件/文件夹、递归目录、后台前台服务、通知进度、断点续传、同名自动编号。
- **传输中心**：暂停、继续、取消、重试、打开、清空已完成。
- **文件管理**：上传、新建文件夹、重命名。
- **自绘图标**：文件夹、Word、PPT、Excel、PDF、图片、文本、音频、视频、压缩包、通用文件均有微涟风格的自绘图标，不使用 emoji 或第三方图片。
- **安全**：账号密码使用 Android Keystore AES-256-GCM 加密；默认严格校验 FTPS 证书；关闭系统备份。
- **微涟 M3**：浅色/深色主题、渐变品牌区、柔和卡片与轻动效。

---

## 截图

| 首页 | 文件图标 |
|---|---|
| ![首页](docs/screenshots/02-home.png) | ![文件图标](docs/screenshots/09-file-icons.png) |

| 账号与地址 | 图片预览 |
|---|---|
| ![账号](docs/screenshots/05-account-edit.png) | ![预览](docs/screenshots/04-preview-image.png) |

| 传输中心 | 设置 |
|---|---|
| ![传输](docs/screenshots/06-transfers.png) | ![设置](docs/screenshots/07-settings.png) |

深色模式：![深色](docs/screenshots/08-home-dark.png)

---

## 下载与安装

从 [GitHub Releases](https://github.com/Womanyi/FPTBrowser/releases/latest) 下载最新 APK（本版本为 `v1.0.3` / `LianzhouFTP-v1.0.3.apk`）。

- 最低 Android 7.1（API 25），targetSdk 34，兼容到 Android 16。
- 通用 APK，不区分 ABI；不包含 native so。
- Release 资产使用作者本地 RSA 4096 密钥签名。
- SHA-256 与 APK 一同发布在 Release 中。

```powershell
adb install -r .\LianzhouFTP-v1.0.3.apk
```

---

## 构建

环境要求：JDK 17、Gradle 8.7、Android SDK Platform 34、Build-Tools 34.0.0、AGP 8.5.2、Kotlin 1.9.24。

1. 配置 Android SDK：

```properties
# local.properties（不要提交）
sdk.dir=C:/path/to/android-sdk
```

2. 构建 Debug：

```powershell
gradle :app:assembleDebug
```

3. 可选：配置自己的 Release 签名。没有 `keystore.properties` 时，Release 输出未签名 APK。

```properties
# keystore.properties（不要提交）
storeFile=keystore/your-release.jks
storePassword=your-store-password
keyAlias=your-key-alias
keyPassword=your-key-password
```

```powershell
gradle :app:assembleRelease
```

仓库不包含作者的签名密钥、密码或 `keystore.properties`。

---

## 目录

```text
app/src/main/java/com/manyi/lianzhouftp/
  data/          账号、设置、传输队列、加密、缓存
  net/           Commons Net FTP/FTPS 封装、路径、错误映射
  service/       前台下载服务、发布到系统下载目录
  ui/            页面、适配器、地址弹窗
  ui/design/     微涟 M3 令牌、控件、弹窗、主题
  ui/widget/     自绘文件图标、图片缩放、音频、PDF
  util/          格式化
app/src/main/assets/docs/   用户协议、免责声明、更新日志、许可
docs/                        协议副本、测试报告、截图
keystore/                    本地签名密钥（.gitignore，不入库）
output/                      本地构建产物（.gitignore，不入库）
```

---

## 使用提示

1. 首次启动需要阅读并同意用户协议与免责声明。
2. 首页添加账号，再添加至少一个服务器地址；同一账号共用用户名密码。
3. 点击账号卡片或“浏览”进入文件列表；长按多选，顶部出现下载/删除操作。
4. 下载默认保存到系统“下载/涟舟FTP/<账号>/<远端路径>”。
5. FTP 为明文协议；建议优先使用 FTPS。自签名证书需在地址设置里显式允许。
6. 删除文件夹会递归删除，操作不可恢复。

---

## 已知限制

- 暂不支持 SFTP / SCP / WebDAV / SMB。
- 批量下载限定当前账号当前地址，不支持跨账号混合队列。
- 上传不做断点续传，失败后重新上传。
- 主动模式在部分移动网络下不可用，建议保持被动模式。
- Android 7.1–9 保存到系统下载目录需要 `WRITE_EXTERNAL_STORAGE` 权限。
- 功能回归在 Android 12 模拟器完成；Android 7.1 做了 API 25 静态兼容检查，未在 7.1 真机运行。
- FTPS 自签名/严格校验通过本地 FTPS 服务与 JVM 探针验证；真实服务器证书链仍需按你的环境确认。
- v1.0.3 仅切换开源许可与发布配置，未追加设备功能回归。

---

## 安全与隐私

- 账号密码使用 Android Keystore 生成的 AES-256-GCM 密钥加密；应用不保存明文密码。
- `allowBackup=false`，避免系统备份带走账号配置。
- 无广告、无统计 SDK、无账号上传；应用只连接用户配置的 FTP 地址。
- 应用内提供完整用户协议、免责声明与开源许可。
- 公开仓库不包含签名密钥、密码、`keystore.properties` 或 `local.properties`。

---

## 许可证

本项目源代码依据 **GNU General Public License v3.0（GPL-3.0）** 发布，详见 [LICENSE](LICENSE)。

Copyright © 2026 ManYi（LuLu）

第三方组件与许可见 [版权与开源许可](docs/版权与开源许可.md) 或应用内“开源许可”。

作者：ManYi（LuLu） · womanyi2023@outlook.com
