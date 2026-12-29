# GithubUP

把本机文件、文件夹，或二者混合，通过图形界面交到 GitHub；内置「GitHub 工作台」覆盖仓库/分支/Tag/提交/Issue/PR/Actions 等常用 GitHub 功能；也可以发布 Release 附件、同步已有 Git 仓库，并在 DeepSeek Harness 里用工具 `github_up` 直接上传。**文件夹一律不压缩、不打包，保留原格式**；只有**单个文件**超过大小限制时才自动分卷（Release 与 Git 快速/仓库页上传均如此）。**上传时的中文文件名会自动转为小写英文全拼**（本地文件不变）。支持获取账号仓库列表并**按类型快速筛选选择**。仓库页支持把 GitHub 上的文件另存、把文件夹按原目录结构直接下载到本地（不压缩）。

开发者：**ManYi（LuLu）**　邮箱：**womanyi2023@outlook.com**　许可证：**GPL-3.0-or-later**

> **发布形态：框架依赖版（不含自包含 .NET 运行时）。** 按伙伴的最终要求，只输出非自包含的安装包与绿色包；目标电脑需要先安装 **.NET 8 Desktop Runtime（x64）**。Git 仍内置在包内并在安装时配置用户环境。原始设计文档里关于「自包含」的描述以本 README、`CHANGELOG.md` 与实际产物为准。

## 能做什么

| 模式 | 做什么 |
| --- | --- |
| 快速上传 | 选择文件、文件夹或混合多选，提交到指定仓库分支；仓库不存在时自动创建（默认公开，可显式私人）。只在 GithubUP 数据目录准备临时副本，不污染原文件夹。文件夹保留原目录结构、逐个原文件提交，不压缩打包；超过 100 MiB（至 2GB）的文件在开启 Git LFS 时自动跟踪并提交指针；**仅单个文件超过 2GB 时，才只把这个文件自动转为每卷 2000 MiB 的仅存储 7z 分卷提交，其余文件保持原格式**。 |
| 仓库同步 | 在已有本地 Git 仓库里 `add / commit / push`；分支分歧时停下，绝不强推。文件夹原样提交，不压缩打包；超过 100 MiB 的改动自动 `git lfs track`（最高 2GB，需 LFS 额度）；单个文件超过 2GB 会明确拒绝且不改写本地工作区（可改用快速上传、仓库页上传或 Release）。 |
| 发布附件 | 文件按原名、文件夹内每个文件按原格式原字节作为独立 Release 附件（文件夹不压缩、不打 zip；名称用 `__` 表示层级，如 `发布包__bin__app.exe`）。**只有单个文件本身超过 2GB 时，才用内置 7-Zip 把这个文件打成每卷上限 2000 MiB 的仅存储（`-mx=0`）7z 分卷 `<原文件名>.7z.001`、`.002`… 再上传**；文件夹合计超过 2GB 但每个单文件未超限时全部原样上传，不分卷。同名冲突时整组分卷一起改名或覆盖；普通同名附件询问覆盖或自动改名。 |
| 访问与编辑仓库 | 在「仓库」页访问指定仓库：切换分支、浏览目录与文件、新建/编辑/删除 UTF-8 文本文件（图形式界面、每次提交带说明、SHA 冲突保护）；**在当前目录直接上传本地文件或文件夹（保留文件夹名与结构、空目录生成 `.gitkeep`，多个文件合成一个提交；文件夹不压缩，普通文件流式上传 blob，超过 100 MiB 走 Git LFS 最高 2GB；仅单个文件超过 2GB 时才只对这个文件生成仅存储 7z 分卷并经 LFS 提交）**；**「下载文件」另存当前文件到自选本地路径，「下载文件夹」把当前目录递归保存为本地真实文件夹（保留全部子目录，不压缩打包；Git LFS 指针自动还原为原始对象）**；可修改仓库描述/主页/可见性/归档，输入完整仓库名并确认后可永久删除仓库。 |
| GitHub 工作台 | 左侧「GitHub 工作台」：账号仓库快速选择；读取概览；分支与 Tag 列出/创建/删除；提交历史/详情/Patch 与 base…head 比较；Issues 列表/新建/编辑/关闭/评论；Pull Requests 列表/新建/关闭/合并（merge/squash/rebase）/文件变更；Actions 运行列表/重新运行/取消；并通过 API 支持 Star/Unstar/Fork。 | 在「Releases」页列出、新建、修改（tag/标题/正文/草稿/预发布）、删除 Release（保留 git tag）与删除单个附件；「上传附件到此 Release →」带入发布附件模式上传文件/文件夹。 |
| 标签与扩展管理 | 「GitHub 工作台 → 标签管理」可列出/新建/更新/重命名/删除仓库 Labels；在 Issues 页选中 Issue 或 PR 可添加/移除标签（逗号分隔多个已有标签）。插件与回环同步支持 label.*、issue.labels/add_labels/remove_label，以及 Milestone、Webhook、协作者、Topics、GitHub Pages、组织与 Teams 管理。 |
| 中文文件名转全拼 | 上传到远端的文件/文件夹名称逐段把中文汉字转为小写无声调全拼（如 `发布说明.txt` → `fabushuoming.txt`、`发布包/文档/说明.md` → `fabubao/wendang/shuoming.md`）；纯 ASCII 大小写、空格、符号与扩展名保持原样，本地源文件与仓库同步路径不变。转换后若同音/与英文名/文件与目录撞名，计划阶段直接列出冲突并拒绝。Release 附件超过 2GB 时按全拼附件名分卷，解压还原原始中文文件名。 |
| 快速选择仓库 | 在上传、仓库、Releases 页面点击「获取仓库列表」读取当前账号可访问的仓库（含私人、内部、组织、派生、归档）；类型下拉可按全部/公开/私人/内部/我创建的/组织仓库/派生/已归档筛选，选中即填入所有者、仓库名，上传页快速模式还会填入默认分支。获取失败会提示原因，仍可手动填写。 |

