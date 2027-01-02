# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-railway-window` は DeepSeek Harness（DSH）向けの鉄道工事保守間合い（施工天窓）台帳オフライン検査プラグインです。日次ヘッダーと各間合い行（JSON / YAML）を読み込み、7 ルールで作業内容・指令番号、開始/終了時刻の前後関係、時間算術、承認時間と申請時間の関係、種別コード、番号一意性、ヘッダー項目を検証し、位置情報付きの差異リストを出力します。

![dsh-railway-window ツールカード](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## クイックスタート

1. DeepSeek Harness にインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. 同梱サンプル（`samples/quickstart/input/RW-001-unsafe.json`）を実行します：

```bash
node samples/quickstart/run.mjs
```

期待出力：`railway_window: 1 issue(s) — error 0, warn 1, info 0` および `skipped: 1`。

![クイックスタート](docs/assets/quickstart.png)

## 主な機能

- **作業内容・時刻順序チェック（`RW-001`、`RW-002`）**：各行に `workContent` または `permitNo` があること、開始・終了時刻が正しく前後していることを検証します。
- **時間算術・承認上限チェック（`RW-003`、`RW-004`）**：日単位の差分算術（既定許容差 `0.01` 日）および承認時間が申請時間を超過していないかを確認します。
- **自社分類・番号重複・ヘッダー検証（`RW-005`、`RW-006`、`RW-007`）**：設定可能な種別語彙、`windowNo` 一意性、ヘッダー日付・鉄道局宣言を点検します。
- **明確な位置情報とスキップ開示**：行番号・元列名・`found`/`expected`/`fix` を提示し、未設定・欠損ルールは `skipped` に記録します。

## 仕組み

ローカルの JSON/YAML 台帳をフェイルクローズで読み込み、`rules/railway-window.yaml` またはカスタムルール集に基づき壁時計基準で 7 ルールを評価し、構造化ツールカードを返します。

![dsh-railway-window ワークフロー](docs/assets/dsh-railway-window-flow-v5-light.svg)

## コマンド・ツール・UI

| ツール名 | 主な入力 | 出力概要 |
| --- | --- | --- |
| `railway_window` | `file` または `material`（いずれか必須）、任意で `rulesFile`、`only` | `issueCount`、重要度集計（`error`/`warn`/`info`）、位置情報付き指摘、`skipped` 一覧 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

標準でそのまま動作します。種別チェック（`RW-005`）の有効化や日単位算術（`RW-003`）の無効化には `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000` ms）を設定します。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: 分単位台帳のため日単位算術チェックをスキップ
```

## セキュリティ境界・権限・既知の制限

- **完全オフライン**：`network: false`、`writes: []`、`external: []` で運行管理システムへの接続やファイル改変は行いません。
- **単位と日跨ぎの制限**：`RW-003` は日単位計算です。`RW-002` は日付のない `23:30`〜`01:30` の日跨ぎを自動推定しないため日付を含めてください。
- **壁時計演算**：タイムゾーン変換なしの壁時計比較です。
- **セキュリティ**：[SECURITY.md](SECURITY.md) を参照。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **対応環境**：Windows / macOS / Linux（純 ESM、ランタイム外部依存ゼロ）

## 拡張と高度な使い方

- **鉄道局ごとの種別定義**：`rules/railway-window.yaml` を複製して `RW-005` `values` を設定し `rulesFile` で読み込みます。
- **ヘッダー項目追加**：`RW-007` `fields` に `skylightPlanNo` 等を追加できます。
- **トラブルシューティング**：[TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照。

## FAQ

**`23:30` から `01:30` が逆転警告になるのはなぜですか？**
`RW-002` は日付なしの時刻ペアで日跨ぎを推測しないため、日付付きで記入するか規則を無効化してください。

**`RW-005` が常に `skipped` になるのはなぜですか？**
鉄道局ごとに分類名が異なるため初期 `values` を空にして誤検知を防いでいます。

**指摘が 0 件なら台帳は完全に適合していますか？**
いいえ。`skipped` 一覧も併せて確認し、必ず指令・安全担当者の正式審査を行ってください。

## エコシステムと相互運用

PerryLink の DeepSeek Harness プラグイン群の一部であり、`dsh-site-log-check`、`dsh-safety-brief-check`、`dsh-hidden-risk-map` と連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

変更履歴は [CHANGELOG.md](CHANGELOG.md)、ライセンスは [Apache-2.0](LICENSE) です。
