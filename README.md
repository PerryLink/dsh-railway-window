# dsh-railway-window

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,077**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-railway-window)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-railway-window` 是面向 DeepSeek Harness（DSH）的铁路施工天窗台账离线核对插件。它读取当日表头与逐条天窗记录（JSON / YAML），按 7 条规则校验作业内容或施工命令号、起止时间顺序、天窗时长算术、批准与申请时长关系、天窗类型取值、天窗编号唯一性及表头元数据，输出带定位与改法建议的分级差异清单。

> **依据与边界声明**：本插件规则参考《铁路营业线施工安全管理办法》及各铁路局集团公司施工天窗管理办法。因核验未取得逐字条款原文，所有规则的 `excerpt` 均如实写明原文本次未取得，严重级封顶为 `warn` 与 `info`（并通过测试断言防止伪造引文）。插件不附带天窗分类词表（`RW-005` 出厂为空默认 `skipped`）、不内置批准削减比例上限，且不处理无日期标注的跨零点时刻对。结果仅列台账内部差异，不判合规、不认定行车安全责任。

![dsh-railway-window 工具卡片截图](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-railway-window
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/RW-001-unsafe.json`，零准备直接可测)*


2. 在对话中试跑自带样例（`samples/quickstart/input/RW-001-unsafe.json`），或在仓库根目录执行本地脚本：

```bash
node samples/quickstart/run.mjs
```

样例核对预期输出 `railway_window: 1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 1`。

**首跑对话示例**：*「用 `railway_window` 核验 `samples/quickstart/input/RW-001-unsafe.json`，检查天窗起止时序、时长算术与批准时长上限。」*

![快速上手运行结果截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **作业内容与起止时序核查（`RW-001`、`RW-002`）**：检查每条天窗是否至少填写作业内容（`workContent`）或施工命令号（`permitNo`），并校验起止时间可解析且先后成立。
- **时长算术与批准对比（`RW-003`、`RW-004`）**：核对天窗时长是否等于起止时间之差（按天计量，默认容差 `0.01` 天），并校验批准时长不超过申请时长。
- **本局分类、编号去重与表头核验（`RW-005`、`RW-006`、`RW-007`）**：支持配置本局天窗类型取值清单，校验天窗编号（`windowNo`）唯一性，以及表头声明施工日期与铁路局（集团公司）。
- **定位透明与跳过自报**：每条发现给出行号、原表列名、`found`/`expected`/`fix`，未配置或缺失字段的检查一律记录至 `skipped`。

## 工作原理

插件以离线只读方式读取用户提供的 JSON/YAML 天窗台账（要求至少含 `windowNo`、`startAt`、`endAt`、`workContent` 之一，否则报错而非输出空报告），加载 `rules/railway-window.yaml` 或自定义规则集，按墙上时钟运行 7 条规则并返回结构化工具卡片。

![dsh-railway-window 工作流程图](docs/assets/dsh-railway-window-flow-v5-light.svg)

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，并在对话界面展示分级核对卡片：

| 工具名 | 主要输入 | 输出摘要 |
|---|---|---|
| `railway_window` | `file` 或 `material`（二选一），可选 `rulesFile`、`only` | `issueCount`、分级统计（`error` / `warn` / `info`）、问题定位与 `skipped` 列表 |

完整参数与 7 条内置规则说明请参阅 [docs/configuration.md](docs/configuration.md)。

## 配置

默认开箱即用。如需启用本局天窗分类校验（`RW-005`）、停用按天时长核对（`RW-003`）或追加表头必填字段，可在 DSH 插件配置中设置 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（默认 `120000` 毫秒）：

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: 本季度台账按分钟记录时长，跳过按天算术校验
```

完整配置项与规则参数详见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线零外联**：`network: false`、`writes: []`、`external: []`，不连接行车调度系统、不上传施工计划、不修改原件。
- **时长单位与跨零点限制**：`RW-003` 按天计算（以分钟记录的台账会相差 1440 倍，需调整或停用）；`RW-002` 不自动处理不带日期的跨零点时刻（如 `23:30` 至 `01:30`），须补写完整日期。
- **墙上时钟口径**：全部时间按输入字符串做墙上时钟运算，不做时区换算。
- **安全反馈**：安全漏洞上报方式见 [SECURITY.md](SECURITY.md)。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行平台**：Windows、macOS、Linux（纯 ESM，零运行时外部依赖）

## 扩展与进阶

- **按路局定制天窗分类**：复制 `rules/railway-window.yaml`，在 `RW-005` 的 `values` 中填入本局分类（如 `V 类`、`垂直天窗`、`综合天窗`）并通过 `rulesFile` 挂载。
- **追加表头计划号校验**：如本局表式在表头记录天窗计划号，可将 `skylightPlanNo` 加入 `RW-007` 的 `fields`。
- **排错指南**：更多时间格式与规则跳过排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**为什么天窗从 `23:30` 到 `01:30` 会报结束时间早于开始时间？**
`RW-002` 仅按字面比较两个时刻，不自动推断跨零点；请在起止时间栏同时写明日期（如 `2026-03-10 23:30` 与 `2026-03-11 01:30`），或停用该规则。

**为什么 `RW-005` 一直进入 `skipped`？**
各铁路局对天窗分类的命名口径不同，出厂将 `values` 留空以避免误报；在自定义规则中填入本局分类后即可生效。

**空的问题列表是否意味着天窗台账完全合规？**
不是。空列表仅代表已执行的检查未发现字段或算术差异，请务必同步查看 `skipped` 清单，并由调度与安全部门完成专业审核。

## 生态与互操作

`dsh-railway-window` 属于 PerryLink 维护的 DeepSeek Harness 插件家族，可与施工日志核对（`dsh-site-log-check`）、安全技术交底核对（`dsh-safety-brief-check`）与隐患排查台账（`dsh-hidden-risk-map`）协同使用。完整 99 个家族插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

在仓库根目录执行以下命令进行安装、构建与全量校验：

```bash
pnpm install
pnpm run build
pnpm run check
```

版本历史见 [CHANGELOG.md](CHANGELOG.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