核心约束：Token 只在 GithubUP 内用 Windows DPAPI 加密保存，日志与界面只出现后四位或 `***`；**文件夹不压缩、不打包，保留原格式与原字节**；GitHub 普通 Git 单文件硬上限为 **100 MiB（104,857,600 字节）**，恰好 100 MiB 及以下允许、超出即拒绝；开启「超过 100 MiB 使用 Git LFS」（默认开启）后，100 MiB–2GB 的单文件自动走 Git LFS，占用账号 LFS 存储/带宽额度（额度不足会明确失败）；**只有单个文件超过 2GB 时才自动转为每卷 2000 MiB 的仅存储 7z 分卷**（Release、Git 快速上传、仓库页上传；同批其他文件保持原样；仓库同步遇到 >2GB 仍拒绝，不改写本地工作区）；仅存储不减小总体积，还原需 7-Zip 或兼容工具；下载的文件夹按仓库原目录写入所选位置下的同名文件夹，遇到 Windows 不支持的路径会先拒绝并说明；疑似密钥文件名会先警告或直接拒绝；取消令牌贯穿 HTTP 与 git 子进程；卸载连同 `%AppData%\GithubUP` 一并删除，不保留账号。图形编辑只支持 UTF-8 文本（约 1MB 以内）；修改/删除仓库与管理 Releases 需要令牌具备对应权限（如 Administration 写权限、`delete_repo`），权限不足时原样返回 GitHub 原因。

## 目录

```
GithubUP/
  src/GithubUP.App/          WPF 界面（net8.0-windows，win-x64，框架依赖发布）
  src/GithubUP.Core/         账号、规划器、GitRunner、GitLfsConfigurator、SplitArchiveService（仅存储 7z 分卷）、GitHub API（含 Git LFS 上传/下载与流式传输）、TaskManager、RepositoryService（浏览/编辑/上传/下载）、GitHubAdminService（仓库/分支/Release 管理）、回环服务、扩展登记
  src/GithubUP.AskPass/      一次性的 GIT_ASKPASS 辅助程序（凭据只走环境变量）
  src/GithubUP.Tests/        无第三方测试框架的控制台测试（52 项）
  plugin/Dsh-GitHub-UP/      DeepSeek Harness 扩展（@local/dsh-github-up，零依赖 ESM）
  installer/                 Inno Setup 脚本（框架依赖版、内置 PortableGit 与用户环境配置）
  docs/                      用户协议、免责声明、GPL-3.0、CHANGELOG、第三方声明、使用说明
  pack/                      打包产物（安装包、绿色包与发布目录）
  scripts/                   构建与打包脚本
  .github/workflows/         可选的 GitHub Actions 检查（不自动发布）
```

