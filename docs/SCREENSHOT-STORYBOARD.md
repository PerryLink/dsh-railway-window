# Screenshot Storyboard — dsh-railway-window

## Shot 1: Tool Card Overview
- **Asset**: `docs/assets/dsh-railway-window-tool-card-2026-12-13.png`
- **Focus**: DSH host tool card rendering `railway_window` findings (`issueCount`, severity counts, row/column locators, `found`/`expected`/`fix`, and `skipped`).
- **Caption (ZH)**: 铁路施工天窗核对卡片：按行与栏定位起止时序、时长算术与批准上限差异。
- **Caption (EN)**: Railway maintenance-window audit card highlighting chronology, duration arithmetic, and approval-bound discrepancies.

## Shot 2: Quickstart Sample Run
- **Asset**: `docs/assets/quickstart.png`
- **Focus**: Offline run on `samples/quickstart/input/RW-001-unsafe.json` yielding `railway_window: 1 issue(s) — error 0, warn 1, info 0` and `skipped: 1`.
- **Caption (ZH)**: 自带样例一键首跑，验证分级告警与未配置本局分类的透明跳过。
- **Caption (EN)**: Zero-setup bundled sample run verifying graded warnings and transparent skipping of unconfigured bureau categories.

## Shot 3: Audit Workflow
- **Asset**: `docs/assets/dsh-railway-window-flow-v5-light.svg`
- **Focus**: End-to-end flow from fail-closed JSON/YAML ledger parsing through wall-clock `RW-001`–`RW-007` checks to structured tool-card output.
- **Caption (ZH)**: 天窗台账解析与 `RW-001`–`RW-007` 墙上时钟核对流程。
- **Caption (EN)**: Maintenance-window ledger parsing and wall-clock `RW-001`–`RW-007` verification flow.
