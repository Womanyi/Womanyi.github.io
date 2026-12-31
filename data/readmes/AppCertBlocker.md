# AppCertBlocker

**应用与证书黑名单管理器 · Application & Certificate Blacklist Manager**

![Platform](https://img.shields.io/badge/platform-Windows%2010%201809%20~%20Windows%2011%2026H2-0078D4)
![Runtime](https://img.shields.io/badge/runtime-.NET%20Framework%204.7.2-512BD4)
![License](https://img.shields.io/badge/license-GPL--3.0-7C6CF5)
![Version](https://img.shields.io/badge/version-1.0.5-22c55e)

把指定的**应用程序**或**代码签名证书**加入黑名单，阻止其运行。深色 / 浅色主题，中文界面，无联网、无遥测。

![应用黑名单（深色）](docs/screenshots/apps-dark.png)

## 功能特性

- **应用黑名单**：按 **路径**、**文件名**、**SHA256 哈希** 添加规则；也可以从当前运行中的进程直接选择。
- **证书黑名单**：导入 `.cer / .crt / .pem / .der / .pfx`，或从已签名的 exe / dll / msi 中提取签名者证书；拉黑/解除时同步维护「本地计算机\不受信任的证书」存储。**「导入证书」与「从程序中提取证书」的文件选择器都支持直接选择可执行文件**（`.exe / .dll / .msi / .sys / .scr / .com / .ps1 / .cab`），选中可执行文件时自动提取其签名者证书；「添加程序」支持 `.exe / .com / .bat / .cmd / .msi / .scr / .ps1 / .vbs` 及所有文件。
- **后台守护服务（开机自启）**：守护引擎作为 Windows 服务 `AppCertBlockerSvc`（LocalSystem，启动类型「自动」）运行，不需要登录界面、托盘图标或打开主窗口；关闭配置界面后服务继续工作。界面修改规则/设置后服务会自动热加载（不重建引擎）。可在「设置 → 后台守护服务」中安装、启动、停止、卸载。每约 0.6 秒扫描新进程，命中规则后结束它并记录日志；可设置为仅记录。
- **高权限自保护 + 自动复活（v1.0.4）**：同时安装看门狗服务 `AppCertBlockerWatchdog`（同为 LocalSystem、开机自启）；守护服务与看门狗**互为看门狗**，被结束/停止后另一方在数秒内自动拉起，另有 SCM 故障恢复（`failureflag 1` + `restart/2000`）。设置页有「自动复活（互为看门狗）」开关（默认开启）。
- **低 CPU 占用（v1.0.5）**：没有启用规则时守护**不枚举任何进程**（仅 2.5 秒心跳）；有规则时每轮只调用一次 `EnumProcesses` 列 PID、**只为新出现的 PID 打开进程**读取映像路径与创建时间（已见 PID 直接跳过）；`settings.json` / 日志文件只在变化时重新读取；界面状态刷新降到 3 秒一次。
- **两层拦截**：
  - **系统策略层（可选，需管理员）**：把路径规则与证书规则写入 Windows 软件限制策略（SRP），由系统在加载阶段阻止；启用前备份原状态，关闭时还原。
- **防锁死保护**：拒绝拉黑系统关键进程、Windows 目录、系统盘根目录、Program Files 根目录以及本软件自身；守护层永不处理受保护进程。
- **托盘**：**默认不显示托盘图标**，关闭主窗口只退出配置界面，后台服务继续守护。如需托盘（最小化到托盘 / 启动时最小化），可在 `设置 → 界面与托盘 → 显示托盘图标` 手动开启。
- **规则与日志**：规则 JSON 导入/导出；日志按天写入数据目录，日志页每 1.5 秒从磁盘读取最近 500 条（包含后台服务的拦截记录）。
- **导入 / 导出**：「应用黑名单」「证书黑名单」「设置 → 数据与规则」都有「导入规则… / 导出规则…」，导出的同一个 JSON 同时包含应用规则与证书规则（可备份 / 跨机迁移）；日志页有「导出日志…」（UTF-8 文本）。导入会自动跳过重复 / 无效 / 受保护的条目，启用密码保护时会要求再次验证密码。
- **密码保护（默认关闭，默认不带密码）**：可在 `设置 → 安全（密码保护）` 开启并设置**自定义密码**。开启后，**每次启动软件、从托盘或最小化恢复、再次运行本程序打开界面时**都要输入密码才能查看与操作；**删除 / 停用规则、关闭守护引擎、解除系统策略层、停止 / 卸载守护服务、关闭密码保护、修改 / 清除自定义密码、导入规则**等敏感操作会**再次要求输入密码**。设置自定义密码后，**自定义密码与超级密码均可用于解锁**（敏感操作验证同样两者通用）；自定义密码以 PBKDF2-SHA256 加盐哈希保存（不保存明文）。程序界面不显示任何超级密码提示，密码组成与提示只写在本文档中。
- **用户协议与免责声明**：首次启动必须阅读并同意；关于页可随时查看。

### 超级密码怎么算（GitHub 提示 · 程序界面不显示）

程序**默认不带密码**；在设置里启用密码保护并设置自定义密码后，**自定义密码**与**超级密码**都可以解锁（打开界面、以及敏感操作的再次验证都通用）。忘记自定义密码时使用超级密码即可。

**公式**：`superpassword` + `（当前本地日期 + 1 天）`，日期写成 `yyyy.M.d`，月、日不补零，区分大小写，每天变化。

- 今天 2026.12.31 → 明天 2027.1.1 → 密码 `superpassword2027.1.1`
- 今天 2026.12.29 → 明天 2026.12.30 → 密码 `superpassword2026.12.30`
- 今天 2026.2.28 → 明天 2026.3.1 → 密码 `superpassword2026.3.1`
- 今天 2024.2.28（闰年）→ 明天 2024.2.29 → 密码 `superpassword2024.2.29`

**提示**：输入密码时想的是「**明天的日期**」，不是今天；月/日不补零（`2027.1.1` 而不是 `2027.01.01`）；`superpassword` 全小写。密码只用来锁定配置界面，不会暂停后台守护服务，也不加密数据文件；密码保护开关、自定义密码与「立即锁定界面」都在 `设置 → 安全（密码保护）` 中。由于规则公开且每天变化，它属于防误操作 / 防随意查看改动的界面锁，不是强安全边界。

## 高级自保护：高权限运行与自动复活（v1.0.4）

- **高权限**：`AppCertBlockerSvc`（守护）与 `AppCertBlockerWatchdog`（看门狗）都是真正的 Windows 服务，账户为 **`LocalSystem`**（Windows 用户态最高权限），启动类型「自动」，无桌面会话、无托盘图标，不随界面关闭而退出。
- **任务管理器里结束不了（标准用户）**：普通（未提权）任务管理器列不出/无法结束 Session 0 的系统服务；管理员在「服务」页停止任一服务也不会停住——数秒内自动复活。
- **自动复活（互为看门狗）**：
  - 看门狗服务每约 2 秒检查守护服务；发现它被结束/被停止（且不是界面/卸载的受控停止）就立即 `Start`；
  - 守护服务每约 5 秒检查看门狗服务；发现它被结束/被停止就重新拉起；
  - 两个服务都配置了 SCM 故障恢复：`sc failure ... actions= restart/2000/...` 且 `failureflag 1`（即使被任务管理器强制结束 / 非零退出也会被 SCM 在 2 秒后重启）；
  - 设置 → 后台守护服务 → 「自动复活（互为看门狗）」可开关（默认开启）。
- **受控停止不复活**：界面里点「停止服务」「卸载服务」或安装包卸载时，会先写入 `watchdog.hold` 标记再停止两个服务，所以看门狗不会把它们拉起来；再次点「启动服务」或重启系统（服务开机自启）会清除标记、恢复保护。
- **诚实的边界**：
  - 任何**用户态**程序都无法做到让「已提权的管理员 / 内核级工具」绝对杀不掉进程。本软件没有内核驱动，也没有微软 PPL 签名，因此不能承诺 100% 不可结束；
  - 管理员可以在任务管理器（以管理员身份）的详细信息页结束某个进程，但两个服务互为看门狗 + SCM 恢复会在数秒内自动复活；若管理员同时持续结束两个服务、删除服务（`sc delete`）或卸载本软件，保护会中断；
  - 密码保护只锁界面，与此处的高权限/复活机制相互独立；「自动复活」关闭后，服务被结束不会自动拉起（仅保留 SCM 故障恢复的默认动作，如需完全关闭请停止/卸载服务）。

## CPU 占用优化（v1.0.5）

- **无规则 = 几乎不工作**：没有启用规则时 `ProcessGuard` 不做任何进程枚举 / 打开进程操作，只每 2.5 秒醒来检查一次；规则变化通过 `Poke()` 立即唤醒。
- **有规则 = 只处理新进程**：每 600ms 调用一次 `psapi!EnumProcesses` 仅取 PID 列表；维护 `PID → 创建时间` 表，**已见过的 PID 直接跳过，不再 `OpenProcess`**；只有新 PID 才读取映像路径并按需匹配规则。
- **防 PID 复用漏检**：每约 1 分钟对已见 PID 做一次轻量创建时间校验（仅打开极少次进程，几乎零开销）。
- **无规则 → 有规则**：宿主先调用 `MarkCurrentProcessesSeen()` 把当前进程记为已见基线，再开始监控，**不误杀已运行进程**；「添加规则后立即结束运行中的匹配进程」仍通过 `rescan.trigger` → `RescanAll()` 触发。
- **SHA256 / 证书提取按需且缓存**：只有存在对应类型规则且出现新进程时才计算，结果按路径 + 修改时间缓存。
- **看门狗省 CPU**：`settings.json` 只在修改时间变化时才重新解析（之前每 2 秒解析一次）；服务宿主配置轮询 400ms → 800ms。
- **日志页省 CPU / 磁盘**：每 2 秒只统计日志文件的「最新写入时间 + 大小」指纹，**只有指纹变化才重新读取**；主窗口服务状态刷新 2s → 3s。
- **预期**：空闲（无规则）时两个后台服务的 CPU 占用接近 0%；有少量规则且没有新进程启动时也接近 0%；只有在**新进程启动**或**规则变化**时才有短暂工作。带大量 SHA256 / 证书规则且频繁启动新程序时，首次计算哈希/签名会有短暂开销（已缓存）。

| 证书黑名单 | 设置 |
| --- | --- |
| ![证书黑名单](docs/screenshots/certs-dark.png) | ![设置](docs/screenshots/settings-dark.png) |

| 运行日志 | 浅色主题 |
| --- | --- |
| ![运行日志](docs/screenshots/logs-dark.png) | ![浅色主题](docs/screenshots/apps-light.png) |

## 运行环境

- Windows 10 1809（build 17763）～ Windows 11 26H2，x64
- **.NET Framework 4.7.2 或更高**（Windows 10 1809 与 Windows 11 已内置，无需额外安装 .NET 8 或第三方运行库）
- 管理员权限（清单要求 `requireAdministrator`）

## 使用方法

可用三种形式分发：

- **单文件版**：`AppCertBlocker-1.0.5-single-win-x64.exe` —— 只有这一个 exe，所有内容（图标、界面、用户协议文本、服务宿主）都已内嵌，不需要 `.config` 或任何附带 DLL，双击即可运行。首次启动会引导安装后台守护服务（服务指向当前 exe 位置，建议放在固定目录）。
- **安装包**：`AppCertBlocker-Setup-1.0.5.exe` —— 安装到 Program Files，创建开始菜单快捷方式，**自动注册并启动后台守护服务**；卸载时自动停止并删除服务、解除策略并清理数据。
- **绿色压缩包**：`AppCertBlocker-1.0.5-win-x64-portable.7z` —— 解压后运行其中的 `AppCertBlocker.exe`，首次启动引导安装服务。

1. 运行单文件版 / 安装包，或解压绿色版后运行 `AppCertBlocker.exe`；首次启动请阅读并同意《用户协议与免责声明》。
   安装包会自动安装并启动后台守护服务；单文件版 / 绿色版会在首次启动时询问是否安装服务（也可随时在 设置 → 后台守护服务 中安装）。
2. 在「应用黑名单」点击 **添加程序**，选择要拉黑的 exe，并选择匹配方式：
   - **路径规则（推荐）**：只拦截这个位置上的这个程序；开启系统策略层后同时写入 SRP。
   - **文件名规则**：拦截所有同名程序（可能误伤，仅守护层执行）。
   - **SHA256 哈希规则**：内容相同即命中，改名/移动仍有效（仅守护层执行）。
   - **发布者证书规则**：会把证书加入「证书黑名单」，拦截同一证书签名的全部程序。
3. 在「证书黑名单」导入或提取证书，即可写入「不受信任的证书」存储并由守护层拦截其签名进程。
4. 如需系统级加载阶段拦截，在「设置」中开启 **系统策略层**（会执行 `gpupdate /force`，可能等待数秒）。
5. 删除规则、关闭系统策略层或卸载软件都会恢复对应设置。
6. 关闭配置界面后，后台服务（`AppCertBlockerSvc`）与看门狗（`AppCertBlockerWatchdog`）仍在运行并开机自启；如需彻底停止守护，请在「设置 → 后台守护服务」点「停止服务」（受控停止，不会自动复活）或「卸载服务」。
7. 界面默认不带密码；如需保护，在 `设置 → 安全（密码保护）` 中开启并设置自定义密码。启用后每次打开/恢复界面都需要密码才能查看内容，敏感操作会再次验证；自定义密码与超级密码均可解锁（超级密码规则见上文）。点「立即锁定界面」可随时手动上锁。

命令行参数（供快捷方式 / 自动化使用）：

| 参数 | 说明 |
| --- | --- |
| `--minimized` | 启动时不显示主窗口（需开启「显示托盘图标」与「启动时最小化到托盘」） |
| `--page=apps\|certs\|logs\|settings` | 启动后直接打开指定页面 |
| `--install-service` | 安装/更新并启动后台守护服务（指向当前 exe），供安装包与自动化使用 |
| `--remove-service` / `--start-service` / `--stop-service` | 移除 / 启动 / 停止后台守护服务 |
| `--cleanup-policy` | 停止并移除后台守护服务、解除系统策略、移除本软件加入的证书后退出（卸载程序会调用） |
| `--service` | 由 Windows 服务控制管理器调用，以服务方式运行守护引擎（不要手动执行） |

## 拦截方式与边界（请务必阅读）

- **守护层是用户态轮询**，拦截存在约 0.6 秒的窗口，可被结束进程、改名、更高权限用户解除，**不是安全对抗级产品**，不能替代杀毒 / EDR。
- **系统策略层依赖微软的软件限制策略（SRP）**。微软自 Windows 10 1803 起已标记弃用，可能被域组策略或第三方安全软件覆盖，或在未来 Windows 更新中失效。强烈建议开启前创建系统还原点。
- 本软件在 Windows 11 Build 26300 上实测确认：SRP 的路径规则与证书规则可用，但 **`AuthenticodeEnabled` 必须为 1，整个 SRP 引擎才会执行路径规则**；本软件在管理期间会写 1，关闭时还原。
- 系统会**按进程缓存** SRP 判定：如果某个进程（例如之前启动过目标程序的资源管理器）放行过该程序，需要注销 / 重启后才生效；守护层不受此限制。
- 源管理器与证书规则对**目录签名（catalog）**、脚本等场景的支持有限；本软件按内嵌 Authenticode 签名者证书匹配。
- 只把证书加入「不受信任的证书」存储**并不会阻止程序运行**，它只影响签名信任；真正的运行拦截由守护层与系统策略层完成。
- 本软件拒绝拉黑系统关键进程与 Windows 目录下的程序（包括 `notepad.exe` 等），这是为了防止误操作损坏系统。

## 项目结构

```
AppCertBlocker/
├─ src/AppCertBlocker/          WPF 主程序（.NET Framework 4.7.2，C#）
│   ├─ Core/                    规则存储、规则匹配、证书服务、守护引擎、SRP 策略管理、服务宿主与看门狗(GuardService)、服务管理(ServiceManager，双服务/故障恢复/受控停止)、日志、单实例
│   ├─ Models/                  AppRule / CertRule / AppSettings / SrpState 等数据模型
│   ├─ Views/                   应用黑名单页、证书页、日志页、设置页、协议弹窗、添加规则对话框、进程选择器
│   ├─ Themes/                  Dark.xaml / Light.xaml
│   └─ Resources/               app.ico / app.png / 用户协议文本
├─ tests/AppCertBlocker.Tests/  单元测试 + 可选的真实 SRP / 守护引擎集成测试
├─ installer/AppCertBlocker.iss Inno Setup 安装脚本
├─ tools/make-icon.ps1          用 System.Drawing 自绘应用图标
├─ docs/                        截图、用户协议
├─ build/                       打包输出（安装包、单文件版、7z 绿色包与 SHA256SUMS.txt）
├─ CHANGELOG.md / README.md / LICENSE
```

## 从源码构建

环境：.NET SDK（用于 MSBuild 与 Roslyn，仅构建期使用，产物不依赖它）+ 离线 NuGet 缓存中的
`Microsoft.NETFramework.ReferenceAssemblies` 1.0.3；Windows 上运行。

```powershell
# 还原依赖（只需一次；需要 NuGet 源或本地缓存）
dotnet restore src\AppCertBlocker\AppCertBlocker.csproj

# 构建（x64, Release）
dotnet build src\AppCertBlocker\AppCertBlocker.csproj -c Release

# 测试（单元测试）
dotnet build tests\AppCertBlocker.Tests\AppCertBlocker.Tests.csproj -c Release
tests\AppCertBlocker.Tests\bin\Release\net472\AppCertBlocker.Tests.exe

# 真实集成测试（会短暂写入并还原 SRP 策略；需要管理员 + 一个自签名测试程序及其证书）
$env:ACB_LAB_EXE = 'C:\path\signed-test.exe'
$env:ACB_LAB_CER = 'C:\path\cert.der'
tests\AppCertBlocker.Tests\bin\Release\net472\AppCertBlocker.Tests.exe --integration

# 安装包（Inno Setup 6.4+）
iscc installer\AppCertBlocker.iss

# 绿色包
7z a -t7z -mx=9 build\AppCertBlocker-1.0.5-win-x64-portable.7z <发布目录>\*
```

产物：`AppCertBlocker.exe`（约 210 KB，单独的 exe 即可运行，`.config` 可选），全部依赖均来自系统自带的 .NET Framework 4.7.2+ 与系统服务组件。

发布流程：`dotnet build` → 复制 exe 为 `build\AppCertBlocker-1.0.5-single-win-x64.exe` → `iscc installer\AppCertBlocker.iss` → 7z 打包 → 生成 `SHA256SUMS.txt`。

## 测试

- 单元测试：14 项，覆盖路径 / 文件名 / SHA256 / 证书指纹匹配、受保护进程与目录、规则存储往返与导入导出、设置持久化、SrpState JSON 往返、自签证书 PEM / DER / 规则往返、日志、程序摘要、超级密码日期规则（跨月 / 跨年 / 闰年 / 大小写 / 补零拒绝）、密码保护（默认关闭、自定义密码哈希与校验、自定义密码与超级密码均可解锁、修改与清除）、可执行文件类型识别（exe/dll/msi/sys/scr/com/ps1/cab）。
- 集成测试（`--integration`）：6 项，真实写入 SRP 路径规则、证书规则并验证系统拦截、解除后恢复；验证守护层仅记录模式与结束命中 SHA256 规则的进程。
- 发布前本机运行结果：**20 / 20 通过**（Windows 11 Build 26300）。集成测试需要管理员权限；没有测试夹具时会自动跳过。

## 开源与致谢

- 本项目**没有使用任何第三方开源代码**，全部逻辑基于 .NET Framework 与 Win32 API 自行实现。
- 设计 / 文档参考：Microsoft Learn 关于 Software Restriction Policies（`CodeIdentifiers` 注册表结构与 `AuthenticodeEnabled` 的说明）；[BASP](https://github.com/capnspacehook/basp)（MIT）作为 SRP 规则管理思路的调研对象，未复用其代码。
- 图标由 `tools/make-icon.ps1` 自绘，无外部素材。
- 许可证：**GNU General Public License v3.0**，见 [LICENSE](LICENSE)。

## 作者

**ManYi（LuLu）** · womanyi2023@outlook.com · GitHub: [@Womanyi](https://github.com/Womanyi)

项目主页：<https://github.com/Womanyi/AppCertBlocker>

> 本仓库源码为 v1.0.5 发布版本；安装包、单文件版与绿色包见 [Releases](https://github.com/Womanyi/AppCertBlocker/releases)。
