# Dsh-Retry 自动重试

> 给 DeepSeek Harness（DSH）会话加一层有耐心、可预期的自动重试。
>
> 作者：**ManYi（LuLu）** · <womanyi2023@outlook.com> · GitHub：<https://github.com/Womanyi>
>
> 许可证：MIT · 第三方非官方插件，与 DeepSeek / DSH 官方无隶属关系。

## 它做什么

Dsh-Retry 是一个 **Host 插件 bundle**（包名 `@manyi-lulu/dsh-retry`，Loader 行 id `dsh-retry`）。当会话失败时，它按你配置的延迟表自动重试：

| 失败层 | 触发点 | 行为 |
| --- | --- | --- |
| 模型请求失败 | `agent/request-finish` | **所有失败码**（不限 429 / 5xx / 超时 / 传输 / 认证 / 额度 / 协议 / 上下文等），只要不是用户取消，就在同一回合、同一份会话历史里延迟重发请求。写入 DSH 原生 `llm/retry` 与 `llm/retry-started` 记录。 |
| 工具异常 | `tools/execute` 包装工具体 | 工具 `execute` 抛出异常时，按同一延迟表重试该次工具调用。参数校验失败（`INVALID_ARGS`）不重试；可用 `disabledTools` 排除有副作用的工具。 |
| 其他回合失败 | `agent/error` | 没有经过模型请求层处理、也没有在请求层用完预算的意外步骤/回合失败，延迟后以来源 `dsh-retry` 的继续消息唤醒会话，让 Agent 核对现场后从断点继续。 |

**默认 5 次重试，分别在 5、10、15、20、25 秒后执行**：第一次失败后等 5 秒重试，第二次失败后等 10 秒……第五次失败后等 25 秒重试；第六次仍失败就停止并交还错误，不再追加。每次模型请求重试都是一次新的模型调用，可能产生额外 token 费用。所有开关与延迟都可以在 **设置 → Dsh-Retry 自动重试** 中可视化调整。

### 先看这三件事

1. **所有失败码都会尝试重试满**：包括密钥无效、余额不足、请求非法等永久性错误；这会增加等待时间和模型调用费用，请按需调短 `delaysMs` 或关闭某一层。
2. **工具重试默认开启，`disabledTools` 默认为空**：对写文件、打补丁、删除、安装、发送、支付等有副作用的工具，务必先写入 `disabledTools`（名称按工具定义的 `name` 精确匹配，写错不会提示也不会生效）。
3. **完全停用**用 `enabled: false`，或用 `delaysMs: []` 关闭重试。注意在 `retryModelRequests: true` 且 `delaysMs: []` 时，本插件仍会接管模型请求并直接交还失败，**不会回退到内置 `dsh-llm-retry`**；想把模型请求交还给内置重试器，请设 `retryModelRequests: false`。

## 安装

需要 DSH `^0.4.0-rc.1`（清单里的 `engines.dsh`）和 Node `>=22.19.0`。

