# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-railway-window` es un complemento sin conexión para DeepSeek Harness (DSH) que verifica registros de ventanas de mantenimiento ferroviario. Lee la cabecera diaria y las filas de ventanas (JSON / YAML) y aplica 7 reglas sobre alcance o número de orden, cronología inicio/fin, aritmética de duración, duración aprobada frente a solicitada, categorías de ventana, unicidad de `windowNo` y metadatos de cabecera.

![Tarjeta de herramienta dsh-railway-window](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el complemento en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/RW-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `railway_window: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 1`.

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Alcance y cronología (`RW-001`, `RW-002`)**: comprueba que cada fila tenga `workContent` o `permitNo` y que inicio y fin sigan orden cronológico.
- **Aritmética de duración y límite aprobado (`RW-003`, `RW-004`)**: verifica la duración en días (`tolerance: 0.01` días) y que lo aprobado no supere lo solicitado.
- **Categorías, unicidad y cabecera (`RW-005`, `RW-006`, `RW-007`)**: valida categorías configuradas, unicidad de `windowNo` y fecha/oficina ferroviaria en cabecera.
- **Localizadores precisos y transparencia de omisiones**: cada hallazgo informa fila, columna original, `found`/`expected`/`fix`; las reglas no configuradas aparecen en `skipped`.

## Cómo funciona

Lee el registro JSON/YAML local con fallo seguro (fail-closed), carga `rules/railway-window.yaml` o un paquete personalizado, evalúa las 7 reglas con aritmética de reloj de pared y muestra un informe graduado en la tarjeta de DSH.

![Flujo de trabajo dsh-railway-window](docs/assets/dsh-railway-window-flow-v5-light.svg)

## Comandos, herramientas e interfaz

| Herramienta | Entradas principales | Resumen de salida |
| --- | --- | --- |
| `railway_window` | `file` o `material` (uno obligatorio), opcionales `rulesFile`, `only` | `issueCount`, conteo por nivel (`error`/`warn`/`info`), hallazgos con ubicación y lista `skipped` |

Consulta todos los parámetros y reglas en [docs/configuration.md](docs/configuration.md).

## Configuración

Funciona listo para usar. Configura `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (`120000` ms por defecto) para cargar categorías propias (`RW-005`) o desactivar reglas según tus unidades. Ver [docs/configuration.md](docs/configuration.md).

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: Registro en minutos; se omite el cálculo en días
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`; sin conexión a despacho, sin envíos ni edición de archivos.
- **Unidades y cruce de medianoche**: `RW-003` calcula en días; `RW-002` no infiere cruce de medianoche en horas sin fecha (`23:30` a `01:30`).
- **Reloj de pared**: todas las comparaciones operan sin conversión de zona horaria.
- **Seguridad**: consulta [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS y Linux (ESM puro, cero dependencias en ejecución)

## Extensiones y uso avanzado

- **Categorías por oficina ferroviaria**: copia `rules/railway-window.yaml`, completa `RW-005` `values` y cárgalo con `rulesFile`.
- **Cabecera ampliada**: añade `skylightPlanNo` a `RW-007` `fields`.
- **Solución de problemas**: ver [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Preguntas frecuentes

**¿Por qué `23:30` a `01:30` genera aviso de orden invertido?**
`RW-002` compara literalmente sin suponer cruce de medianoche; incluye fechas completas o desactiva la regla.

**¿Por qué `RW-005` aparece siempre en `skipped`?**
Las categorías varían según la administración ferroviaria; `values` viene vacío para evitar falsos positivos.

**¿Una lista `issues` vacía demuestra cumplimiento total?**
No. Revisa siempre `skipped` y realiza la aprobación técnica de despacho y seguridad.

## Ecosistema e interoperabilidad

Parte de la familia de complementos DeepSeek Harness de PerryLink, combinable con `dsh-site-log-check`, `dsh-safety-brief-check` y `dsh-hidden-risk-map`. Catálogo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

Historial en [CHANGELOG.md](CHANGELOG.md). Licencia [Apache-2.0](LICENSE).
