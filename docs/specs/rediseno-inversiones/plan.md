---
slug: rediseno-inversiones
status: planned
fecha: 2026-12-02
---

# Plan técnico: rediseño visual de inversiones (tema claro)

## 1. Resumen técnico

El problema está en los tokens de color del tema claro, definidos en el shell del módulo de inversiones. El fondo de página y las tarjetas casi no contrastan, el borde es demasiado claro y el texto secundario queda pálido. El cambio ajusta esos tokens en el bloque claro del shell, agrega un token de borde para componentes y aplica ese token en tarjetas, paneles y chips de filtro de las pantallas hijas. El tema oscuro no se toca. No hay cambios de datos, de contrato ni de lógica.

Las pantallas hijas (listado, detalle y el simulador de tasa) heredan los tokens por CSS, así que el cambio llega a las tres. El simulador queda cubierto por su propia spec de rediseño.

## 2. Decisiones de diseño

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Tokens nuevos solo en el shell de inversiones | Cambiar tokens globales o en `styles.scss` | Deudas y dashboard definen sus propios tokens. Un cambio global rompería RF-04 de deudas (§11 de la spec). |
| Token nuevo `--border-strong` para tarjetas, paneles y chips, y `--border` queda para divisores | Subir el valor de `--border` | `--border` se usa en otros lugares (separadores internos, bordes de inputs). Subirlo cambiaría más de lo pedido. |
| Valores propuestos: fondo `#e6ebf2`, borde fuerte `#74809a`, texto secundario `#526178`, texto apagado `#5b6b82` | Mantener el fondo y oscurecer solo el borde | Con fondo `#f5f7fa` las tarjetas blancas seguirían en ~1,2 : 1. Bajar el fondo da separación sin volver el borde demasiado fuerte. |
| Modo oscuro: `--border-strong` igual al `--border` actual | Definir un borde nuevo para el oscuro | RF-04 pide que el oscuro no cambie visualmente. Mantener el valor actual lo garantiza. |
| Verificación de contraste con un test que lee los tokens del SCSS | Solo revisión manual | Un test impide que alguien vuelva a bajar un contraste sin darse cuenta. |
| `investments.component.scss` (componente legado) no se toca | Actualizarlo también | No está en las rutas: `investments.routes.ts` usa el shell, el listado y el detalle. Se anota como deuda técnica. |

**Valores de tokens (tema claro, bloque del shell):**

| Token | Actual | Propuesto | Contraste resultante |
|---|---|---|---|
| `--bg-main` | `#f5f7fa` | `#e6ebf2` | — |
| `--border-strong` (nuevo) | — | `#74809a` | 3,31 : 1 frente a `--bg-main` (RF-01, mínimo 3 : 1) |
| `--text-secondary` | `#64748b` | `#526178` | 6,29 : 1 sobre tarjeta, 5,25 : 1 sobre fondo (RF-06) |
| `--text-muted` | `#94a3b8` | `#5b6b82` | 5,43 : 1 sobre tarjeta, 4,53 : 1 sobre fondo (RF-06) |

Contraste de tarjeta frente al fondo: 1,20 : 1 (antes 1,07 : 1). El borde fuerte es el que hace distinguible la tarjeta (RF-01), y la superficie blanca la separa del fondo (RF-02).

## 3. Mapeo a capas

Este cambio es de presentación. No hay capas de dominio, aplicación ni infraestructura.

| Requisito | Implementación |
|---|---|
| RF-01 Borde de tarjetas y paneles ≥ 3 : 1 | Shell: token `--border-strong` en tema claro. Listado y detalle lo aplican a tarjetas y paneles. |
| RF-02 Superficie distinguible del fondo | Shell: `--bg-main` más oscuro. Tarjetas siguen con `--bg-card` blanco. |
| RF-03 Bloques anidados | Detalle: cifras resumen (`hero-stat`) con borde `--border-strong`. |
| RF-04 Tema oscuro sin cambios | Bloque `.dark` del shell no cambia; `--border-strong` oscuro = valor actual de `--border`. |
| RF-05 Estados de controles | Listado: chip activo con borde fuerte y relleno tintado; hover y `:focus-visible` en tarjetas y chips. |
| RF-06 Texto informativo ≥ 4,5 : 1 | Shell: `--text-secondary` y `--text-muted` nuevos valores. |
| RF-07 Sin cambios de comportamiento | Ningún cambio en TypeScript de comportamiento ni en plantillas. |

## 4. Archivos

