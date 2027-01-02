# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-railway-window` é um plugin offline para DeepSeek Harness (DSH) que audita registros de janelas de manutenção ferroviária. Lê cabeçalho diário e linhas de janelas (JSON / YAML) e avalia 7 regras sobre escopo ou número de ordem, cronologia início/fim, aritmética de duração, duração aprovada vs. solicitada, categorias de janela, unicidade de `windowNo` e metadados do cabeçalho.

![Cartão de ferramenta dsh-railway-window](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. Execute a amostra incluída (`samples/quickstart/input/RW-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `railway_window: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 1`.

![Captura de início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Escopo e cronologia (`RW-001`, `RW-002`)**: garante `workContent` ou `permitNo` por linha e verifica ordem cronológica entre início e fim.
- **Aritmética de duração e teto aprovado (`RW-003`, `RW-004`)**: confere duração em dias (`tolerance: 0.01` dia) e garante que a duração aprovada não exceda a solicitada.
- **Categorias, unicidade e cabeçalho (`RW-005`, `RW-006`, `RW-007`)**: valida categorias configuradas, unicidade de `windowNo` e data/superintendência no cabeçalho.
- **Localizadores claros e pulos transparentes**: informa linha, coluna original, `found`/`expected`/`fix`; regras sem configuração aparecem em `skipped`.

## Como funciona

Lê o registro JSON/YAML local em modo fail-closed, carrega `rules/railway-window.yaml` ou pacote customizado, executa as 7 regras por relógio de parede e exibe o relatório graduado no cartão DSH.

![Fluxo de trabalho dsh-railway-window](docs/assets/dsh-railway-window-flow-v5-light.svg)

## Comandos, ferramentas e interface

| Ferramenta | Entradas principais | Resumo de saída |
| --- | --- | --- |
| `railway_window` | `file` ou `material` (um obrigatório), opcionais `rulesFile`, `only` | `issueCount`, contagem por nível (`error`/`warn`/`info`), achados com localização e lista `skipped` |

Veja detalhes completos em [docs/configuration.md](docs/configuration.md).

## Configuração

Pronto para uso. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) para definir categorias próprias (`RW-005`) ou desativar regras incompatíveis com suas unidades. Ver [docs/configuration.md](docs/configuration.md).

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: Registro em minutos; pulando verificação em dias
```

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`; sem conexão de despacho, uploads ou edição de arquivos.
- **Unidade e virada de meia-noite**: `RW-003` usa dias; `RW-002` não infere virada de meia-noite em horários sem data (`23:30` a `01:30`).
- **Relógio de parede**: comparações sem conversão de fuso horário.
- **Segurança**: consulte [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo padrão PTC do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS e Linux (ESM puro, zero dependências de runtime)

## Extensões e uso avançado

- **Categorias por superintendência**: copie `rules/railway-window.yaml`, preencha `RW-005` `values` e carregue via `rulesFile`.
- **Cabeçalho estendido**: adicione `skylightPlanNo` em `RW-007` `fields`.
- **Solução de problemas**: veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Perguntas frequentes

**Por que `23:30` até `01:30` gera alerta de ordem invertida?**
`RW-002` compara literalmente sem presumir virada de dia; inclua datas completas ou desative a regra.

**Por que `RW-005` fica sempre em `skipped`?**
Os nomes de categoria variam entre regionais; `values` vem vazio para evitar falsos positivos.

**Uma lista `issues` vazia comprova conformidade total?**
Não. Confira também `skipped` e realize a revisão formal de despacho e segurança.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink, combinável com `dsh-site-log-check`, `dsh-safety-brief-check` e `dsh-hidden-risk-map`. Catálogo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

Histórico em [CHANGELOG.md](CHANGELOG.md). Licença [Apache-2.0](LICENSE).
