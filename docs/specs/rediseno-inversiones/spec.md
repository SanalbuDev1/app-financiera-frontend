---
slug: rediseno-inversiones
status: tasked
area: features/investments
backend: ninguno
fecha: 2026-12-02
---

# Rediseño visual de las pantallas de inversiones (tema claro)

## 1. Contexto

Las pantallas "Mis Inversiones" (listado en `/investments`) y el detalle de una inversión (`/investments/:id`) tienen estilos definidos, pero en el tema claro no se distinguen bien del fondo. Las tarjetas, los paneles y los bordes se confunden con la página, y el texto secundario queda pálido. El resultado es una pantalla blanca donde no se ve qué es una tarjeta, qué es un panel y qué es un botón de filtro.

Medido con los tokens actuales del tema claro: el fondo de página (`#F5F7FA`) y las tarjetas (`#FFFFFF`) tienen un contraste de aproximadamente 1,08 : 1. El borde (`#E2E8F0`) tiene aproximadamente 1,14 : 1 frente al fondo. Los textos de apoyo (`#94A3B8`) tienen aproximadamente 2,6 : 1 sobre blanco. Las tarjetas y los paneles casi no se separan del fondo.

El problema es solo del tema claro. El tema oscuro se ve bien y no debe cambiar.

## 2. Objetivo

En el tema claro, cada tarjeta, panel y control de las pantallas de inversiones se distingue a simple vista del fondo, y el texto informativo se lee con buen contraste. El tema oscuro y el comportamiento no cambian.

## 3. Fuera de alcance

- Tema oscuro: sin cambios visuales.
- Disposición (espaciado, columnas, orden de secciones) y comportamiento en teléfono: no se rediseñan en este cambio.
- Pantallas de deudas, dashboard y simulador de tasa: no cambian su apariencia en este cambio. Ver supuesto S-03.
- Cambios de contrato, de datos o de rutas.
- Nuevas funciones o cambios en textos.

## 4. Requisitos funcionales

- **RF-01** En el tema claro, las tarjetas de inversión y los paneles de detalle tienen un borde con contraste de al menos 3 : 1 frente al fondo de la página (criterio de contraste no textual).
- **RF-02** En el tema claro, la superficie de las tarjetas y paneles se distingue del fondo de la página de forma visible, además del borde. Un sombreado sutil puede acompañar, pero no reemplaza el borde.
- **RF-03** Dentro de un panel, los bloques anidados (por ejemplo, las cifras resumen del detalle) se distinguen del panel con una superficie o un borde propio.
- **RF-04** El tema oscuro conserva exactamente su apariencia actual.
- **RF-05** En el tema claro, los controles interactivos (chips de filtro, tarjetas que abren el detalle, botones secundarios) muestran su estado de reposo, de paso del cursor, de foco y de activo con diferencias visibles entre sí. Un filtro activo se distingue de uno inactivo sin depender solo del color de texto.
- **RF-06** En el tema claro, todo texto informativo (títulos, subtítulos, etiquetas, datos de tarjeta, cifras y fechas) tiene contraste de al menos 4,5 : 1 frente a la superficie donde está. El texto puramente decorativo queda excluido.
- **RF-07** El cambio no altera el comportamiento de ninguna pantalla: filtros, apertura del detalle, aportes, edición y eliminación siguen igual.

## 5. Flujos de usuario

Sin cambios. Los flujos se describen en la spec de inversiones existente. Este cambio solo modifica la presentación de los pasos:

1. Abrir "Inversiones" desde el menú lateral: ve el listado con sus tarjetas y filtros.
2. Filtrar por estado o tipo: el chip activo se distingue de los demás.
3. Pulsar una tarjeta: abre el detalle.
4. En el detalle, revisar las cifras resumen, el rendimiento esperado, el registro de aportes y el historial.
5. Abrir la edición o la eliminación: los modales se distinguen del fondo.

## 6. Estados de la UI