1. 从 [Releases](https://github.com/Womanyi/Dsh-Retry/releases) 下载 `Dsh-Retry-1.1.1.7z` 并解压（绿色包已包含生产依赖，可直接用）；或下载 `dsh-retry-1.1.1.tgz`；也可以 `git clone https://github.com/Womanyi/Dsh-Retry.git`。
2. 打开 DSH → **插件** → **添加插件**，选择解压后的 `Dsh-Retry` 目录（或 `.tgz` 包）。
3. 在插件列表里确认 **Dsh-Retry 自动重试** 已出现并启用。装好后默认立即生效，不需要手动改任何配置；设置页入口会自动出现在 **设置** 侧栏（顺序在「系统提示词」之后）。

> 升级、卸载：在插件页停用或移除即可；插件卸载时会中止正在等待的重试、清除计时器并恢复被包装的工具定义。
>
> 如果用 `git clone` 得到的源码目录直接安装，请先在 `Dsh-Retry` 目录运行 `pnpm install --prod`（或 `npm install --omit=dev`）并确认目录中的 `node_modules` 已包含 `@deepseek-ai/schemastery`；否则插件会因缺少配置 schema 依赖而无法加载。绿色压缩包和 `.tgz` 发布包不需要这一步。

## 设置页

安装并启用后，打开 DSH 左下角 **账号菜单 → 设置**（或按 `Ctrl + ,`），左侧设置导航会出现 **Dsh-Retry 自动重试**，点击即可打开。页面包含：

- **启用自动重试** 总开关；关闭后不执行任何自动重试，但设置页仍然可用，方便重新启用。
- **重试范围**：模型请求失败、工具执行异常、意外回合失败三个独立开关。
- **延迟计划（毫秒）**：用逗号或空格分隔每次重试前的等待毫秒数；页面实时解析并显示「第 N 次 · 秒数」标签与等待总计。数组长度就是最大重试次数，全部留空表示不重试；提供「恢复默认延迟」按钮。
- **不重试的工具**：逗号或空格分隔的工具名，按 `definition.name` 精确匹配；留空表示所有可包装工具都会重试，页面会实时显示将排除的工具列表。
- **保存并应用 / 还原修改 / 填入默认值 / 重新读取** 按钮，以及校验错误、未保存状态、保存成功提示。
- 可展开的 **关于 · 作者 · 用户协议与免责声明** 区域（作者、版本、协议摘要、仓库链接）。

保存时，设置页向 Host 的 `/dsh-retry/state` 发送带修订号（`baseRevision`）的 JSON；Host 严格校验后用 DSH 的 `configEditor` 写回当前 profile 的 `cordis.patch.yml` 中 `dsh-retry` 行，并重新加载插件，新计划从后续失败开始生效。其他窗口或手动编辑已改动配置时，页面会提示冲突并刷新最新值，避免覆盖。设置页文案当前为中文（插件元数据提供中英文描述）。如果运行环境缺少 DSH 的 `webServer` 或 `configEditor`，Host 不会注册路由或无法保存，页面会显示对应错误；本设置页只在 DSH Web / Desktop 中提供。

## 配置

推荐在 **设置 → Dsh-Retry 自动重试** 中修改；也可以在插件管理器的插件配置表单中修改（本插件导出了完整 Config schema），或在当前 profile 的 `cordis.patch.yml` 里覆盖 `dsh-retry` 行的 `config`。Windows 默认 profile 文件通常位于 `%USERPROFILE%\.dsh\profiles\desktop\cordis.patch.yml`（以你的实际 `DSH_PROFILE_DIR` 为准）。

完整配置示例：

```yaml
- id: dsh-retry
  name: "@manyi-lulu/dsh-retry"
  config:
    enabled: true
    delaysMs: [5000, 10000, 15000, 20000, 25000]
    retryModelRequests: true
    retryTools: true
    retryTurnErrors: true
    disabledTools: []
```

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 总开关。设为 `false` 后不注册自动重试监听器，但保留设置页路由以便重新启用。修改配置会重新加载本插件。 |
| `delaysMs` | `[5000, 10000, 15000, 20000, 25000]` | 每次重试前的等待毫秒数；**数组长度就是最大重试次数**。支持 `0` 到 `3600000`（1 小时）的整数，最多 64 项。`[]` 表示不重试。按顺序执行，不做指数放大或随机抖动。 |
| `retryModelRequests` | `true` | 是否接管模型请求失败重试。关闭后由 DSH 内置的 `dsh-llm-retry`（若已启用）和本插件的回合兜底处理。 |
| `retryTools` | `true` | 是否对工具体抛出的异常自动重试。默认开启，可能重复有副作用的工具操作。 |
| `retryTurnErrors` | `true` | 是否对未在请求层处理的意外回合失败做延迟续跑。 |
| `disabledTools` | `[]` | 不自动重试的工具名列表，例如真实工具名 `["apply_patch", "write", "edit"]`。名称按 `definition.name` 精确匹配，写错不会报错也不会生效，请先用工具列表核对。 |

自定义示例：只重试 3 次，分别等 2、6、18 秒，并排除文件修改工具：

```yaml
- id: dsh-retry
  name: "@manyi-lulu/dsh-retry"
  config:
    delaysMs: [2000, 6000, 18000]
    disabledTools: ["apply_patch", "write", "edit"]
```

非法配置（如负数、非整数、超过上限、未知字段、错误类型）会让插件在加载时直接报出清楚的原因（英文信息，形如 `dsh-retry: invalid config: ...`），不会悄悄回退默认值。

## 行为细节与边界

### 模型请求

- 本插件以 `prepend: true` 挂在 `agent/request-finish` 瀑布最外层，`retryModelRequests: true` 时**普通失败不再落入内置 `dsh-llm-retry`**，因此总重试次数由你的 `delaysMs` 唯一决定；预算耗尽后直接交还失败，不会连锁触发内置重试器再追加次数。
- 内置的“先修复再重发”恢复仍然优先：`CONTEXT_WINDOW_EXCEEDED`（上下文压缩）与 `IMAGE_OFFLOAD_REQUIRED`（图片卸载）会先交给下游内置插件处理；它们接管时**不消耗本插件的重试次数**，未接管时才进入本插件的延迟表。只有被降低输出上限截断（`max-tokens`，带 `maxTokens`）的情况按正常截断流程放行，不视为失败。
- 用户取消（回合信号已中止）不会触发重试；提供方返回的非用户取消 `aborted` 仍属于失败，会用同一延迟表重试。
- 永久性错误（如密钥无效、余额不足、请求非法）也会按“所有失败码”的要求重试满预算，这可能耗时并产生额外费用；请按需调小 `delaysMs` 或关闭 `retryModelRequests`。
- 重试是**同一回合内、同一份持久历史**上的重新请求，不会插入模型可见的“重试提示”消息；重试记录是非模型可见的会话事件，可在会话日志中查看 `retry n/maxRetries` 与延迟，Host 日志中也有 `[dsh-retry]` 前缀的记录。在 DSH 0.4.0-rc.1 Desktop 的实际界面中，对话页会把这类事件显示为「已重试模型请求（1/5）· 5s」；本插件的设置页已在同一版本中做过实际界面验证，插件管理页的图标与详情展示未做视觉验证。
- 仅覆盖经过 AgentLoop 的会话模型请求（包括子 Agent）；会话标题、压缩摘要等直接调用 `llm.stream()` 的辅助调用不由此入口接管（压缩类恢复有自己的机制）。
- 模型请求重试计数保存在当前 Host 进程内存中（按 turn/step 维护）；Host 重启或插件重载后会从 0 重新计数。

### 工具异常

- 插件在每次工具分发前把工具定义的 `execute` 包一层，重试的是**同一个工具体、同一份参数、同一个执行对象**，审批/前置策略不会重复弹出；执行记录仍只产生一条最终工具结果。
- 跳过的情况：用户取消、回合信号/工具超时预算已中止、`INVALID_ARGS` 参数校验失败、定义被冻结无法包装。策略拒绝、审批拒绝、未知工具等问题在工具体执行前就处理掉了，不会进入重试。
- DSH 工具超时策略（`dsh-tool-call-timeout-policy`）用的是单次分发共用的硬截止信号；当它把工具调用的信号中止后，重试等待会立刻停止并返回超时结果。也就是说，**已经被硬超时中止的工具调用不会重新计时重试**。
- **副作用警告**：工具重试是自动重发同一个调用，无法判断第一次失败前是否已经部分生效。对写文件、打补丁、安装、删除、发送消息、支付、外部有副作用命令等工具，请把它们加入 `disabledTools`；本插件不对此造成的重复操作负责。`disabledTools` 默认为空，即默认对所有可包装的工具生效。
- 工具重试过程只写入 Host 日志（前缀 `[dsh-retry]`），不写新的会话事件类型。

### 回合兜底

- 只处理 `agent/error`；来自请求层且已用完预算的错误会被标记并跳过，不会二次续跑。
- 兜底消息由 `agent.followup()` 送入，角色为 `user`、来源为 `{ "kind": "dsh-retry" }`、内容是固定的续跑指令（要求核对当前状态、避免重复已完成步骤）。它会出现在会话记录里，模型可见，因此每次兜底会增加输入 token。
- 每个 Agent 的连续失败共享同一份 `delaysMs` 预算；一个回合正常结束（`completed` / `max-tokens` / `blocked` / 用户取消）或用户发来真实的新消息（`source.kind === "user"`）后预算重置；本插件自己的续跑消息与运行上下文消息不会重置预算。
- 用户发来新消息会取消尚未触发的兜底计时器；卸载插件或 Agent 被释放也会清理计时器。
- 兜底失败计数同样只保存在当前 Host 进程内；Host 重启或插件重载后会从 0 开始重新计数。
- 兜底续跑只负责发送继续指令；如果失败发生在当前用户输入首次写入会话日志之前，模型中可见的历史可能不包含这条尚未提交的输入。续跑消息仍会要求模型核对现场并继续，但无法恢复未写入日志的具体提示内容。

### 与内置重试的关系

DSH 0.4.0-rc.1 自带 `dsh-llm-retry`。本插件默认开启 `retryModelRequests` 时接管模型请求失败的重试，内置重试器仍保留在插件链中但不为其已接管的失败追加次数；关闭 `retryModelRequests` 后，由内置重试器负责模型请求层，本插件只在出现最终回合失败时做兜底续跑（如果 `retryTurnErrors` 也开启）。

## 日志与隐私

- 插件不联网、不收集遥测、不发送会话内容到第三方；只通过 DSH 自己的 Host 日志输出 `[dsh-retry]` 前缀的连接/重试/放弃信息，以及在本会话内写 DSH 原生 `llm/retry` / `llm/retry-started` 事件与兜底续跑消息。
- 设置页保存的配置写入本机当前 profile 的 `cordis.patch.yml` 中 `dsh-retry` 行，不发送到作者或第三方；设置页的读写路由仅由 DSH 本机 `webServer` 承载，并需要正常的 DSH 会话访问权限。
- `llm/retry` 事件会记录失败码、错误消息、提供方名称等 DSH `LlmFailure` 已有字段，和内置重试器记录的内容同类，会随会话日志保存；请像保护普通会话日志一样保护它。
- 作者不会主动读取你的任何本地数据。

## 开发与测试

```powershell
# 使用可用的 Node.js（>=22.19.0）
node --test test/config.test.mjs test/engine.test.mjs test/settings.test.mjs
```

项目没有构建步骤：Host 半由 `index.js` 与 `lib/*.js` 直接加载，Client 半由 `client.js` 直接加载（无 JSX / 无打包）。唯一的运行时依赖是 `@deepseek-ai/schemastery@3.20.1`（用于插件配置表单 schema），已声明在 `package.json` 与 `pnpm-lock.yaml` 中。Client 半只从 DSH 浏览器模块表取 `react`，不导入任何 DSH Client 私有包。

- 单元测试（共 16 项）覆盖：默认/自定义/非法配置，模型请求延迟顺序与预算耗尽，取消与卸载中止等待，内置恢复码委派，工具异常重试与排除，工具取消，回合兜底延迟/共享预算/成功重置/用户新消息取消计时，以及设置页的版本号一致性、公开状态/修订号、保存请求校验与 configEditor 写回补丁。
- 真实 Host 加载与运行验证记录见 [CHANGELOG.md](CHANGELOG.md)。
- 设置页已在 DSH 0.4.0-rc.1 Desktop 中实际打开并验证：导航显示「Dsh-Retry 自动重试」、默认值读取正常；把延迟改为 `1000, 2000` 后保存成功，写回 profile 并重新加载插件；再从界面恢复默认延迟并保存成功。插件管理页的图标/详情页与英文界面未做视觉验证。

## 用户协议与免责声明摘要

安装或使用即表示你已阅读并同意 [用户协议与免责声明](docs/TERMS.md)（完整文本以该文件为准），要点如下：

1. **按现状提供**：本插件不保证一定能恢复失败，也不保证重试后结果正确、服务可用或数据完整。
2. **费用与副作用自负**：每次重试都可能产生额外的模型调用费用；工具重试可能重复执行副作用操作。你需要自行设置预算、排除有副作用的工具并遵守所用模型服务的条款。
3. **不绕过配额或鉴权**：重试只是再次发起同一请求，不会、也不能绕过提供方的限流、配额、计费或访问控制。
4. **责任限制**：在适用法律允许的最大范围内，作者不对因使用或无法使用本插件造成的任何直接或间接损失承担责任。
5. **许可与联系**：代码以 MIT 许可发布；问题反馈请使用 [GitHub Issues](https://github.com/Womanyi/Dsh-Retry/issues)，或联系 <womanyi2023@outlook.com>。

## 作者与许可

- 作者：**ManYi（LuLu）**
- 邮箱：<womanyi2023@outlook.com>
- GitHub：<https://github.com/Womanyi>
- 许可证：[MIT](LICENSE)
- 图标：本插件原创绘制；无第三方代码、无第三方图片素材。`DeepSeek Harness`、`DSH` 等名称归其各自权利人所有。

English: see the localized plugin metadata in [locale/en.json](locale/en.json) and the bilingual terms in [docs/TERMS.md](docs/TERMS.md).
