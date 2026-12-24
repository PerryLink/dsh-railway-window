# dsh-railway-window

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,077** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-railway-window); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-railway-window` é um plugin de verificação offline para DeepSeek Harness (DSH) que checa livros de janelas de manutenção ferroviária. Lendo um cabeçalho diário e uma linha por janela (JSON / YAML), avalia 7 regras cobrindo descrições de serviço ou números de ordem de despacho, cronologia início/fim, aritmética de duração, duração aprovada vs. solicitada, categorias de janela, unicidade de números de janela e metadados do cabeçalho.

> **Aviso de normas e limites**: As regras referenciam as *Medidas de Gestão de Segurança em Obras de Linhas Ferroviárias em Operação* da China e procedimentos regionais de janelas ferroviárias. Como os textos literais não foram obtidos durante a verificação, o `excerpt` de cada regra declara explicitamente a lacuna e as severidades são limitadas a `warn` e `info`. Nenhuma taxonomia de janela é embutida (`RW-005` vem vazia e permanece em `skipped` até ser configurada), nenhum limite de redução na aprovação é presumido e viradas de meia-noite sem data explícita não são inferidas. Os achados apontam apenas discrepâncias internas do livro e nunca determinam conformidade regulatória ou aprovação de segurança ferroviária.

![dsh-railway-window tool card screenshot](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. Execute o exemplo incluído (`samples/quickstart/input/RW-001-unsafe.json`) no chat ou rode o script local de verificação:

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `railway_window: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 1`.

![Quickstart verification output](docs/assets/quickstart.png)

## Principais recursos

- **Escopo de serviço e ordem temporal (`RW-001`, `RW-002`)**: garante que cada janela registre ao menos `workContent` ou `permitNo` e verifica se os horários de início e término estão em ordem cronológica.
- **Aritmética de duração e limites de aprovação (`RW-003`, `RW-004`)**: checa a duração registrada contra o intervalo início-fim em dias (`tolerance: 0.01` dias) e sinaliza durações aprovadas maiores que as solicitadas.
- **Taxonomia regional, unicidade e cabeçalho (`RW-005`, `RW-006`, `RW-007`)**: valida tipos de janela contra sua lista configurada `values`, impõe `windowNo` únicos e verifica declarações de `date` e `bureau` no cabeçalho.
- **Localizadores precisos e transparência de omissões**: cada achado traz número da linha, nome original da coluna, `found`, `expected` e `fix`, enquanto regras não configuradas ou inaplicáveis aparecem em `skipped`.

## Como funciona

O plugin lê um livro local JSON/YAML de janelas de manutenção (exigindo ao menos um entre `windowNo`, `startAt`, `endAt` ou `workContent` para falhar com segurança em entradas inválidas), carrega `rules/railway-window.yaml` ou um pacote personalizado, avalia as 7 regras em horário local e retorna um relatório classificado ao cartão de ferramenta do DSH.

![dsh-railway-window workflow diagram](docs/assets/dsh-railway-window-flow-v5-light.svg)

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura no DeepSeek Harness e exibe achados estruturados no cartão:

| Ferramenta | Entradas | Resumo de saída |
|---|---|---|
| `railway_window` | `file` ou `material` (um obrigatório), `rulesFile` e `only` opcionais | `issueCount`, contagens por severidade (`error` / `warn` / `info`), achados com localizadores e lista `skipped` |

Veja [docs/configuration.md](docs/configuration.md) para definições completas de parâmetros e catálogo das 7 regras.

## Configuração

As verificações centrais funcionam prontamente. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) para fornecer tipos regionais de janela (`RW-005`) ou desativar regras incompatíveis com suas convenções:

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: Livro registra duração em minutos; ignorando checagem em dias
```

Todas as opções de configuração e parâmetros de regra estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: declara `network: false`, `writes: []` e `external: []` — sem conexão a sistemas de despacho, sem envios e sem alterações de arquivos.
- **Restrições de unidade e meia-noite**: `RW-003` espera durações em dias (livros em minutos diferem por 1440×; remapeie `daysField` ou desative `RW-003`). `RW-002` não infere virada de meia-noite em pares sem data como `23:30` a `01:30`.
- **Aritmética de horário local**: todas as comparações usam as strings como horário local sem conversão de fuso.
- **Política de segurança**: relate questões de segurança via [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, zero dependências de execução)

## Extensões e uso avançado

- **Tipos de janela por diretoria ferroviária**: copie `rules/railway-window.yaml`, preencha `values` em `RW-005` e carregue via `rulesFile`.
- **Checagens estendidas de cabeçalho**: adicione `skylightPlanNo` ao array `fields` de `RW-007` caso o cabeçalho registre número de plano de janela.
- **Solução de problemas**: consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para formatos de data e regras ignoradas.

## FAQ

**Por que uma janela de `23:30` a `01:30` gera aviso de horário invertido?**
`RW-002` compara horários literalmente sem presumir virada de meia-noite. Informe datas completas em ambas as colunas (ex.: `2026-03-10 23:30` e `2026-03-11 01:30`) ou desative `RW-002`.

**Por que `RW-005` sempre aparece ignorada?**
As classificações de janela variam por diretoria ferroviária, então `values` vem vazio para evitar falsos positivos até ser configurado em um `rulesFile` personalizado.

**Uma lista vazia de problemas prova que o livro está em conformidade?**
Não. Indica apenas que as regras executadas não encontraram discrepâncias; revise sempre `skipped` junto com `issues` e conclua a revisão humana de despacho.

## Ecossistema e interoperabilidade

`dsh-railway-window` faz parte da família de plugins PerryLink DeepSeek Harness e combina com `dsh-site-log-check`, `dsh-safety-brief-check` e `dsh-hidden-risk-map`. Veja os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Instale dependências, compile e execute todo o pipeline de verificação:

```bash
pnpm install
pnpm run build
pnpm run check
```

Histórico de versões em [CHANGELOG.md](CHANGELOG.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
