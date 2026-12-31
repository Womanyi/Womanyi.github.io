# DesktopUPsetting · 星启

> 开机自启动管家 —— 浏览 · 添加 · 编辑 · 隐藏 / 恢复 · 任务管理器隐藏 · 禁用 / 启用 · 删除 · 撤销

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blueviolet.svg)](LICENSE)
![Platform](https://img.shields.io/badge/Windows-10%201809%20~%2011%2026H2-7ee4e8.svg)
![Runtime](https://img.shields.io/badge/.NET%20Framework-4.7.2%2B%20built--in-9b7cff.svg)
![Version](https://img.shields.io/badge/version-1.1.0-ffd27a.svg)

作者：**ManYi（LuLu）** · 邮箱：womanyi2023@outlook.com · 仓库：[github.com/Womanyi/DesktopUPsetting](https://github.com/Womanyi/DesktopUPsetting)

![DesktopUPsetting 主界面](docs/screenshots/main.png)

---

## 一、它能做什么

Windows 的自启动入口分散在注册表 Run、启动文件夹、任务计划程序、Windows 服务与 StartupApproved 标记里，任务管理器只能看到其中一部分。DesktopUPsetting 把这些入口汇总到一个界面：

| 能力 | 说明 |
|---|---|
| **查看** | 汇总 HKCU / HKLM Run、HKLM 32 位 Run（WOW6432Node）、当前用户与公共启动文件夹、登录 / 开机触发的计划任务、Win32 服务（可选显示），并读取 Windows 原生 StartupApproved 禁用状态，与任务管理器保持一致 |
| **隐藏 / 恢复** | 隐藏前先完整备份，再把启动项移出系统启动入口：系统不再加载它，任务管理器 / msconfig 中也看不到；在「已隐藏」页一键**原样恢复** |
| **任务管理器隐藏（v1.1.0）** | 把已启用的 Run 项或启动文件夹快捷方式转换为当前用户的登录计划任务：**照常登录自启，但不再出现在任务管理器 / 设置的启动应用列表中**；一键「取消任务管理器隐藏」即可原样还原 |
| **禁用 / 启用** | Run 项写入 Windows 原生 StartupApproved 标记（与任务管理器「禁用」等效，系统仍可见但不启动）；计划任务设为禁用；服务停止并设为禁用 |
| **添加** | 支持当前用户 / 所有用户 Run（含 32 位）、当前用户 / 公共启动文件夹、3 种计划任务（普通登录、管理员提权登录、SYSTEM 静默开机）、Windows 服务 |
| **编辑** | 修改命令、参数、工作目录、说明；计划任务可切换触发方式与权限级别；服务可修改 ImagePath / 显示名 / 描述 |
| **删除** | 删除前自动备份；服务会停止并注销；所有删除均可在「操作记录」撤销 |
| **撤销** | 添加、隐藏、禁用、启用、编辑、删除均可逐步撤销（恢复隐藏项本身是一键还原，不再重复撤销） |
| **搜索** | 空格分隔多关键字（AND），匹配名称、命令、说明、发布者、位置、类型 |
| **可审计** | 运行日志 + 操作账本 + 操作前完整备份，统一保存在 `%ProgramData%\DesktopUPsetting` |

## 二、「隐藏」到底做了什么

| 类型 | 隐藏时 | 恢复时 |
|---|---|---|
| 注册表 Run（HKCU / HKLM / 32 位） | 备份原始值、值类型、StartupApproved 记录 → 删除 Run 值并清理 StartupApproved | 写回原值与原类型，按原样写回 / 清理 StartupApproved |
| 启动文件夹 `.lnk` | 备份快捷方式文件与 StartupApproved → 从启动文件夹删除 | 放回原路径，还原启用 / 禁用状态 |
| 计划任务（登录 / 开机触发） | 导出完整任务 XML → 注销任务（不在任务计划程序中显示） | 用原 XML 重新注册任务（保留禁用状态、触发方式与权限） |
| Windows 服务 | 记录 ImagePath、启动类型、延迟标志、显示名、描述、账户、依赖与运行状态 → 停止服务并设为「禁用」（保留注册表键） | 按备份还原启动类型与配置；若备份时正在运行则尝试重新启动 |

- 「禁用」与「隐藏」不同：**禁用**保留启动入口，只是不启动（对服务即停止并禁用）；**隐藏**会让入口从系统启动列表中消失并归入本工具的「已隐藏」页。
- 启动文件夹项没有系统原生禁用开关，请使用「隐藏」。
- 系统组件（发布者 / 路径位于 Windows 目录、`\Microsoft\` 计划任务、svchost 等）会带「系统组件」标记并在确认框中提示，但不会被禁止操作。

## 三、任务管理器隐藏（v1.1.0 新增）

把已注册、已启用的启动项「只从任务管理器里藏起来」——程序照常登录自启，但任务管理器「启动应用」与设置「启动应用」列表里不再显示它：

| 原启动项 | 转换后 | 还原 |
|---|---|---|
| HKCU / HKLM / HKLM 32 位 Run 值 | 备份原值、类型与 StartupApproved → 创建当前用户的登录计划任务 `\DesktopUPsetting\Hidden\<名称>`（普通权限、登录触发，保留目标程序与参数）→ 删除原 Run 值 | 删除隐藏用的登录任务，把原 Run 值写回原键并还原 StartupApproved |
| 用户 / 公共启动文件夹 `.lnk` | 备份快捷方式 → 创建同样的登录计划任务（保留目标、参数与工作目录）→ 删除 `.lnk` | 删除隐藏任务，把原 `.lnk` 放回启动文件夹 |

- **为什么有效**：任务管理器的「启动应用」页（以及设置里的启动应用列表）只枚举 Run 键与 Startup 文件夹这类启动项（参见 [Raymond Chen 的说明](https://devblogs.microsoft.com/oldnewthing/20210223-00/?p=104896) 与 [Microsoft 支持文档](https://support.microsoft.com/en-gb/windows/change-which-apps-run-automatically-at-startup-in-windows-9115d841-735e-488d-e749-9ba301d441e6)），而计划任务不在其中。转换后程序由任务计划程序在登录时启动，所以照常自启，却不会出现在任务管理器里。
- **操作**：选中已启用的 Run 项或启动文件夹项 → 点击工具栏「任务管理器隐藏」→ 在确认框点「转换隐藏」。列表里该项显示青色「任务管理器隐藏」徽标，类型仍是原类型；选中后按钮变为「取消任务管理器隐藏」，点击并确认即可恢复。
- **可撤销**：原入口在转换前完整备份；也可以选中后点「撤销上一步」，或在「操作记录」页撤销这次转换。
- **与「隐藏」的区别**：处于「任务管理器隐藏」状态的项仍在自启动；「隐藏」（左侧「已隐藏」页）是彻底移出启动入口、不再自启。为避免破坏原入口，转换期间该项的隐藏 / 禁用 / 启用 / 编辑 / 删除按钮会被禁用，先「取消任务管理器隐藏」即可恢复全部操作。
- **适用范围**：仅已启用的 Run 项（当前用户 / 所有用户 / 32 位）与启动文件夹快捷方式（当前用户 / 公共）。已禁用的项请先启用；计划任务与服务本来就不在任务管理器启动页显示，无需也不支持转换。所有用户的 Run 项与公共启动文件夹项转换后以**当前用户**的登录任务运行（单用户桌面不受影响，多用户场景请注意）。
- **它只影响任务管理器 / 设置中的启动项可见性**：不隐藏程序启动后的进程、托盘图标或服务，转换后的登录任务使用当前用户普通令牌。
- **卸载安全**：卸载完整包 / 精简包时，卸载程序会先以 `--uninstall-restore` 调用主程序，自动把所有转换项还原回原启动位置并删除隐藏用的登录任务，再清理程序与数据，不会留下孤儿任务；绿色版请在删除前手动恢复。

## 四、下载与安装

到 [Releases](https://github.com/Womanyi/DesktopUPsetting/releases) 下载（均需管理员权限运行）：

| 文件 | 说明 |
|---|---|
| `DesktopUPsetting-Setup-1.1.0.exe` | **完整安装包**：主程序、说明、许可、协议与声明文档，开始菜单快捷方式、可选桌面快捷方式、卸载器 |
| `DesktopUPsetting-Setup-Lite-1.1.0.exe` | **精简安装包**：仅主程序、开始菜单快捷方式与卸载器，不附文档、不建桌面快捷方式 |
| `DesktopUPsetting-Portable-1.1.0.7z` | **绿色压缩包**：解压即用（程序 + 文档），适合随身携带 |
| `SHA256SUMS.txt` | 三个产物的 SHA-256 校验值 |

- 系统要求：Windows 10（1809 及以上）到 Windows 11（26H2），32 / 64 位均可；仅依赖系统自带的 .NET Framework 4.7.2 及以上（Win10 1809 自带 4.7.2，1903+ 与 Win11 自带 4.8 / 4.8.1），**无需安装 .NET 8 或任何运行库**。
- 首次启动会弹出《用户协议与免责声明》，勾选「我已阅读并同意」后才能进入主界面。
- 卸载会清理安装目录、开始菜单 / 桌面快捷方式、卸载注册表项以及 `%ProgramData%\DesktopUPsetting` 数据目录（不可写时的 `%LocalAppData%\DesktopUPsetting`）。如需保留备份请先导出。
- 绿色版不会写入安装信息；所有操作数据仍然保存在 `%ProgramData%\DesktopUPsetting`（可用环境变量 `DESKTOPUPSETTING_DATA` 重定向，供测试或便携场景使用）。

## 五、使用速览

1. **扫描**：启动后自动扫描「全部启动项」。右上角可搜索；筛选栏可打开「触屏模式」「显示全部任务」「包含服务」。
2. **选中**：单击列表行查看右侧详情（类型、位置、发布者、版本、签名、文件状态、命令行等）。
3. **添加**：点击 `+ 添加启动项`，选择启动方式，填写名称与目标程序（可浏览选择 `.exe / .bat / .cmd / .lnk / .ps1 / .msi`），按需设置参数、工作目录、延迟启动（仅计划任务）与备注。
4. **隐藏 / 恢复**：选中后点「隐藏」；切到左侧「已隐藏」页选中后点「恢复」。
5. **任务管理器隐藏 / 取消**：选中已启用的 Run 项或启动文件夹项，点「任务管理器隐藏」并确认；选中带青色「任务管理器隐藏」徽标的项后，按钮变为「取消任务管理器隐藏」，点击确认即可恢复。
6. **禁用 / 启用**：选中已启用的项点「禁用」；在「全部启动项」或「已禁用」页选中已禁用的项点「启用」。
7. **编辑 / 删除**：选中后点「编辑」或「删除」。
8. **撤销**：工具栏「撤销上一步」撤销最近一条可撤销记录；在「操作记录」页可选中任意可撤销记录后「撤销所选」（或双击）。
9. **日志与数据**：左侧「运行日志」查看当日日志；工具栏「打开数据目录」打开 `%ProgramData%\DesktopUPsetting`。

### 快捷键

| 快捷键 | 作用 |
|---|---|
| `Ctrl + F` | 聚焦搜索框 |
| `Esc` | 清空搜索（搜索框内）/ 退出当前输入 |
| `F5` | 刷新当前视图 |
| `Ctrl + 1` … `Ctrl + 6` | 全部启动项 / 已隐藏 / 已禁用 / 操作记录 / 运行日志 / 关于 |
| `Tab` / `Shift+Tab`、`Space`、`Enter` | 在按钮、开关、对话框中键盘操作 |

## 六、数据目录与备份

```
%ProgramData%\DesktopUPsetting\
├─ settings.json         设置与协议同意版本
├─ ledger.jsonl          操作账本（每行一条 JSON 记录）
├─ hidden.json           隐藏记录（备份 ID、原位置、隐藏时间）
├─ stealth.json          任务管理器隐藏记录（备份 ID、隐藏用登录任务路径、原类型与原位置）
├─ backups\<备份ID>\
│  ├─ backup.json        操作前状态（注册表值 / StartupApproved / 服务配置等）
│  └─ link.lnk           启动文件夹快捷方式的原始文件（仅此类）
└─ logs\app-YYYYMMDD.log 运行日志
```

- 每次隐藏、删除、禁用、启用、编辑前都会先生成一份备份；撤销即用对应备份还原。
- 计划任务备份包含完整 XML；注册表 Run 备份包含值类型、原始数据与 StartupApproved；服务备份包含启动类型、延迟标志、显示名、描述、账户、依赖项与备份时的运行状态。

## 七、注意事项与已知限制

- 服务删除的撤销通过备份配置与 `sc.exe create` 重建；若原服务使用带密码的登录账户，需手动重新设置密码。计划任务若使用带密码 / S4U 登录方式、或系统策略阻止重新注册，撤销可能失败并给出原因。
- 写入 StartupApproved 时使用 `02` 表示启用、`03` 表示禁用，并附带 UTC FILETIME，与任务管理器行为一致；在其它工具中修改后重新点「刷新」即可同步。
- 启动项「添加」仅写入名称、命令行与（任务 / 服务的）工作目录 / 描述；注册表 Run 项本身没有工作目录与描述字段。
- 目标程序位于 `C:\Windows` 下或发布者为 Microsoft 的项会被标为「系统组件」，这是保守提示而非绝对判断。
- 仅支持 Windows 10 1809 及以上；界面按系统 DPI 与可用屏幕区域自适应缩放。
- 「任务管理器隐藏」只改变启动项在任务管理器 / 设置启动应用列表中的可见性：程序仍会随登录自启，启动后的进程、托盘图标、服务都不会被隐藏；若您手动删除 `\DesktopUPsetting\Hidden\` 下的登录任务、禁用该任务或系统策略禁止登录任务运行，程序将不会自启。「取消任务管理器隐藏」或「撤销上一步」可随时恢复原入口。
- 本软件不联网、不收集任何数据；「关于」页的 GitHub 按钮只会用默认浏览器打开仓库地址。

## 八、从源码构建

环境要求（均为构建期工具，不随程序分发）：

- Windows 10 / 11，管理员 PowerShell 7（`pwsh`）
- .NET Framework 4.x 自带编译器 `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe`（系统自带）
- [Inno Setup 6](https://jrsoftware.org/isinfo.php)（默认路径 `C:\Program Files (x86)\Inno Setup 6\ISCC.exe`）
- [7-Zip](https://www.7-zip.org/)（优先使用 `D:\我的资料\deepseekWork\运行库和sdk\7zip-full\7z.exe`，找不到则回退到 PATH 中的 `7z`）

```powershell
# 一键构建：图标检查 → 编译主程序 → 完整 / 精简安装包 → 绿色 7z → SHA256
pwsh -NoProfile -ExecutionPolicy Bypass -File .\build\build.ps1

# 可选参数
#   -SkipInstaller   只编译主程序，不生成安装包 / 绿色包
```

产物输出到 `dist\`。编译直接调用系统 `csc.exe`（C# 5 语法，目标 .NET Framework 4.x），不依赖 Visual Studio、NuGet 或 .NET 8。

### 运行核心测试

```powershell
# 需管理员 PowerShell；测试会在本机创建带 DUT 前缀的临时 Run 项、快捷方式、计划任务与服务，
# 使用独立的临时数据目录，并在结束时清理。
pwsh -NoProfile -ExecutionPolicy Bypass -File .\build\test-core.ps1
```

测试覆盖：三种 Run 视图的添加 / 禁用 / 启用 / 隐藏 / 恢复 / 删除 / 撤销；用户与公共启动文件夹；三种计划任务方式（普通登录、管理员提权、SYSTEM 开机）；服务（添加、禁用、启用、隐藏、恢复、编辑、删除、撤销重建、撤销添加）；**任务管理器隐藏**（三种 Run 与两种启动文件夹的转换、保持启用、原入口移除、登录任务创建与内容校验、恢复原样写回、撤销转换、禁用项 / 计划任务拒绝转换、隐藏期间修改拦截、卸载前批量还原）；共 **257 项断言**。GUI 自动化另验证了首次协议、添加、隐藏 / 恢复、任务管理器隐藏 / 取消、禁用 / 启用、编辑、删除、撤销与记录视图。

## 九、项目结构

```
DesktopUPsetting/
├─ src/
│  ├─ Program.cs              入口、单实例、DPI 缩放、协议同意
│  ├─ AssemblyInfo.cs         程序集与版本信息（作者 ManYi / LuLu）
│  ├─ app.manifest            UAC requireAdministrator、DPI、longPathAware、Common-Controls v6
│  ├─ Core/
│  │  ├─ Models.cs            数据模型（StartupItem / NewItemSpec / LedgerRecord / HiddenRecord / AppSettings）
│  │  ├─ Util.cs              信息常量、数据目录、JSON、日志、注册表编码、命令行解析、进程调用
│  │  ├─ Windows.cs           StartupApproved、快捷方式 COM、计划任务 COM、服务管理
│  │  ├─ Backup.cs            ItemBackup 与备份捕获 / 读取
│  │  ├─ Scanner.cs           扫描注册表 Run、启动文件夹、任务、服务并补全文件信息
│  │  └─ Store.cs             添加 / 编辑 / 隐藏 / 恢复 / 任务管理器隐藏 / 禁用 / 启用 / 删除 / 撤销 / 账本
│  └─ UI/
│     ├─ Theme.cs             配色、字体（像素单位并随缩放）、绘图工具、图标提取、矢量 Logo
│     ├─ Controls.cs          StarButton、StarToggle（带无障碍角色）、StarListView 自绘列表
│     ├─ NavAndLedger.cs      SideNav 侧边导航、LedgerList 操作记录列表
│     ├─ DetailPanel.cs       右侧详情面板
│     ├─ AboutPanel.cs        关于页
│     ├─ ItemDialog.cs        添加 / 编辑对话框
│     ├─ Dialogs.cs           深色对话框基类、确认 / 提示、协议弹窗、长文本弹窗
│     ├─ LegalText.cs         用户协议、免责声明、更新日志（程序内）
│     └─ MainForm.cs          主窗口、工具栏、筛选、各视图与全部交互
├─ assets/
│  ├─ icon.ico                多尺寸应用图标（16–256，PNG 压缩条目）
│  └─ icon-256.png            图标预览
├─ tools/IconGen.cs           图标生成器源码
├─ tools/ScreenCap.cs         DPI 感知窗口截图小工具（PrintWindow 抓取，生成 README 截图用）
├─ tests/TestRunner.cs        核心真机测试程序
├─ build/
│  ├─ build.ps1               一键构建脚本
│  ├─ test-core.ps1           编译并运行核心测试（自动清理）
│  ├─ installer.iss           Inno Setup 完整安装包脚本
│  └─ installer-lite.iss      Inno Setup 精简安装包脚本
├─ docs/
│  ├─ user-agreement.md       用户协议
│  ├─ disclaimer.md           免责声明
│  ├─ THIRD_PARTY_NOTICES.md  第三方声明与致谢
│  └─ screenshots/main.png
├─ dist/                      构建产物（不提交到 Git，随 Releases 发布）
├─ CHANGELOG.md               更新日志
├─ LICENSE                    GNU GPL v3.0 全文
└─ README.md
```

## 十、致谢与许可

- 感谢 **LuLu 自启动管理器** 的功能思路参考（浏览 / 添加 / 修改 / 删除 / 撤销、StartupApproved 对齐、计划任务承载提权等）；本项目的界面、代码与图标均为原创实现，不包含其任何二进制或源码。
- 参考的开源项目思路：[richuff/StartupManager](https://github.com/richuff/StartupManager)（多视图 Run 枚举、StartupApproved 状态对齐、移出式禁用并保留恢复能力）、[longhai-lanxin/windows-startup-manager](https://github.com/longhai-lanxin/windows-startup-manager)（先备份再删除的可审计流程）。未复制任何代码，详见 [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md)。
- 「任务管理器隐藏」依据微软文档与官方博客对启动页枚举范围的说明实现（仅枚举 Run 键与 Startup 文件夹；计划任务不在其中），参见 [The Old New Thing · Why does Task Manager tell me that I have a Startup program named Program?](https://devblogs.microsoft.com/oldnewthing/20210223-00/?p=104896) 与 [Microsoft Support · Configure startup applications in Windows](https://support.microsoft.com/en-gb/windows/change-which-apps-run-automatically-at-startup-in-windows-9115d841-735e-488d-e749-9ba301d441e6)。
- 运行时不依赖任何第三方库；构建期使用 Inno Setup 6 与 7-Zip，版权归各自作者所有，不随主程序分发其二进制。
- 本项目以 **GNU General Public License v3.0** 发布，全文见 [LICENSE](LICENSE)。

---

Copyright © 2026 ManYi（LuLu）· womanyi2023@outlook.com · GPL-3.0
