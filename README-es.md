# dsh-railway-window

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,077** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-railway-window); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-railway-window` es un plugin de verificación sin conexión para DeepSeek Harness (DSH) que revisa libros de ventanas de mantenimiento ferroviario. A partir de un encabezado diario y una fila por ventana (JSON / YAML), evalúa 7 reglas que cubren descripciones de obra o números de orden de despacho, cronología inicio/fin, aritmética de duración, duración aprobada frente a solicitada, categorías de ventana, unicidad de números de ventana y metadatos del encabezado.

> **Aviso de normas y alcance**: Las reglas toman como referencia las *Medidas de Gestión de Seguridad en Obras de Líneas Ferroviarias en Operación* de China y los procedimientos regionales de ventanas ferroviarias. Al no haberse recuperado los textos literales de los artículos durante la verificación, el `excerpt` de cada regla declara explícitamente esta brecha y las severidades se limitan a `warn` e `info`. No se codifica ninguna taxonomía de ventanas (`RW-005` viene vacía y permanece en `skipped` hasta configurarse), no se asume un tope de reducción de duración aprobada y no se infieren cruces de medianoche en pares horarios sin fecha. Los hallazgos señalan únicamente discrepancias internas del libro y nunca determinan cumplimiento normativo ni aprobación de seguridad ferroviaria.

![dsh-railway-window tool card screenshot](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el plugin en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/RW-001-unsafe.json`) en el chat o ejecuta el script local de verificación:

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `railway_window: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 1`.

![Quickstart verification output](docs/assets/quickstart.png)

## Capacidades principales

- **Alcance de obra y orden temporal (`RW-001`, `RW-002`)**: garantiza que cada ventana registre al menos `workContent` o `permitNo` y verifica que las marcas de inicio y fin se analicen en orden cronológico.
- **Aritmética de duración y límites de aprobación (`RW-003`, `RW-004`)**: comprueba la duración registrada frente al intervalo inicio-fin en días (`tolerance: 0.01` días) y señala duraciones aprobadas que superen las solicitadas.
- **Taxonomía regional, unicidad y encabezado (`RW-005`, `RW-006`, `RW-007`)**: valida tipos de ventana contra tu lista configurada `values`, exige valores `windowNo` únicos y comprueba las declaraciones `date` y `bureau` del encabezado.
- **Localizadores precisos y transparencia de omisiones**: cada hallazgo informa número de fila, nombre original de columna, `found`, `expected` y `fix`, mientras que las reglas no configuradas o inaplicables figuran en `skipped`.

## Cómo funciona

El plugin lee un libro local JSON/YAML de ventanas de mantenimiento (exigiendo al menos uno de `windowNo`, `startAt`, `endAt` o `workContent` para fallar de forma segura ante entradas inválidas), carga `rules/railway-window.yaml` o un paquete personalizado, evalúa las 7 reglas con aritmética de reloj local y devuelve un informe clasificado a la tarjeta de herramienta de DSH.

![dsh-railway-window workflow diagram](docs/assets/dsh-railway-window-flow-v5-light.svg)

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura en DeepSeek Harness y muestra los hallazgos estructurados en la tarjeta:

| Herramienta | Entradas | Resumen de salida |
|---|---|---|
| `railway_window` | `file` o `material` (uno obligatorio), `rulesFile` y `only` opcionales | `issueCount`, conteos por severidad (`error` / `warn` / `info`), hallazgos con localizadores y lista `skipped` |

Consulta [docs/configuration.md](docs/configuration.md) para definiciones completas de parámetros y el catálogo de 7 reglas.

## Configuración

Las comprobaciones principales funcionan de inmediato. Configura `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (predeterminado `120000` ms) para aportar tipos regionales de ventana (`RW-005`) o desactivar reglas que no coincidan con tus convenciones:

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: El libro registra la duración en minutos; se omite la comprobación en días
```

Todas las opciones de configuración y parámetros de reglas se documentan en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: declara `network: false`, `writes: []` y `external: []`: sin conexión a sistemas de despacho, sin cargas y sin modificaciones de archivos.
- **Restricciones de unidad y medianoche**: `RW-003` espera duraciones en días (los libros en minutos difieren por un factor de 1440×; reasigna `daysField` o desactiva `RW-003`). `RW-002` no infiere cruce de medianoche en pares horarios sin fecha como `23:30` a `01:30`.
- **Aritmética de hora local**: todas las comprobaciones operan sobre las cadenas de entrada como hora local sin conversión de zona horaria.
- **Política de seguridad**: informa problemas de seguridad mediante [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, cero dependencias en ejecución)

## Extensiones y uso avanzado

- **Tipos de ventana por dirección ferroviaria**: copia `rules/railway-window.yaml`, rellena `values` en `RW-005` y cárgalo mediante `rulesFile`.
- **Comprobaciones ampliadas de encabezado**: añade `skylightPlanNo` al arreglo `fields` de `RW-007` si el encabezado incluye número de plan de ventana.
- **Solución de problemas**: consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para formatos de fecha y reglas omitidas.

## FAQ

**¿Por qué una ventana de `23:30` a `01:30` genera una advertencia de tiempo invertido?**
`RW-002` compara marcas de tiempo literalmente sin asumir cruce de medianoche. Incluye fechas completas en ambas columnas (ej. `2026-03-10 23:30` y `2026-03-11 01:30`) o desactiva `RW-002`.

**¿Por qué `RW-005` siempre aparece omitida?**
Las clasificaciones de ventana varían según la oficina ferroviaria, por lo que `values` viene vacío para evitar falsos positivos hasta configurarlo en un `rulesFile` personalizado.

**¿Una lista vacía de problemas demuestra que el libro cumple con la normativa?**
No. Solo significa que las reglas ejecutadas no encontraron discrepancias; revisa siempre `skipped` junto con `issues` y completa la revisión humana de despacho.

## Ecosistema e interoperabilidad

`dsh-railway-window` forma parte de la familia de plugins PerryLink DeepSeek Harness y se combina con `dsh-site-log-check`, `dsh-safety-brief-check` y `dsh-hidden-risk-map`. Explora los 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Instala dependencias, compila y ejecuta toda la canalización de verificación:

```bash
pnpm install
pnpm run build
pnpm run check
```

El historial de versiones está en [CHANGELOG.md](CHANGELOG.md). Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