| Pantalla | Estado | Qué debe distinguirse en tema claro |
|----------|--------|--------------------------------------|
| Listado | Cargando | Indicador visible sobre la superficie de página. |
| Listado | Error | Bloque de error con borde y texto legibles. |
| Listado | Vacío | Bloque de estado vacío con superficie y texto legibles. |
| Listado | Con datos | Tarjetas separadas del fondo, filtros con estado activo claro. |
| Detalle | Cargando / error | Igual que el listado. |
| Detalle | Con datos | Cifras resumen dentro del panel, paneles de aportes e historial separados del fondo. |
| Modales (edición, eliminación, aporte) | Abiertos | La superficie del modal se distingue del velo de fondo y de la página. |

## 7. Validaciones de formulario

Sin cambios.

## 8. Contrato con el backend

Sin cambios.

## 9. Modelos y tipos

Sin cambios.

## 10. Escenarios de aceptación

- **CA-01** (RF-01, RF-02) Bordes de tarjetas en tema claro
  - Given: el tema claro y al menos una inversión en el listado
  - When: se mide el borde de una tarjeta frente al fondo de la página
  - Then: el contraste del borde es de al menos 3 : 1 y la tarjeta se distingue del fondo sin mirar el borde

- **CA-02** (RF-01, RF-02) Paneles del detalle en tema claro
  - Given: el tema claro y una inversión abierta en el detalle
  - When: se revisan los paneles de rendimiento, registro de aportes e historial
  - Then: cada panel tiene borde de al menos 3 : 1 frente al fondo y su superficie se distingue de la página

- **CA-03** (RF-03) Bloques anidados
  - Given: el tema claro y el detalle con cifras resumen
  - When: se mira una cifra resumen dentro de su panel
  - Then: la cifra tiene superficie o borde propio que la separa del panel

- **CA-04** (RF-05) Filtro activo
  - Given: el tema claro y el listado con filtros
  - When: se activa un filtro de estado
  - Then: el chip activo se distingue del inactivo por relleno o borde, con contraste de al menos 3 : 1 frente a su entorno

- **CA-05** (RF-05) Estados de tarjeta clicable
  - Given: el tema claro y una tarjeta del listado
  - When: se pasa el cursor sobre ella y luego se enfoca con teclado
  - Then: el paso del cursor y el foco se ven, y son distintos del reposo

- **CA-06** (RF-06) Texto informativo
  - Given: el tema claro en listado y detalle
  - When: se mide el contraste de títulos, subtítulos, etiquetas, sub-líneas de tarjeta y cifras
  - Then: todo texto informativo tiene contraste de al menos 4,5 : 1

- **CA-07** (RF-04) Tema oscuro sin cambios
  - Given: el tema oscuro
  - When: se comparan capturas de listado y detalle antes y después del cambio
  - Then: no hay diferencias visuales

- **CA-08** (RF-07) Sin cambios de comportamiento
  - Given: los escenarios de la spec de inversiones existente
  - When: se ejecutan sobre las pantallas rediseñadas
  - Then: cumplen los mismos resultados que antes

## 11. Criterios de no regresión

- Tema oscuro sin cambios (RF-04).
- Pantallas de deudas, dashboard y simulador de tasa mantienen su apariencia actual.
- Filtros, apertura del detalle, aportes, edición y eliminación siguen igual (RF-07).
- Tema claro y tema oscuro siguen funcionando en todas las pantallas tocadas.

## 12. Supuestos y preguntas abiertas

**Supuestos (tomados por defecto, pendientes de aprobación):**
- **S-01** Los umbrales son los de WCAG: 3 : 1 para bordes y elementos no textuales, y 4,5 : 1 para texto normal.
- **S-02** Solo cambia el tema claro de las pantallas de inversiones. El tema oscuro queda igual.
- **S-03** El simulador de tasa usa los mismos colores de superficie y de borde en tema claro, así que puede tener el mismo problema. Este cambio no lo toca. Su contraste se cubre en el CA-10 de `rediseno-simulacion-tasa-inversion`, y debe comprobarse con los mismos umbrales de RF-01 y RF-06 cuando se implemente.
- **S-04** Los cambios de color se hacen acotados a las pantallas de inversiones y no alteran los colores compartidos con deudas ni con el dashboard.

**Preguntas abiertas:** ninguna bloqueante. La forma exacta de lograr el contraste (color de página, color de tarjeta o borde) es decisión del plan, siempre que se cumplan RF-01 a RF-06.