| Acción | Ruta | Propósito |
|---|---|---|
| Modificar | `src/app/features/investments/investments-shell.component.scss` | Tokens claros: `--bg-main`, `--border-strong` (nuevo), `--text-secondary`, `--text-muted`. Token oscuro `--border-strong` igual al `--border` oscuro. |
| Modificar | `src/app/features/investments/investment-list/investment-list.component.scss` | Tarjeta de inversión con `--border-strong`; chips de filtro con estado activo, hover y foco visibles. |
| Modificar | `src/app/features/investments/investment-detail/investment-detail.component.scss` | Paneles y `hero-stat` con `--border-strong`; foco visible en controles; superficie de modales distinguible. |
| Crear | `src/app/features/investments/investments-theme.contrast.spec.ts` | Test que lee el bloque de tokens del shell y verifica contraste (RF-01, RF-06) y valores oscuros sin cambio (RF-04). |

**No se modifica:** `app.config.ts`, rutas, ports, adaptadores, use cases, componentes (TypeScript y plantilla), ni `investments.component.scss`.

## 5. Estado y signals

No hay estado nuevo ni cambios de signals.

## 6. Rutas y providers

Sin cambios.

## 7. Plan de pruebas

| CA | Tipo | Archivo / verificación | Caso |
|---|---|---|---|
| CA-01 | Test de tokens | `investments-theme.contrast.spec.ts` | `should keep the strong border at 3 to 1 or more against the page background in light theme` |
| CA-01 | Manual | Capturas del listado con datos | Tarjetas separadas del fondo a simple vista |
| CA-02 | Test de tokens | `investments-theme.contrast.spec.ts` | Mismo caso: los paneles usan el mismo token |
| CA-02 | Manual | Capturas del detalle | Paneles de rendimiento, aportes e historial separados |
| CA-03 | Manual | Capturas del detalle | Cifra resumen dentro de su panel con borde propio |
| CA-04 | Manual | Capturas del listado con filtro activo | Chip activo distinguible del inactivo |
| CA-05 | Test de estilos | `investments-theme.contrast.spec.ts` | `should define a focus-visible style for interactive cards and chips` (lee los SCSS de listado y detalle) |
| CA-05 | Manual | Navegación con teclado | Foco y hover visibles |
| CA-06 | Test de tokens | `investments-theme.contrast.spec.ts` | `should keep informative text at 4.5 to 1 or more on card and page in light theme` |
| CA-07 | Test de tokens | `investments-theme.contrast.spec.ts` | `should keep the dark theme tokens unchanged` (compara con los valores actuales) |
| CA-07 | Manual | Capturas antes y después en oscuro | Sin diferencias |
| CA-08 | Suite existente | `npm test -- --watch=false` | Los tests de listado, detalle y servicios de inversiones siguen en verde |

**Herramientas:**
- El test de tokens lee el SCSS del shell con `fs`, toma el bloque del tema claro (antes de `&.dark`) y el bloque oscuro, y calcula el contraste WCAG con una función pura dentro del mismo archivo de test.
- Los tests de estilos buscan la regla `:focus-visible` en los SCSS de listado y detalle. Son comprobaciones de presencia, no de apariencia; la apariencia se verifica a mano (CA-05, CA-01 a CA-04).

## 8. Impacto en documentación

Para `sdd-verify`, actualizar en `.github/copilot-instructions.md`:
- **Variables CSS, tema claro**: los nuevos valores de `--bg-main`, `--text-secondary`, `--text-muted` y el token nuevo `--border-strong`. La sección actual muestra los valores del dashboard, así que aclarar que el módulo de inversiones tiene sus propios valores.
- **Deuda técnica**: `investments.component.scss` y `investments.component.ts` no están en las rutas; anotar que son legado.

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| El cambio de token alcanza al simulador de tasa, que es hijo del shell. | Es intencional y está cubierto por `rediseno-simulacion-tasa-inversion`. Su CA-10 usa los mismos umbrales. Verificar ambas pantallas juntas en la revisión manual. |
| El service worker sirve el CSS anterior, como ya pasó con el simulador. | Antes de verificar: desregistrar el service worker o usar ventana de incógnito. |
| Un borde de 3 : 1 puede verse pesado. | Los valores son propuestos; si el resultado visual es demasiado fuerte, el ajuste se hace en el token y el test de contraste sigue protegiendo el mínimo. |
| Los valores de tokens dependen del bloque actual del shell; si alguien lo edita, el test puede fallar sin motivo aparente. | El test imprime el token y el ratio que falla. |
| SSR. La app se despliega en CSR (Azure SWA). | Sin riesgo. |

## 10. Orden sugerido de construcción

1. **Test de tokens (rojo):** crear `investments-theme.contrast.spec.ts`. Debe fallar con los valores actuales (contrastes 1,07 y 1,15 : 1, y textos 2,56 : 1).
2. **Shell (verde):** cambiar tokens claros y agregar `--border-strong` con su valor oscuro.
3. **Listado:** tarjetas, chips, hover y foco.
4. **Detalle:** paneles, `hero-stat`, modales y foco.
5. **Verificación:** suite completa, build de producción y revisión manual de CA-01 a CA-07 en claro y oscuro.
