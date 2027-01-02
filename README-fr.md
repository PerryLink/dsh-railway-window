# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-railway-window` est un plugin hors ligne pour DeepSeek Harness (DSH) qui vérifie les registres de fenêtres de travaux ferroviaires. Il lit un en-tête quotidien et des lignes de fenêtres (JSON / YAML) puis contrôle 7 règles : nature des travaux ou numéro d'ordre, chronologie début/fin, arithmétique de durée, durée approuvée vs demandée, catégories de fenêtre, unicité de `windowNo` et métadonnées d'en-tête.

![Carte outil dsh-railway-window](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. Exécutez l'exemple intégré (`samples/quickstart/input/RW-001-unsafe.json`) :

```bash
node samples/quickstart/run.mjs
```

Sortie attendue : `railway_window: 1 issue(s) — error 0, warn 1, info 0` et `skipped: 1`.

![Capture démarrage rapide](docs/assets/quickstart.png)

## Capacités clés

- **Périmètre et chronologie (`RW-001`, `RW-002`)** : garantit `workContent` ou `permitNo` et vérifie l'ordre chronologique début/fin.
- **Arithmétique de durée et plafond approuvé (`RW-003`, `RW-004`)** : vérifie l'écart en jours (`tolerance: 0.01` jour) et que la durée approuvée ne dépasse pas la demande.
- **Catégories, unicité et en-tête (`RW-005`, `RW-006`, `RW-007`)** : contrôle les catégories configurées, l'unicité de `windowNo` et date/direction en en-tête.
- **Localisation précise et transparence des omissions** : indique ligne, colonne d'origine, `found`/`expected`/`fix` ; les règles non configurées figurent dans `skipped`.

## Fonctionnement

Lit le registre JSON/YAML local en mode fail-closed, charge `rules/railway-window.yaml` ou un jeu personnalisé, exécute les 7 règles en heure locale d'horloge murale et affiche le rapport dans la carte outil DSH.

![Flux de travail dsh-railway-window](docs/assets/dsh-railway-window-flow-v5-light.svg)

## Commandes, outils et interface

| Outil | Entrées clés | Résumé de sortie |
| --- | --- | --- |
| `railway_window` | `file` ou `material` (un requis), `rulesFile` et `only` en option | `issueCount`, décompte par niveau (`error`/`warn`/`info`), anomalies localisées et liste `skipped` |

Voir [docs/configuration.md](docs/configuration.md) pour le détail complet.

## Configuration

Prêt à l'emploi. Utilisez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (`120000` ms par défaut) pour définir vos catégories (`RW-005`) ou désactiver une règle d'unité. Voir [docs/configuration.md](docs/configuration.md).

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: Registre en minutes ; contrôle journalier ignoré
```

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` ; aucune connexion d'exploitation ni écriture disque.
- **Unités et passage de minuit** : `RW-003` calcule en jours ; `RW-002` n'infère pas le passage de minuit sans date (`23:30` à `01:30`).
- **Horloge murale** : aucune conversion de fuseau horaire.
- **Sécurité** : voir [SECURITY.md](SECURITY.md).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Plateformes** : Windows, macOS, Linux (ESM pur, zéro dépendance runtime)

## Extensions et usage avancé

- **Catégories par direction ferroviaire** : copiez `rules/railway-window.yaml`, renseignez `RW-005` `values` et chargez via `rulesFile`.
- **En-tête étendu** : ajoutez `skylightPlanNo` à `RW-007` `fields`.
- **Dépannage** : voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Questions fréquentes

**Pourquoi `23:30` à `01:30` déclenche-t-il un avertissement d'ordre inversé ?**
`RW-002` compare littéralement sans supposer le passage de minuit ; incluez les dates complètes ou désactivez la règle.

**Pourquoi `RW-005` est-il toujours dans `skipped` ?**
Les libellés varient selon chaque direction ; `values` est livré vide pour éviter les faux positifs.

**Une liste `issues` vide garantit-elle la conformité totale ?**
Non. Vérifiez toujours `skipped` et effectuez la validation humaine d'exploitation et de sécurité.

## Écosystème et interopérabilité

Membre de la famille de plugins DeepSeek Harness PerryLink, complémentaire de `dsh-site-log-check`, `dsh-safety-brief-check` et `dsh-hidden-risk-map`. Catalogue dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

Historique dans [CHANGELOG.md](CHANGELOG.md). Licence [Apache-2.0](LICENSE).
