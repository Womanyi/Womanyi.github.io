# CyreneChatAndroid · Chatsuper（昔涟）

> Android AI 对话客户端 · 微涟 M3 设计系统
> 作者：**ManYi（LuLu）** · 邮箱：womanyi2023@outlook.com
> 当前版本：**14.8**（versionCode 124） · 包名：`com.deepseek.cyrene` · 最低 Android 7.1（API 26）

📦 **下载安装包**：[Releases · v14.8](https://github.com/Womanyi/CyreneChatAndroid/releases/latest)（`DeepSeekxCyrene-14.8.apk`，约 41.6 MB）

---

## 简介

Chatsuper（又名「昔涟」/ Cyrene）是一个功能完整的 Android 端 AI 聊天客户端，围绕「多供应商 + 多协议 + 本地工具能力」设计：

- **直连 API 全家桶**：DeepSeek（deepseek-flash / deepseek-v4-pro 及兼容别名，支持 `low/high` 思考强度、`deepseek_web_search`、Anthropic 兼容端点与 DeepSeek TTS）、OpenAI、Kimi、智谱 GLM、通义千问、豆包·方舟、百度文心、MiniMax、硅基流动、OpenRouter、腾讯混元、阶跃星辰、百川、讯飞星火、小米 MiMo、Ollama 本地等 17+ 家；自定义 OpenAI 兼容接口。
- **第三方渠道登录即用**：TRAE（raw chat 端点 + 设备指纹）、MiniMax Code（国内版 / 国际版，adaptive 思考协议）、Loomy、LobsterAI、Cline、Raccoon、Qoder / Qoder 中国版、Gemini Code Assist、ZCode、CodeBuddy、OfficeAce 等；设备码 / 扫码 / 回环浏览器登录、自动续期、积分与每日签到。
- **智能体工具**：文件读写与编辑、glob / grep、脚本执行、后台任务、联网搜索、交付文件；单轮最多 24 次工具调用，到达上限自动整理结论。
- **富文本渲染**：Markdown、代码块、数学公式（LaTeX 渲染，修复对比度 / 基线 / 裁切）、增量流式渲染、思考过程实时展示。
- **语音**：系统 TTS 与 API TTS（小米 MiMo / DeepSeek `/v1/tools/tts` / OpenAI 风格兼容），长文本分段合成、边播边合成、播放「正在转换…」提示。
- **多轮工具与稳定性**：上下文预算裁剪、断流看门狗、工具轮次看门狗、渠道错误分类与自动换号 / 冷却。
- **微涟 M3 设计系统**：主题化卡片 / 抽屉 / 按钮 / 滑条、亮暗双主题、壁纸与蒙层、流式动画。

---

## 项目结构

```
CyreneChatAndroid/
├── app/
│   ├── build.gradle            # 应用模块（版本、签名从 keystore.properties 读取）
│   ├── libs/                   # 随仓库携带的文档解析依赖（POI 4.1.2 / PDFBox Android / xz 等）
│   └── src/main/
│       ├── AndroidManifest.xml
│       ├── java/chat/api/manyi/com/
│       │   ├── core/api/       # ApiClient、ApiTtsClient 等直连协议
│       │   ├── core/auth/      # 渠道登录 / 推理适配 / 续期 / 额度 / 签到
│       │   ├── core/agent/     # 工具协议与执行器
│       │   ├── core/md/        # Markdown、LaTeX 渲染
│       │   ├── core/voice/     # 系统 TTS 与分段
│       │   ├── core/model/     # 预设、提示词、计费
│       │   └── ui/             # 聊天页、设置页、设计系统组件
│       ├── res/                # 布局、资源、图标、字体
│       └── assets/             # 壁纸、Qoder WASM 桥
├── docs/                       # 各版本更新说明与框架文档
├── ANDROID_FEATURES.md         # 功能清单
├── ANDROID_SPEC.md             # 技术规格
├── gradle.properties
└── settings.gradle
```

---

## 构建

**环境**：JDK 17、Android SDK（compileSdk 34 / build-tools 34.0.0）、Gradle 8.7。

1. 在仓库根目录创建 `local.properties`，指向本机 Android SDK：

   ```properties
   sdk.dir=/path/to/android-sdk
   ```

2. 构建：

   ```bash
   gradle assembleRelease
   ```

   产物在 `app/build/outputs/apk/release/app-release.apk`。

**签名（可选）**：仓库不包含签名证书与口令。需要签名时在本机创建 `keystore.properties`（已被忽略，不会提交）：

```properties
storeFile=app/cyrene.jks
storePassword=你的口令
keyAlias=cyrene
keyPassword=你的口令
```

没有该文件时只会得到未签名的 release 包。官方安装包由作者在本机用 `CN=ManYi (LuLu)` 证书签名。

---

## 更新日志

各版本更新说明见 [`docs/`](docs/) 目录，最近的几个版本：

| 版本 | 日期 | 要点 |
|---|---|---|
| **14.8** | 2026-12-31 | 对齐 OFM 3.2.13：TRAE 客户端身份升级（TTNet / 3.4.38 / 20261124 / Windows）、新增请求头与链路追踪、raw chat 通道白名单、模型目录更新（新增 Kuka-T，36 个模型） |
| **14.7.2** | 2026-12-24 | TRAE 切换到 OFM 3.2.6 的 raw chat 端点（修复 403 4011），41 个模型 raw 路由表与逐模型输出上限 |
| 14.7.1 | 2026-12-24 | TRAE 错误按业务码分类，4011 正确归类；修复 `ChannelClient.streamChat` 吞异常导致换号 / 冷却失效 |
| 14.7 | 2026-12-23 | 对齐 OFM 3.2.6：新增 MiniMax Code 国际版，MiniMax adaptive 思考协议，TRAE 请求头与模型列表更新 |
| 14.6 | 2026-12-19 | 公式渲染修复、TRAE 对齐 OFM 3.1.5、提示词强制中文、TTS 分段、拍照预览修复、DeepSeek 全家桶 |

---

## 用户协议与免责声明

使用本软件即表示你已阅读并同意以下条款：

1. **按现状提供**：本软件按「现状」提供，不附带任何明示或暗示的担保，包括但不限于适销性、特定用途适用性与不侵权担保。
2. **合法使用**：使用者应遵守所在国家或地区的法律法规及所接入服务商的用户协议，不得利用本软件从事违法活动或侵害他人权益。
3. **账号与密钥**：API Key、第三方渠道账号凭据均由使用者自行提供并自行保管；本软件不会将你的密钥上传到作者的服务器。
4. **第三方服务**：接入第三方模型与渠道时，服务内容、额度计费、账号状态由对应厂商决定；因上游服务调整、限流或账号限制导致的损失，作者不承担责任。
5. **数据与备份**：对话、设置与凭据保存在设备本地，请自行做好备份；清理应用数据或卸载将导致本地数据丢失。
6. **责任限制**：在适用法律允许的最大范围内，作者不对因使用或无法使用本软件导致的任何直接或间接损失负责。
7. **权利与许可**：本软件及文档的著作权归 **ManYi（LuLu）** 所有，依据 GNU GPL v3.0 授权（见下方「开源许可证」）；请勿冒充官方发布。

---

## 开源许可证

本项目采用 **GNU General Public License v3.0（GPL-3.0）** 许可证，完整条款见 [`LICENSE`](LICENSE)。

你可以在遵守 GPL-3.0 的前提下自由使用、研究、修改与分发本软件；分发修改版或衍生作品时须同样以 GPL-3.0 开源，并保留版权与许可声明。本软件不提供任何担保，详见许可证与上方免责声明。

---

## 第三方组件与版权声明

- **AndroidX / Material Components / Kotlin 协程 / Emoji2**：Apache License 2.0。
- **Apache POI 4.1.2、Apache Commons Compress / Collections4 / IO、XMLBeans、xz**：Apache License 2.0。
- **PDFBox Android 2.0.27.0**：Apache License 2.0。
- **OPPO Sans 4.0 字体**：版权归 OPPO 所有，随应用分发仅用于界面显示。
- **壁纸 / 插画素材**：版权归原权利人所有，仅供个人界面使用。
- **渠道协议参考**：登录与推理协议的整理参考了开源项目 `dsh-our-free-model`（MIT，作者 Ebony-Vinyl）及其 `channel-pack`（MIT，作者 Jet）的公开实现，在此致谢。本仓库不包含其代码副本。
- 其他出现的第三方平台名称与商标归对应厂商所有，仅用于指称，不表示任何关联或背书。