## 使用

运行环境：Windows 10 1809（17763）至 Windows 11 26H2，64 位；**.NET 8 Desktop Runtime（x64）**（本软件不捆绑 .NET 运行时，也不自动联网下载；官方下载页 https://dotnet.microsoft.com/download/dotnet/8.0 ）。

1. 运行安装包或解压绿色包后启动 `GithubUP.exe`。
2. 首次启动阅读并同意《用户协议》与《免责声明》。
3. 「账号」页粘贴 GitHub 访问令牌，测试连接后保存。两种令牌都支持：经典 Personal Access Token（`ghp_…`，`repo` 范围）；fine-grained personal access token（`github_pat_…`，Contents 写权限；新建仓库还需 Administration 写权限）。测试连接统一只请求 `GET /user`。
4. 「上传」页拖入文件/文件夹，选择模式，填写目标，点击「开始上传」。
5. 可选：「连接」页点击「启用扩展」，把 `Dsh-GitHub-UP` 登记到当前 DeepSeek Harness 配置；新开一个 DSH 会话即可使用工具 `github_up`。安装 GithubUP 本身不会启用扩展。

详细说明见 [docs/README.txt](docs/README.txt)。

## 构建与打包（开发机）

前置：.NET 8 SDK、可用的 PortableGit、Inno Setup、7-Zip。默认从 `D:\我的资料\deepseekWork\运行库和sdk` 读取，不需要联网下载；可用环境变量覆盖（见 `scripts/build.ps1`）。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build.ps1 -SkipTests      # 编译、测试、发布目录
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\package.ps1             # 安装包 + 绿色包
```

发布到 GitHub（可选，需要你提供有 `repo` 权限的令牌；令牌只用于本次进程，不落盘、不打印）：

```powershell
$env:GITHUBUP_PUBLISH_TOKEN = 'github_pat_...'   # 或经典 ghp_...
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\publish-github.ps1
```

脚本会确保私人仓库 `GithubUP` 存在、把源码提交并推送到默认分支，创建/复用 `v0.8.0` Release，并上传两个 fdd 附件；也可在软件里添加令牌后直接用「上传 / 发布附件」完成。

产物（只输出框架依赖版，不产出自包含 .NET 运行时版本）：

- `pack/GithubUP-0.8.0-win-x64-fdd-setup.exe`（Inno Setup，当前用户安装，无需管理员，安装过程不联网）
- `pack/GithubUP-0.8.0-win-x64-fdd-portable.7z`（解压即用，不写注册表，不自动启用扩展）
- `pack/Dsh-GitHub-UP-0.8.0-standalone-plugin.zip`（**单插件版本**：解压得到 Dsh-GitHub-UP 扩展目录，内置 `app\\` 完整 GithubUP 程序、PortableGit（含 git-lfs）、7-Zip 与 TinyPinyin；目标电脑仍需 .NET 8 Desktop Runtime x64；可用 `scripts\\package-standalone-plugin.ps1` 重新生成）

两个包都是**框架依赖版**：不包含 .NET 运行时，目标电脑需已安装 .NET 8 Desktop Runtime（x64）；包内包含程序本体 + `TinyPinyin.dll`（MIT，中文文件名转全拼）+ 内置完整 PortableGit（`git\`）+ 7-Zip 命令行（`tools\7z\7z.exe`、`7z.dll`、`License.txt`，用于单个超大文件的仅存储分卷）+ 扩展文件夹（`extensions\Dsh-GitHub-UP\`）+ `docs\`。开发机使用本机已有的 .NET 8 SDK 编译、测试与发布，不需要联网下载运行库。

安装时还会为当前用户配置 Git 环境：把 `<安装目录>\git\cmd` 追加到用户 `PATH`（已有则不重复），设置用户环境变量 `GITHUBUP_GIT_PATH=<安装目录>\git\cmd\git.exe`，并广播环境变更；卸载时只移除这两项由安装器写入的内容。GithubUP 启动 git 子进程时另外设置本次进程的 `GIT_EXEC_PATH`，不修改系统级 PATH，不覆盖你原有的 Git，也不写全局 `git config`。绿色包不自动改 PATH，直接使用解压目录里的内置 Git。

## 扩展 Dsh-GitHub-UP

- 包名 `@local/dsh-github-up`，版本 0.8.0，插件行 id `dsh-github-up`，显示名 `Dsh-GitHub-UP`，`engines.dsh: ^0.4.0-rc.1`。
- 注册工具 `github_up`（调用即执行，不再二次确认），用 `action` 选择操作，默认/省略 `action=upload`：
  - `upload`（省略 action）：`mode=quick/sync/release` + `paths`、`owner`、`repo`、`branch`/`tag`、`message`、`visibility`（省略或 public 即公开，只有显式 private 才是私人）。文件夹一律不压缩、不打包，保留原格式；只有单个文件超过 2GB 才自动转为每卷 2000 MiB 的仅存储 7z 分卷上传。`quick/sync` 超过 100 MiB（至 2GB）的文件在应用设置开启 LFS 时自动使用 Git LFS；`release` 文件夹内每个文件作为独立附件（名称用 `__` 表示层级）。
  - 仓库：`repo.get`（仓库信息+分支+文件树）、`repo.update`（description/homepage/visibility/archived）、`repo.delete`（必须 `confirm=true`）、`repo.upload`（`paths` 本地文件/文件夹一次提交上传到 `branch` 的 `path` 目标目录，可选 `message`；文件夹保留自身名字与结构、不压缩、空目录生成 `.gitkeep`；超过 100 MiB 至 2GB 自动走 Git LFS 上传对象并提交指针与 `.gitattributes`，需 LFS 额度；仅单个文件超过 2GB 时只把这个文件转为仅存储 7z 分卷经 LFS 提交，其余文件原样）。
  - 文件：`file.read`（path、可选 branch）、`file.write`（path、content，新建省略 sha，更新传当前 sha，可带 message/branch）、`file.delete`（path、sha、可选 message/branch）。
  - 分支：`branch.create`（branch，可选 from）、`branch.delete`（branch；不允许删除默认分支）。
  - Releases：`release.list`、`release.create`（tag/name/body/draft/prerelease）、`release.update`（releaseId + 要修改的字段）、`release.delete`（releaseId 且 `confirm=true`）、`release.delete_asset`（assetId 且 `confirm=true`）；上传 Release 附件仍用 `mode=release`（无 `mergeFolders` 参数：文件夹始终不压缩逐个原文件；只有单个文件超过 2GB 才自动分卷）。
  - `owner`、`repo` 必填；可选 `accountId` 指定已保存的 GithubUP 账号，省略用默认账号。删除仓库、Release、附件必须显式 `confirm=true`。
- 插件不保存、不读取 Token，不执行 git，不直接调用 GitHub API；只把任务交给 `http://127.0.0.1:<port>`，除 `/health` 外都带配对口令。
- 程序未打开时，插件按 `%AppData%\GithubUP\extension.json` 里的 exe 路径拉起 GithubUP 并等待 `/health`，超时或失败会如实返回原因。
- 启用/停用唯一入口是 GithubUP 的「连接」页；详见 [plugin/Dsh-GitHub-UP/README.md](plugin/Dsh-GitHub-UP/README.md)。

