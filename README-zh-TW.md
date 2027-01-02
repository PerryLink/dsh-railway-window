# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-railway-window` 是面向 DeepSeek Harness（DSH）的鐵路施工天窗台帳離線核對外掛。它讀取當日表頭與逐條天窗記錄（JSON / YAML），依 7 條規則校驗作業內容或施工命令號、起止時間順序、天窗時長算術、批准與申請時長關係、天窗類型取值、天窗編號唯一性及表頭中繼資料，輸出附帶定位與修改建議的分級差異清單。

![dsh-railway-window 工具卡片截圖](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. 在對話中試跑自帶範例（`samples/quickstart/input/RW-001-unsafe.json`），或於倉庫根目錄執行本機腳本：

```bash
node samples/quickstart/run.mjs
```

範例核對預期輸出 `railway_window: 1 issue(s) — error 0, warn 1, info 0` 與 `skipped: 1`。

![快速上手執行結果截圖](docs/assets/quickstart.png)

## 核心能力

- **作業內容與起止時序核查（`RW-001`、`RW-002`）**：檢查每條天窗至少填寫 `workContent` 或 `permitNo`，並校驗起止時間可解析且先後成立。
- **時長算術與批准對比（`RW-003`、`RW-004`）**：核對天窗時長是否等於起止時間之差（按天計量，預設容差 `0.01` 天），並校驗批准時長不超過申請時長。
- **本局分類、編號去重與表頭核驗（`RW-005`、`RW-006`、`RW-007`）**：支援設定本局天窗分類詞表、校驗 `windowNo` 唯一性及表頭施工日期與鐵路局聲明。
- **定位透明與跳過自報**：每條發現給出行號、原欄名、`found`/`expected`/`fix`，未設定或缺少欄位一律記錄於 `skipped`。

## 工作原理

外掛以離線唯讀方式讀取 JSON/YAML 天窗台帳（至少須含 `windowNo`、`startAt`、`endAt`、`workContent` 之一），載入 `rules/railway-window.yaml` 或自訂規則集，以牆上時鐘執行 7 條規則並回傳結構化工具卡片。

![dsh-railway-window 工作流程圖](docs/assets/dsh-railway-window-flow-v5-light.svg)

## 指令、工具與介面

| 工具名 | 主要輸入 | 輸出摘要 |
| --- | --- | --- |
| `railway_window` | `file` 或 `material`（二選一），可選 `rulesFile`、`only` | `issueCount`、分級統計（`error`/`warn`/`info`）、問題定位與 `skipped` 清單 |

完整參數與 7 條規則請參閱 [docs/configuration.md](docs/configuration.md)。

## 配置

預設開箱即用。如需啟用本局天窗分類校驗（`RW-005`）或停用按天時長核對（`RW-003`），可設定 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（預設 `120000` 毫秒）。詳見 [docs/configuration.md](docs/configuration.md)。

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: 本季台帳按分鐘記錄時長，跳過按天算術校驗
```

## 安全邊界、權限與已知限制

- **純離線零外連**：`network: false`、`writes: []`、`external: []`，不連線行車調度系統、不上傳施工計畫、不改寫原件。
- **時長單位與跨零點限制**：`RW-003` 按天計算；`RW-002` 不自動推斷不帶日期的跨零點時刻（如 `23:30` 至 `01:30`），須補齊日期。
- **牆上時鐘口徑**：所有時間依輸入字串進行牆上時鐘計算，不做時區換算。
- **安全回報**：見 [SECURITY.md](SECURITY.md)。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行平台**：Windows、macOS、Linux（純 ESM，零執行期外部依賴）

## 擴充與進階

- **按路局自訂天窗分類**：複製 `rules/railway-window.yaml`，填入 `RW-005` `values` 後透過 `rulesFile` 掛載。
- **追加表頭計畫號校驗**：可將 `skylightPlanNo` 加入 `RW-007` `fields`。
- **排錯指南**：見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**為何 `23:30` 到 `01:30` 會報結束時間早於開始時間？**
`RW-002` 按字面比較兩個時刻而不自動推斷跨零點；請在起止欄寫明完整日期，或停用該規則。

**為何 `RW-005` 一直進入 `skipped`？**
各路局分類命名不同，出廠將 `values` 留空以避免誤報；於自訂規則填入本局分類後即生效。

**空的問題清單是否代表台帳完全合規？**
不是。請同步檢視 `skipped` 清單，並由調度與安全部門完成專業審核。

## 生態與互操作

`dsh-railway-window` 屬於 PerryLink DeepSeek Harness 外掛家族，可與 `dsh-site-log-check`、`dsh-safety-brief-check`、`dsh-hidden-risk-map` 協同使用。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

版本紀錄見 [CHANGELOG.md](CHANGELOG.md)。本專案採用 [Apache-2.0](LICENSE) 授權條款。
