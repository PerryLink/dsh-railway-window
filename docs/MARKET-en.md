# Railway Work Window Check (dsh-railway-window)

**Row-by-row audit for railway construction maintenance-window ledgers: work scope and permit IDs, start/end chronology, duration math, approval bounds, and unique window numbers** — an offline, read-only DeepSeek Harness plugin for rail dispatch and safety reviewers.

## Why dsh-railway-window

- **Seven targeted rules (`RW-001`–`RW-007`)**: Checks work content or dispatch permit IDs, start/end timestamp chronology, day-based duration arithmetic (`tolerance: 0.01` days), approved-vs-applied duration caps, configurable bureau window categories (`RW-005`), unique `windowNo` values, and header date/bureau metadata.
- **Transparent skipping & honest evidence caps**: Severities are capped at `warn`/`info` without fabricated statutory citations; `RW-005` ships empty (`skipped`) until configured for your bureau via `rulesFile`.
- **Strictly offline & read-only**: Declares `network: false`, `writes: []`, and `external: []`—zero dispatch system links, zero uploads, and zero file edits.

## Ideal Use Cases

- Pre-submission screening of daily JSON/YAML railway maintenance-window ledgers for inverted timestamps, math mismatches, or duplicate window numbers.
- Bureau-specific customization of window categories (`RW-005`) and extended header fields (`RW-007`) via `rulesFile`.

## Quick Try

```bash
dsh plugin --profile <name> add dsh-railway-window
node samples/quickstart/run.mjs
```

Try this prompt right after install:

> Run `railway_window` on `samples/quickstart/input/RW-001-unsafe.json` to check window chronology, duration math, and approval caps.

## Security & Scope

- Surfaces internal ledger discrepancies only and never determines regulatory compliance or rail safety approval; does not infer midnight rollover on date-less time pairs.
- Compatible with DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) and Node.js `^24.22.3 || >=26.13.1`. Licensed under `Apache-2.0`.
