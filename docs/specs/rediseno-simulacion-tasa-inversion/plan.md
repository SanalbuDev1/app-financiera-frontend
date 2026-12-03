---
slug: rediseno-simulacion-tasa-inversion
status: planned
fecha: 2026-12-02
---

# Plan técnico: rediseño visual de la simulación de tasa requerida

## 1. Resumen técnico

La pantalla ya funciona y su lógica no cambia. El problema visual tiene dos causas. Primera: `.form-field`, `.btn` y `.page-header` están definidos dentro de otras pantallas, así que aquí no tienen estilo. Segunda: la pantalla usa un solo bloque de contenido centrado sin jerarquía. El cambio agrega estilos propios al componente (no globales), reorganiza la plantilla en dos columnas con un encabezado con enlace de vuelta, y añade un texto de guía en la columna de resultado. Los colores salen solo de tokens del shell, así que el tema claro y oscuro funcionan igual.

## 2. Decisiones de diseño

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Estilos del componente dentro de su propio SCSS, con los mismos nombres de clase (`form-field`, `btn`, `page-header`) | Hoja global compartida importada desde `styles.scss` | Una hoja global afectaría deudas, dashboard y listado (rompe §11 de la spec). Duplicar unas pocas reglas es más seguro que tocar estilos compartidos. |
| Dos columnas con un contenedor de grilla, colapsa a una columna bajo 900 px | Layout de una columna con tarjetas más anchas | La spec pide formulario a la izquierda y resultado con guardado a la derecha en escritorio (RF-03). |
| Texto de guía visible solo mientras no hay resultado, con una condición en la plantilla | Estado nuevo en el componente | No hay estado que guardar: basta con mirar si existe resultado. Evita signals sin necesidad. |
| Enlace "Volver a inversiones" con `routerLink` en el encabezado | Botón con `Router.navigate` en el componente | `routerLink` ya está importado en el componente y da un enlace real con foco y teclado. |
| Colores solo con tokens del shell, sin valores fijos | Colores propios para el simulador | Convención del proyecto y requisito RF-11. |

## 3. Mapeo a capas

Cambio de presentación. No hay dominio, aplicación ni infraestructura.

| Requisito | Implementación |
|---|---|
| RF-01 Mismo lenguaje visual | Estilos locales que replican encabezado, tarjetas, etiquetas en mayúsculas y botones primario y secundario del módulo. |
| RF-02 Campos con etiqueta visible, ancho completo, foco visible, 44 px | Estilos de `.form-field` y de inputs, select y textarea con `:focus-visible` y altura mínima. |
| RF-03 Dos columnas en escritorio, una columna bajo 900 px | Contenedor de grilla con dos columnas y regla de media consulta a 900 px. |
| RF-04 Tasa como dato principal | Estilo de la cifra de tasa más grande que el resto de métricas. |
| RF-05 Estados con presentación propia | Bloques de error, advertencia y éxito con borde y color de token distintos. |
| RF-06 Botones con jerarquía | Botón "Calcular" con ancho automático; acciones de guardado alineadas a la derecha, "Cancelar" secundario y "Guardar" primario. |
| RF-07 Sección de guardado separada | Sección con borde propio dentro de la columna de resultado, visible solo con resultado vigente (ya es así en la plantilla). |
| RF-08 Texto de guía | Bloque en la columna de resultado visible solo cuando no hay resultado. |
| RF-09 Sin cambios de comportamiento | Ningún cambio en la clase TypeScript salvo el import que ya existe. |
| RF-10 Enlace "Volver a inversiones" | `routerLink` a `/investments` en el encabezado. |
| RF-11 Colores del tema | Solo `var(--…)` del shell. Sin valores hexadecimales en el SCSS del componente. |
| RF-12 Orden de tabulación y foco | Orden del DOM de arriba abajo; `:focus-visible` en campos, botones y enlaces. |

## 4. Archivos

| Acción | Ruta | Propósito |
|---|---|---|
| Modificar | `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.scss` | Estilos de encabezado, campos, botones, notificaciones, columnas, tarjetas de resultado, sección de guardado, foco y media consultas. |
| Modificar | `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.html` | Encabezado con enlace de vuelta; contenedor de dos columnas; texto de guía; sección de guardado en la columna de resultado. Mismos textos de validación y de estado. |
| Modificar | `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.spec.ts` | Agregar pruebas de texto de guía (CA-04) y de enlace de vuelta (CA-12). |
| Crear | `src/app/features/investments/required-rate-simulator/required-rate-simulator.style.spec.ts` | Test que comprueba que el SCSS del componente no tiene colores hexadecimales ni `rgb()` fijos (RF-11) y que define `:focus-visible` (RF-12). |