## 数据与卸载

数据目录：`%AppData%\GithubUP\`（`accounts.bin`、`settings.json`、`history.json`、`link.secret`、`extension.json`、`server.json`、`logs\`、`work\`）。

安装目录：`%LocalAppData%\Programs\GithubUP`（可在向导中修改，允许中文路径）。卸载会删除安装目录、开始菜单与卸载注册表项、扩展登记和 `%AppData%\GithubUP`；不会删除你的项目仓库、系统原有 Git、已上传到 GitHub 的内容或 `D:\我的资料\deepseekWork\运行库和sdk` 里的共享运行库。

## 测试

`src/GithubUP.Tests` 是一个无第三方依赖的控制台测试程序（52 项），覆盖：脱敏；仓库名/所有者/分支/tag 校验；忽略规则；规划器（混合、冲突、上限、数据目录保护）；**100 MiB 精确边界（恰好允许、超出 1 字节拒绝）；Git LFS 规划（超过阈值进入 LFS、超过 2GB 拒绝、关闭 LFS 拒绝）；Release 文件夹不压缩（逐个原文件独立附件、`__` 层级命名、忽略、重名冲突、绝不生成 zip）；Git 上传只有单个文件超过分卷阈值才进入分卷（其余走 LFS 或原样，关闭 LFS 拒绝）；中文文件名转全拼（仅汉字转小写全拼、ASCII/扩展名/符号原样、路径逐段转换、同音字/与英文名/文件与目录撞名冲突拒绝）**；DPAPI 账号保险箱；设置与历史；GitHub API 错误映射、Release 上传与**流式 base64 blob（分块对齐、精确 Content-Length、进度与内容一致）**、**Git LFS Batch/PUT（认证头、上传头、进度、不安全地址拒绝、401/403/422 与对象级错误）**、**raw blob 下载与 Git LFS 下载（operation=download、下载动作 Authorization、缺少认证/非 HTTPS 拒绝、404 映射）**；**仅存储 7z 分卷服务（真实 7-Zip：`Method = Copy`、Packed Size 等于原始大小、每卷上限、连续命名、解压逐字节还原）**；回环鉴权；快速上传整合（本地裸仓库远端、中文路径转全拼而本地源不变、`.gitkeep`、提交作者）；远程分支已存在不强推；**快速上传 Git LFS（真实 git：`.gitattributes`、指针、对象推入远程）**；仓库同步整合（无改动不造空提交、分歧不覆盖远程）；**仓库同步 Git LFS（真实 git：自动 track、仅本地配置、指针与对象核对、关闭 LFS 时拒绝且远程不变）**；取消；Release 整合（文件夹逐个原文件附件、自动改名、旧附件保留、无 zip）；**Release 非合并整合（独立附件、转义名、忽略规则、同名改名、字节一致、无 zip）**；**Release 自动分卷整合（真实 7-Zip：只有单个超阈值文件分卷、文件夹合计超阈值但单文件未超限时全部原样、整组改名/覆盖不拆散、解压还原逐字节一致、临时目录清理）**；**Release already_exists 自动恢复（列表延迟自动改名不覆盖、覆盖策略删除后原名重试、分卷组回滚整组改名）；账号仓库列表（`/user/repos` 查询参数、公开/私人/内部/派生/归档/组织字段解析）**；扩展状态判定；仓库访问/目录树/文本与二进制只读；新建/更新（SHA 保护）/删除文件与提交说明；仓库设置修改/删除与权限提示；分支创建/删除与默认分支保护；Release 列出/创建/修改/删除附件/删除；管理 API 的 HTTP 方法与冲突映射；仓库上传（文件/文件夹/空目录 `.gitkeep`/忽略/覆盖确认/疑似密钥/分支冲突，远端名全拼、本地中文名不变）与 Git Data API（blob→tree→commit→非强推引用）；**仓库上传 Git LFS（超过阈值走对象与指针、`.gitattributes` 追加与去重、已存在对象不重复上传、关闭 LFS 拒绝）；Git 快速上传分卷（真实 git + 7-Zip：仅超大单文件转分卷经 LFS，其他文件原字节原样，远程 LFS 对象取回解压一致）；仓库页上传分卷（仅超大单文件转分卷经 LFS，其余原样，`.gitattributes` 仅记录分卷、临时目录清理）**；**仓库下载（单文件原样保存与覆盖、二进制一致、LFS 原始对象还原、整文件夹递归落盘为真实目录不生成压缩包、根目录/空目录、覆盖保留额外已有文件、非法路径/保留名/穿越/大小写冲突在写盘前拒绝、无临时残余）**；回环 `/v1/ops` 的鉴权、`confirm=true` 保护与全部操作（repo.upload 远端名全拼）；回环 `/v1/tasks` 的 Release 文件夹始终不压缩逐个原文件（旧 mergeFolders 参数被忽略）。测试只用临时数据目录、内存 Fake API、模拟 HTTP、本地裸仓库与工具链里独立的 Git 与 7-Zip（不回退到已安装应用目录），**不会启用/停用/修改或启动已安装的 GithubUP 应用与已登记的 DSH 插件**。

```powershell
dotnet run --project src\GithubUP.Tests -c Release
```

## 文档

- [用户协议](docs/用户协议.txt)
- [免责声明](docs/免责声明.txt)
- [GPL-3.0 许可证](LICENSE)
- [第三方与资源版权声明](docs/第三方声明.txt)
- [更新日志](CHANGELOG.md)
- [使用说明](docs/README.txt)

本软件不是 GitHub、Git、Microsoft 或 DeepSeek 的官方产品，与这些权利人不存在隶属或背书关系。
