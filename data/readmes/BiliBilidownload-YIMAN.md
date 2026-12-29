# 涟音 BiliDown · BiliBilidownload-YIMAN

> 把喜欢的画面与声音，轻轻收进记忆里♪

**涟音 BiliDown（Lianyin BiliDown）** 是由 **ManYi（LuLu）** 独立开发的哔哩哔哩视频下载工具，包含 Windows 桌面版与 Android 手机版。支持普通视频、多 P、番剧 / 电影、4K / HDR / Hi-Res / 1080P 回退解析、网页登录与 Cookie 导入、直链导出、官方播放器预览、批量导入、封面 / 弹幕下载、稍后再看 / 收藏夹、分段断点续传与 FFmpeg 无损封装。

- **作者**：ManYi（LuLu）
- **邮箱**：womanyi2023@outlook.com
- **开源许可**：[GNU General Public License v3.0（GPL-3.0）](LICENSE)
- **最新版本**：Windows **v1.3.0** · Android **v1.2.1**

## 下载

最新安装包发布在 GitHub Releases：

**https://github.com/Womanyi/BiliBilidownload-YIMAN/releases**

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows | `LianyinBiliDown-1.3.0-Setup-x64.exe` | 安装包（Inno Setup，自包含 .NET 8 运行时，约 50.6 MiB） |
| Windows | `LianyinBiliDown-1.3.0-win-x64.7z` | 绿色压缩包（解压即用，约 47.5 MiB） |
| Android | `LianyinBiliDown-1.2.1-android-universal.apk` | 通用签名 APK，含 `arm64-v8a` / `armeabi-v7a` / `x86_64`，约 43.4 MiB |

同一 Release 还附带 `SHA256SUMS.txt` 与文档压缩包，可校验下载完整性。

## 版本亮点

### Windows v1.3.0（2026-12-23）

- 首页（下载页）底部「已下载文件」改为默认折叠的折叠条，只显示标题、数量与展开箭头，点击可展开 / 收起；解析结果或本地缓存面板打开时自动让位。
- 侧边栏新增「已下载」页面（位于「任务队列」之后，共六个入口），集中展示下载目录中全部文件的数量、合计大小、目录、文件名、大小与修改时间，支持打开、删除（二次确认）、刷新与打开下载目录。
- 新任务完成后自动刷新折叠条数量与已下载页面。
- 系统要求：Windows 10（1809）～ Windows 11 26H2，x64。

### Android v1.2.1（2026-12-24）

- 新应用图标：使用昔涟粉色圆角图标（下载箭头 + 播放徽标），生成各密度启动图标与 Android 8.0+ 自适应图标。
- 「已下载」页针对 Android 10 / MIUI 12 等旧机型与定制系统做闪退加固：不再自动申请存储权限，改为按需点击「授权读取历史文件」；文件查询、列表渲染与页面刷新全部加异常保护。
- 新增全局崩溃日志（「关于 → 最近一次崩溃日志（排查用）」）。
- 系统要求：Android 7.1（API 25）及以上，支持 64 / 32 位 ABI。

更完整的记录见 [Windows 更新日志](Windows/docs/更新日志.md)、[Android 更新日志](Android/docs/更新日志.md) 与根目录 [CHANGELOG.md](CHANGELOG.md)。

## 界面预览

| 下载页 | 任务队列 | 番剧 / 电影 |
| --- | --- | --- |
| ![下载页](Windows/docs/screenshots/main-download.png) | ![任务队列](Windows/docs/screenshots/queue.png) | ![番剧](Windows/docs/screenshots/bangumi.png) |

| 网页登录 | 稍后再看 / 收藏夹 | 直链导出 |
| --- | --- | --- |
| ![网页登录](Windows/docs/screenshots/login.png) | ![收藏夹](Windows/docs/screenshots/library.png) | ![直链导出](Windows/docs/screenshots/direct-links.png) |

## 仓库结构

```text
BiliBilidownload-YIMAN/
├─ Windows/                  Windows 桌面版源码（C# / .NET 8 WinForms）
│  ├─ src/                   应用源码
│  ├─ installer/             Inno Setup 安装脚本与协议摘要
│  ├─ scripts/               构建脚本
│  ├─ lib/                   WebView2 托管 DLL
│  ├─ resources/             图标等资源
│  ├─ docs/                  使用说明、更新日志、用户协议、第三方许可、截图
│  └─ README.md
├─ Android/                  Android 手机版源码（Kotlin + 微涟 M3 设计系统）
│  ├─ app/src/               应用源码、资源、assets 文档
│  ├─ app/build.gradle       构建配置（签名从本地配置读取）
│  ├─ docs/                  使用说明、更新日志、用户协议、第三方许可
│  └─ gradle.properties
├─ CHANGELOG.md              双端版本索引
├─ LICENSE                   GPL-3.0 完整条款
└─ README.md                 本文件
```

## 从源码构建

### Windows

环境：.NET 8 SDK、Inno Setup 6、7-Zip；FFmpeg 可执行文件通过共享运行库目录或环境变量 `LIANYIN_FFMPEG` 指定。

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\build.ps1
```

产物输出到 `dist/`，包含自包含安装包、绿色 7z 与 `SHA256SUMS.txt`。详见 [Windows 使用说明](Windows/docs/README.md)。

### Android

环境：JDK 17、Android SDK（platform 34 / build-tools 34.0.0）、Gradle 8.7。工程使用阿里云 Maven 镜像。仓库**不包含**任何签名密钥：发布签名从本机的 `Android/keystore.properties` 或环境变量 `LIANYIN_KEYSTORE_FILE` / `LIANYIN_KEYSTORE_STORE_PASSWORD` / `LIANYIN_KEYSTORE_KEY_ALIAS` / `LIANYIN_KEYSTORE_KEY_PASSWORD` 读取；若未配置，则自动使用 Android 调试签名（可本地构建调试，但不要用于正式分发）。发布签名由作者在本机安全保存。

```powershell
gradle -p Android :app:assembleRelease --no-daemon
```

产物为 `Android/app/build/outputs/apk/release/app-release.apk`。该工程未提交 Gradle Wrapper，请使用 Gradle 8.7 或兼容的较新版本。详见 [Android 使用说明](Android/docs/README.md)。

## 文档

- [Windows 使用说明](Windows/docs/README.md) · [用户协议与免责声明](Windows/docs/用户协议与免责声明.md) · [第三方开源许可](Windows/docs/第三方开源许可.md) · [更新日志](Windows/docs/更新日志.md)
- [Android 使用说明](Android/docs/README.md) · [用户协议与免责声明](Android/docs/用户协议与免责声明.md) · [第三方开源许可](Android/docs/第三方开源许可.md) · [更新日志](Android/docs/更新日志.md)

## 免责声明

本软件为独立第三方工具，与哔哩哔哩（Bilibili）官方无隶属关系；Bilibili 名称与商标归其权利人所有。下载内容的版权归原作者与出品方所有，请仅用于个人学习、欣赏或合法备份，勿用于商业传播。完整条款见各端《用户协议与免责声明》。

## 开源许可

本项目以 **GNU General Public License v3.0（GPL-3.0）** 开源，完整条款见 [LICENSE](LICENSE)。你可以在 GPL-3.0 条款下自由使用、研究、修改与再分发；再分发衍生作品时须继续以 GPL-3.0 发布、保留版权与许可声明并提供对应源码。第三方组件（.NET、AndroidX、FFmpeg 等）仍遵循各自许可，详见各端《第三方开源许可》。

---

**© 2026 ManYi（LuLu） · 涟音 BiliDown · womanyi2023@outlook.com**
