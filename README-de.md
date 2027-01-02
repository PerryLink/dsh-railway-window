# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-railway-window` ist ein Offline-Prüfplugin für DeepSeek Harness (DSH) für Sperrpausen- und Bauzeitfenster-Register im Bahnbetrieb. Es liest Tages-Header und Fensterzeilen (JSON / YAML) und prüft 7 Regeln zu Arbeitsinhalt/Befehlsnummer, Start-/Endreihenfolge, Dauer-Arithmetik, genehmigter vs. beantragter Dauer, Fensterkategorien, eindeutiger `windowNo` und Header-Metadaten.

![dsh-railway-window Tool-Karte](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DeepSeek Harness installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/RW-001-unsafe.json`) ausführen:

```bash
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `railway_window: 1 issue(s) — error 0, warn 1, info 0` und `skipped: 1`.

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Arbeitsumfang & Chronologie (`RW-001`, `RW-002`)**: stellt `workContent` oder `permitNo` sicher und prüft die zeitliche Abfolge von Start und Ende.
- **Dauer-Arithmetik & Genehmigungsgrenze (`RW-003`, `RW-004`)**: prüft Tagesdauer (`tolerance: 0.01` Tage) und dass genehmigte Zeiten nicht über dem Antrag liegen.
- **Kategorien, Eindeutigkeit & Header (`RW-005`, `RW-006`, `RW-007`)**: prüft konfigurierte Kategorien, eindeutige `windowNo` sowie Datum und Bahndirektion im Header.
- **Klare Lokalisierung & Skip-Transparenz**: meldet Zeile, Originalspalte, `found`/`expected`/`fix`; unkonfigurierte Regeln stehen unter `skipped`.

## Funktionsweise

Liest lokale JSON/YAML-Register fail-closed ein, lädt `rules/railway-window.yaml` oder eigene Regeln, wertet alle 7 Regeln nach Wanduhrzeit aus und liefert eine strukturierte DSH-Tool-Karte.

![dsh-railway-window Ablauf](docs/assets/dsh-railway-window-flow-v5-light.svg)

## Befehle, Tools und Oberfläche

| Tool | Eingaben | Ausgabeübersicht |
| --- | --- | --- |
| `railway_window` | `file` oder `material` (eines erforderlich), optional `rulesFile`, `only` | `issueCount`, Schweregrad-Zähler (`error`/`warn`/`info`), Befunde mit Position und `skipped`-Liste |

Details finden Sie in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Sofort einsatzbereit. Über `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000` ms) lassen sich eigene Kategorien (`RW-005`) aktivieren oder abweichende Einheitenregeln deaktivieren. Siehe [docs/configuration.md](docs/configuration.md).

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: Register nutzt Minuten; Tagesarithmetik übersprungen
```

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline & nur lesend**: `network: false`, `writes: []`, `external: []` – keine Leitstellenanbindung, keine Uploads, keine Dateischreibzugriffe.
- **Einheiten & Mitternachtsgrenze**: `RW-003` rechnet in Tagen; `RW-002` leitet bei datumlosen Zeiten (`23:30` bis `01:30`) keinen Tageswechsel ab.
- **Wanduhr-Arithmetik**: alle Zeitvergleiche erfolgen ohne Zeitzonenumrechnung.
- **Sicherheit**: siehe [SECURITY.md](SECURITY.md).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Plattformen**: Windows, macOS, Linux (reines ESM, keine Laufzeitabhängigkeiten)

## Erweiterungen und fortgeschrittene Nutzung

- **Direktionsspezifische Kategorien**: `rules/railway-window.yaml` kopieren, `RW-005` `values` füllen und über `rulesFile` laden.
- **Erweiterter Header**: `skylightPlanNo` in `RW-007` `fields` ergänzen.
- **Fehlerbehebung**: siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Häufige Fragen

**Warum löst `23:30` bis `01:30` eine Zeitumkehr-Warnung aus?**
`RW-002` vergleicht wörtlich ohne Mitternachtsannahme; geben Sie vollständige Daten an oder deaktivieren Sie die Regel.

**Warum bleibt `RW-005` immer in `skipped`?**
Kategorien variieren je Bahndirektion; `values` wird leer ausgeliefert, um Fehlalarme zu vermeiden.

**Beweist eine leere `issues`-Liste vollständige Konformität?**
Nein. Prüfen Sie stets auch `skipped` und schließen Sie die fachliche Betriebs- und Sicherheitsprüfung ab.

## Ökosystem und Interoperabilität

Teil der PerryLink-DeepSeek-Harness-Pluginfamilie, kombinierbar mit `dsh-site-log-check`, `dsh-safety-brief-check` und `dsh-hidden-risk-map`. Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

Verlauf in [CHANGELOG.md](CHANGELOG.md). Lizenz [Apache-2.0](LICENSE).
