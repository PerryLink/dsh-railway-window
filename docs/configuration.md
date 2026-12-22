# dsh-railway-window 配置与规则参考

本文档汇总 `dsh-railway-window` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/railway-window.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-railway-window` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/railway-window.yaml` | 规则库文件路径（相对插件包根目录或绝对路径） |
| `disabledRules` | `string[]` | `[]` | 停用的规则编号列表；被停用规则将记录于 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；留空时运行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的机构内部备注 |
| `timeoutMs` | `number` | `120000` | 单次核对协作式超时预算（毫秒） |

## 工具输入参数（`railway_window`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地天窗台账文件绝对路径（JSON / YAML） |
| `material` | `string` | 与 `file` 二选一 | 内联天窗台账文本（JSON / YAML） |
| `rulesFile` | `string` | 否 | 单次调用覆盖规则库路径（相对包根或绝对路径） |
| `only` | `string[]` | 否 | 单次调用仅执行指定规则编号 |

## 内置规则清单

> 参考《铁路营业线施工安全管理办法》及各铁路局集团公司施工天窗管理办法。因核验未取得逐字条款原文，所有规则的 `excerpt` 均如实声明缺口，严重级封顶为 `warn` 或 `info`。全部时间均按墙上时钟处理，不做时区换算，且不处理同日跨零点时刻对（请补写完整日期）。

| 规则编号 | 默认级别 | 依据类型 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `RW-001` | `warn` | 原则推导 | 每条天窗的作业内容（`workContent`）或施工命令号（`permitNo`）至少填写一项 | 无额外参数 |
| `RW-002` | `warn` | 原则推导 | 起止时间（`field` / `notAfterField`）可解析且先后成立 | 无法解析单独报错；同日跨零点需带日期 |
| `RW-003` | `warn` | 原则推导 | 天窗时长等于起止时间之差（按天计算） | `daysField`、`fromField`、`toField`、`tolerance: 0.01`（天） |
| `RW-004` | `info` | 本机构配置 | 批准时长（`approvedMin`）不超过申请时长（`appliedMin`） | 两栏缺一时进入 `skipped`；不内置削减比例上限 |
| `RW-005` | `info` | 本机构配置 | 天窗类型取自本局配置的合法取值清单 | `values: []`（出厂留空，默认 `skipped`） |
| `RW-006` | `warn` | 原则推导 | 天窗编号（`windowNo`）在台账内唯一（比较时忽略空白） | 无额外参数 |
| `RW-007` | `warn` | 原则推导 | 表头声明施工日期与铁路局（集团公司） | `fields: ["date", "bureau"]`（可追加 `skylightPlanNo`） |

## 自定义规则示例

```yaml
# custom-railway-window-rules.yaml
rules:
  - id: RW-005
    severity: info
    params:
      values:
        - V 类
        - 垂直天窗
        - 综合天窗
        - 施工天窗
        - 维修天窗
```
