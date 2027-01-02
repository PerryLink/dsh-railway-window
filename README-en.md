# dsh-railway-window

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,077** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-railway-window); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-railway-window` is an offline verification plugin for DeepSeek Harness (DSH) that checks railway construction maintenance-window ledgers. Reading a daily header and one row per window (JSON / YAML), it evaluates 7 rules covering work descriptions or dispatch permit IDs, start/end chronology, duration arithmetic, approved-vs-applied duration, window categories, unique window numbers, and header metadata.

> **Standards & Boundary Notice**: Rules reference China's *Railway Operating Line Construction Safety Management Measures* and regional railway bureau window procedures. Because verbatim clause texts were not retrieved during verification, every rule's `excerpt` explicitly declares the gap and severities are capped at `warn` and `info`. No window taxonomy is hardcoded (`RW-005` ships empty and stays `skipped` until configured), no approval reduction cap is assumed, and overnight time pairs without explicit dates are not inferred. Findings highlight internal ledger discrepancies only and never determine regulatory compliance or rail safety approval.

![dsh-railway-window tool card screenshot](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/RW-001-unsafe.json`)*


2. Run the bundled sample (`samples/quickstart/input/RW-001-unsafe.json`) in chat, or execute the local verification script:

```bash
node samples/quickstart/run.mjs
```

Expected output: `railway_window: 1 issue(s) — error 0, warn 1, info 0` and `skipped: 1`.

**First-run chat prompt:** *"Run `railway_window` on `samples/quickstart/input/RW-001-unsafe.json` to check window chronology, duration math, and approval caps."*

![Quickstart verification output](docs/assets/quickstart.png)

## Core Capabilities

- **Work Scope & Time Order (`RW-001`, `RW-002`)**: Ensures every window records at least `workContent` or `permitNo`, and verifies that start and end timestamps parse cleanly in chronological order.
- **Duration Arithmetic & Approval Bounds (`RW-003`, `RW-004`)**: Checks recorded duration against start-to-end span in days (`tolerance: 0.01` days) and flags approved durations exceeding applied durations.
- **Bureau Taxonomy, Uniqueness & Header (`RW-005`, `RW-006`, `RW-007`)**: Validates window types against your configured `values`, enforces unique `windowNo` values, and checks header `date` and `bureau` declarations.
- **Actionable Locators & Skip Transparency**: Every finding reports row number, original column name, `found`, `expected`, and `fix`, while unconfigured or inapplicable rules appear in `skipped`.

## How It Works

The plugin reads a local JSON/YAML maintenance-window ledger (requiring at least one of `windowNo`, `startAt`, `endAt`, or `workContent` so invalid inputs fail closed), loads `rules/railway-window.yaml` or a custom rule pack, evaluates all 7 rules using wall-clock arithmetic, and returns a graded report to the DSH tool card.

![dsh-railway-window workflow diagram](docs/assets/dsh-railway-window-flow-v5-light.svg)

## Commands, Tools & UI

The plugin registers 1 read-only tool in DeepSeek Harness and displays structured findings in the tool card:

| Tool | Inputs | Output Summary |
|---|---|---|
| `railway_window` | `file` or `material` (one required), optional `rulesFile`, `only` | `issueCount`, severity counts (`error` / `warn` / `info`), findings with locators, and `skipped` list |

See [docs/configuration.md](docs/configuration.md) for full parameter definitions and the 7-rule catalog.

## Configuration

Core checks work out of the box. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000` ms) to supply regional window types (`RW-005`) or disable rules that do not match your unit conventions:

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: Ledger records duration in minutes; skipping day-based duration check
```

All configuration options and rule-level parameters are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no dispatch system connections, no uploads, and no file modifications.
- **Unit & Midnight Constraints**: `RW-003` expects durations in days (minute-based ledgers differ by 1440×; remap `daysField` or disable `RW-003`). `RW-002` does not infer midnight rollover on date-less time pairs such as `23:30` to `01:30`.
- **Wall-Clock Arithmetic**: All timestamp checks operate on input strings as wall-clock times without timezone conversion.
- **Security Policy**: Report security concerns via [SECURITY.md](SECURITY.md).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Platforms**: Windows, macOS, Linux (pure ESM, zero runtime dependencies)

## Extensions & Advanced Usage

- **Bureau-Specific Window Types**: Copy `rules/railway-window.yaml`, populate `values` in `RW-005`, and load it via `rulesFile`.
- **Extended Header Checks**: Add `skylightPlanNo` to `RW-007`'s `fields` array if your bureau's ledger header includes a window plan number.
- **Troubleshooting**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for date format and skipped-rule guidance.

## FAQ

**Why does a `23:30` to `01:30` window trigger an inverted-time warning?**
`RW-002` compares timestamps literally without assuming midnight rollover. Include full dates in both columns (e.g., `2026-03-10 23:30` and `2026-03-11 01:30`) or disable `RW-002`.

**Why is `RW-005` always skipped?**
Window classification labels vary by railway bureau, so `values` ships empty to avoid false positives until configured in a custom `rulesFile`.

**Does an empty issue list prove the ledger is compliant?**
No. It means only that the rules that executed found no discrepancies; always inspect `skipped` alongside `issues` and complete human dispatch review.

## Ecosystem & Interoperability

`dsh-railway-window` is part of the PerryLink DeepSeek Harness plugin family and pairs with `dsh-site-log-check`, `dsh-safety-brief-check`, and `dsh-hidden-risk-map`. Browse all 99 family plugins in [docs/family.md](docs/family.md).

## Development & License

Install dependencies, build, and run the full check pipeline:

```bash
pnpm install
pnpm run build
pnpm run check
```

Release history is in [CHANGELOG.md](CHANGELOG.md). Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
