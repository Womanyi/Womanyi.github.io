# SetupForge · 安装包制作工具（WinUI 3 版）

把任意程序目录变成专业的 Windows 安装包。底层用 [Inno Setup 6](https://jrsoftware.org/isinfo.php) 编译，界面基于 **WinUI 3 / Windows App SDK**。

**作者：** ManYi（LuLu）　**邮箱：** womanyi2023@outlook.com　**许可证：** [GPL-3.0-or-later](LICENSE)　**仓库：** [Womanyi/SetUPForge](https://github.com/Womanyi/SetUPForge)

> 安装包与可执行文件请到 [Releases](https://github.com/Womanyi/SetUPForge/releases) 下载。

![基本信息](SetupForge.WinUI/docs/tab-basic.png)

| | |
| --- | --- |
| ![外观与背景](SetupForge.WinUI/docs/tab-appearance.png) | ![注册表](SetupForge.WinUI/docs/tab-registry.png) |
| ![密码与证书](SetupForge.WinUI/docs/tab-security.png) | ![许可协议](SetupForge.WinUI/docs/tab-license.png) |

![生成安装包](SetupForge.WinUI/docs/tab-build.png)

截图由应用内置的 `--capture` 模式自动生成（见下方「文档截图」）。

---

## 功能一览

### 核心
| 功能 | 说明 |
| --- | --- |
| 选择打包目录 | 目录选择器，自动统计文件数/体积、识别 exe |
| 版权信息 | 写入安装包文件属性、卸载列表、完成页 |
| 自定义背景图 | 铺满安装向导，支持浅色/深色两套图 + 不透明度 |
| 所有用户 / 当前用户 | 可固定，也可让安装时由用户选择 |
| 用户协议 | 4 套内置模板，支持导入 `.txt/.md/.htm/.rtf` |

### 本次新增
| 功能 | 说明 |
| --- | --- |
| **打包进度百分比** | 解析 ISCC 的逐文件 `Compressing:` 输出，换算成真实百分比 |
| **导入 .reg / 手动写注册表** | 完整解析 `.reg`（含 DWORD、多字符串、二进制、删除键），也可逐条手动添加 |
| **中英双语** | 界面实时切换中/英；生成的安装包可选中文、英文或双语（安装时选择） |
| **控制台 + 错误分析** | 显示 Inno 原始输出，并把报错翻译成「原因 + 解决办法」 |
| **激活码 / 解压密码** | 解压密码加密数据；激活码在协议页后校验，可批量生成、可写入注册表 |
| **证书导入与签名** | 导入 `.pfx/.cer`，给安装包签名；也可让安装时把证书装进系统存储 |
| **缺少 Inno Setup 时引导** | 检测不到编译器时可一键下载安装，或打开官方页面 |
| **生成后自动打开文件夹** | 成功后自动定位到生成的安装包 |
| **全新应用图标** | 「敞开的盒子 + 落入的箭头」，代码绘制，多尺寸 ico |

---

## 下载

已构建的可执行文件与安装包见 [GitHub Releases](https://github.com/Womanyi/SetUPForge/releases)：

| 附件 | 说明 |
| --- | --- |
| `SetupForge_2.0.0_Setup.exe` | 精简安装包（约 8 MB） |
| `SetupForge_2.0.0_Standard.exe` | 标准版（约 44 MB，需要 .NET 8 桌面运行时 + Windows App Runtime 1.8） |
| `SetupForge_2.0.0_SingleFile.exe` | 单文件版（约 44 MB） |
| `SetupForge_2.0.0_SelfContained.exe` | 自包含版（约 115 MB，无需预装运行时） |

---

## 快速开始

### 前置条件
- Windows 10 1809+ 
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Windows App Runtime 1.8](https://learn.microsoft.com/windows/apps/windows-app-sdk/downloads)（一般随应用自动部署）
- **Inno Setup 6.7+**（背景图功能需要；应用内可一键下载安装）

### 运行

```powershell
cd SetupForge.WinUI
dotnet run
```

### 发布

```powershell
cd SetupForge.WinUI
dotnet publish -c Release -r win-x64 --self-contained true -p:PublishReadyToRun=true
```

---

## 使用说明

### 基本信息
应用名称、版本、发布者、版权；程序目录、主程序 exe、输出目录；安装范围；快捷方式与选项；AppId（升级识别）。

### 外观与背景
- 跟随系统深色/浅色、始终浅色、始终深色
- 背景图 + 深色专用图 + 不透明度
- **安装包语言**：简体中文 / English / 中英双语
- 右侧实时预览向导效果

### 许可协议
4 套模板：通用 EULA、简洁免费软件协议、企业内用协议、素材资源协议。可导入或直接编辑。

### 注册表
- **导入 `.reg`**：自动识别 UTF-16 / UTF-8，解析字符串、DWORD、QWORD、多字符串、二进制、默认值 `@`、删除键 `[-HKEY...]`
- **手动添加**：填根键、子键、值名、值数据、类型
- 可标记「卸载时删除」（生成 `uninsdeletekey`）
- HKCU + 管理员安装模式冲突时会给出提示

### 密码与证书
- **解压密码**：安装一开始就要求输入，可勾选用密码加密数据
- **激活码**：生成一批格式为 `XXXX-XXXX-XXXX-XXXX` 的码，安装时校验
  - 忽略大小写与分隔符
  - 可通过 `/ACTIVATIONCODE=xxx` 传给静默安装
  - 可写入注册表供程序读取
- **证书**：
  - `.pfx/.p12`（含私钥）可签名，`.cer/.crt` 只能用于安装导入
  - 没有 Windows SDK 时会走 .NET + PowerShell 签名路线
  - 可勾选安装时把证书导入系统「受信任的根证书颁发机构」

### 生成安装包
- 进度条显示百分比与当前阶段（校验 → 生成脚本 → 压缩文件 i/n → 签名 → 完成）
- 成功后自动打开输出文件夹
- 失败时自动分析错误

### 控制台
左边是 Inno Setup 原始输出，右边是**错误分析**——每条错误给出标题、原因、2–3 条解决办法，可展开看原文。

---

## 项目结构

```
SetupForge.Core/            与 UI 无关的核心库
├─ Models/
│   ├─ BuildConfig.cs       配置模型（含 RegistryPayload/Activation/Certificate）
│   ├─ RegistryPayload.cs   .reg 解析器
│   └─ SecuritySettings.cs  激活码与证书模型
├─ Services/
│   ├─ ScriptGenerator.cs   生成 .iss（核心）
│   ├─ BuildService.cs      构建编排 + 进度 + 控制台流
│   ├─ ErrorAnalyzer.cs     错误 → 人话（14 条规则）
│   ├─ CodeSigner.cs        证书读取、签名、签名校验
│   ├─ InnoSetupInfo.cs     定位与版本探测
│   ├─ InnoSetupInstaller.cs 下载与静默安装 Inno Setup
│   ├─ ImageTools.cs        背景图/图标处理
│   ├─ LicenseImporter.cs   协议导入（txt/md/htm/rtf）
│   ├─ LicenseTemplates.cs  4 套协议模板
│   └─ ConfigStore.cs       配置读写
└─ Tools/IconRenderer.cs    图标绘制

SetupForge.WinUI/           WinUI 3 界面
├─ MainWindow.xaml          导航框架
├─ Views/                   7 个功能页
├─ Services/
│   ├─ AppState.cs          全局状态、日志、进度
│   └─ LocalizationService.cs 中英切换
└─ Strings/zh-CN|en-US/     137 条双语资源

SetupForge.Tests/           核心逻辑测试
SetupForge.E2E/             端到端构建验证
SetupForge.IconTool/        图标生成器
legacy/SetupForge.WPF/      早期 WPF 版（已归档，不再维护）
```

---

## 命令行

```powershell
# 用测试项目做端到端构建
cd SetupForge.E2E
dotnet run -- "工作目录" "证书.pfx"
```

`SetupForge.Core` 的 `BuildService` 可直接嵌入自己的工具链：

```csharp
var service = new BuildService();
service.Message += m => Console.WriteLine(m);
service.Progress += p => Console.WriteLine($"{p.Percent:F0}% {p.Stage}");

var result = service.Build(config);
if (!result.Success)
{
    foreach (var d in result.Diagnoses)
        Console.WriteLine(d.ToReadableText());
}
```

---

## 踩过的坑（都已修复）

1. **`.resw` 的根元素必须是 `<root>`，不是 `<resources>`**
   写成 `<resources>` 会让 `makepri.exe` 报 `PRI175 / PRI224: root node not found`，而且 XAML 编译器会误报成一堆无关错误。

2. **XAML 编译器的错误信息可能完全失真**
   中文环境下真实错误会被 `WMC9999: 未能找到…ErrorMessages.resources` 掩盖。排查方法：直接读 `obj/.../output.json` 里的 `MSBuildLogEntries`，真实异常在里面。

3. **`NavigationViewItem.Icon="Color"` 这类值不存在**
   只有标准 `Symbol` 枚举值才有效。改用 `NavigationViewItem.Icon` + `FontIcon Glyph="&#xE8B9;"` 最稳。

4. **`WizardImageFile=` 赋空值会让安装器静默失败**
   表现为返回 0 但什么都不装。改用 `WizardImageOpacity` 让默认插图与背景融合。

5. **PowerShell 5.1 的 `Get-PfxCertificate` 不支持 `-Password`**
   所以签名不能按「导出 pfx → Get-PfxCertificate」走。改成先把证书临时装进当前用户存储，再按指纹取用。

6. **`X509Certificate.CreateFromSignedFile` 不能可靠判断签名**
   直接读 PE 的 Certificate Table 才准。

7. **激活码页定义了却没挂到向导上**
   `InitializeActivationPage` 必须从 `InitializeWizard` 里显式调用，否则页面永远不出现。

8. **静默安装时不能有交互页**
   `WizardSilent()` 为真时跳过创建激活页，并让 `NextButtonClick` / 取码函数做空值保护，否则静默部署直接失败。

9. **`CurStepChanged` 只能定义一次**
   多个功能都要在安装完成后做事时，必须收集动作最后统一生成。

10. **Inno 6.7 起不再随附简体中文语言包**
    已内置一份，编译时自动引用。

11. **XAML 里给 `Slider` 直接写 `Minimum` 会抛 `XamlParseException`**
    页面直接打不开（表现为导航过去就异常退出）。改成在代码里设置，并且**设置范围前要先关掉监听**——
    设 `Minimum` 会把 `Value` 夹到最小值并触发 `ValueChanged`，否则会把 10 写回配置，看起来像「配置自己把自己改坏」。

12. **`RenderTargetBitmap` 在这版 WinUI 上会渲染出花屏**
    像素按之字形错位。改用窗口置顶后 `CopyFromScreen` 抓屏，稳定可靠。

13. **截图模式不能在页面切换中调用 `Exit()`**
    窗口会提前销毁导致截图丢失。改成「一次进程只截一页」，由脚本循环调用。

---

## 文档截图

应用内置了截图模式，方便更新 README 配图：

```powershell
$exe = "SetupForge.WinUI\bin\Debug\net8.0-windows10.0.19041.0\SetupForge.exe"
$docs = "SetupForge.WinUI\docs"

foreach ($tag in 'basic','appearance','license','registry','security','build','console') {
    Start-Process $exe -ArgumentList "--capture `"$docs`" $tag" -Wait
}
```

每个页面单独启动一次，进程截完图后自动退出（退出码 0）。

---

## 测试

```powershell
# 单元测试（注册表解析 / 错误分析 / 激活码 / 双语资源 / 脚本生成）
cd SetupForge.Tests
dotnet run -- ..\SetupForge.WinUI

# 端到端（真实编译安装包 + 签名验证）
cd SetupForge.E2E
dotnet run -- "工作目录" "证书.pfx"
```

已验证：
- 静默安装写入注册表三项（含 DWORD 十六进制转十进制）
- 卸载彻底清理目录、注册表、开始菜单
- 进度百分比按文件数正确推进到 100%
- 安装包签名真实写入 PE 证书表
- 中英资源 137 键完全对齐

---

## 许可

本项目代码以 [GNU GPL v3.0 或更高版本](LICENSE) 发布，版权归作者 ManYi（LuLu）所有。生成的安装包版权归你填写的发布者所有。
安装包由 Inno Setup 编译，请遵守其许可协议。

使用本软件前请阅读 [用户协议](TERMS.md) 与 [免责声明](DISCLAIMER.md)。