**No se modifica:** TypeScript del componente, casos de uso, adaptador, rutas, port, modelos, `app.config.ts`, ni los estilos del shell (los cubre `rediseno-inversiones`).

## 5. Estado y signals

Sin cambios. La condición del texto de guía usa el signal `result` que ya existe.

## 6. Rutas y providers

Sin cambios.

## 7. Plan de pruebas

| CA | Tipo | Archivo | Caso (`it`) |
|---|---|---|---|
| CA-01 | Manual | Navegador a 1280 px | Formulario a la izquierda, columna de resultado a la derecha |
| CA-02 | Manual | Navegador a 360 px | Una sola columna, sin desplazamiento horizontal |
| CA-03 | Manual | Resultado vigente | La tasa es la cifra más grande de la tarjeta |
| CA-04 | Unit (TestBed) | `required-rate-simulator.component.spec.ts` | `should show the guide text in the result column before any calculation` |
| CA-05 | Unit (existente) + manual | Spec existente | Estado "Calculando…" sin cambio de lógica; el indicador y la posición de campos se verifican a mano |
| CA-06 | Unit (existente) | Spec existente | El bloque de error mantiene los datos (ya cubierto) |
| CA-07 | Unit (existente) + manual | Spec existente | Estado desactualizado con botón de guardado sin apariencia activa |
| CA-08 | Manual | Navegador | Sección de guardado separada, "Cancelar" y "Guardar" alineados a la derecha |
| CA-09 | Unit (existente) + manual | Spec existente | Bloque de confirmación con enlace |
| CA-10 | Test de estilos | `required-rate-simulator.style.spec.ts` | `should not declare hard-coded colors in the component styles` |
| CA-11 | Test de estilos + manual | `required-rate-simulator.style.spec.ts` | `should define focus-visible styles for fields and buttons` y verificación de tabulación a mano |
| CA-12 | Unit (TestBed) | `required-rate-simulator.component.spec.ts` | `should link back to the investments list from the header` (revisa `href="/investments"`) |
| CA-13 | Suite existente | `npm test -- --watch=false` | Todos los tests de la pantalla y de inversiones siguen en verde |

**Herramientas:**
- TestBed para el componente, con el mismo patrón del spec existente.
- El test de estilos lee el SCSS del componente con `fs` y busca patrones hexadecimales (`#` seguido de 3 o 6 dígitos) y `rgb(` / `rgba(`. Verifica también la presencia de `:focus-visible`.
- Los escenarios visuales (CA-01, CA-02, CA-03, CA-05, CA-07, CA-08, CA-11) se verifican a mano en el navegador, en claro y oscuro.

## 8. Impacto en documentación

Para `sdd-verify`: en `.github/copilot-instructions.md`, sección de inversiones, documentar que la pantalla de simulación tiene estilos propios y que usa los tokens del shell.

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Duplicar `form-field` y `btn` en el componente crea diferencias con las otras pantallas. | Replicar solo las reglas necesarias y usar los mismos tokens. Anotar en el plan de inversiones que una futura hoja compartida puede unificarlos. |
| La grilla de dos columnas se rompe entre 900 y 1024 px. | CA-01 y CA-02 se verifican en esos anchos durante la revisión manual. |
| El cambio de tokens del shell (de `rediseno-inversiones`) altera la pantalla al mismo tiempo. | Revisar ambas juntas en el navegador y comprobar CA-10 de esta spec con los nuevos tokens. |
| El service worker sirve el CSS anterior. | Desregistrar el service worker o usar incógnito antes de verificar. |
| El test de estilos da falsos positivos con comentarios que mencionan colores. | El test ignora líneas que empiezan con `//`. |
| SSR. La app se despliega en CSR. | Sin riesgo. |

## 10. Orden sugerido de construcción

1. **Test de estilos (rojo):** crear `required-rate-simulator.style.spec.ts`. Debe fallar porque el SCSS actual no define `:focus-visible` y las pruebas de TestBed de guía y enlace deben fallar también.
2. **Plantilla:** encabezado con enlace, contenedor de dos columnas, texto de guía. Verde en CA-04 y CA-12.
3. **Estilos:** encabezado, campos, botones, notificaciones, columnas, resultado, sección de guardado, foco y media consultas. Verde en CA-10 y CA-11 (presencia).
4. **Verificación:** suite completa, build de producción y revisión manual de CA-01, CA-02, CA-03, CA-05, CA-07, CA-08 y CA-11, en claro y oscuro.
