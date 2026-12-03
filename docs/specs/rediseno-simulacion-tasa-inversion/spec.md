---
slug: rediseno-simulacion-tasa-inversion
status: tasked
area: features/investments/required-rate-simulator
backend: ninguno
fecha: 2026-12-02
---

# Rediseño visual de la simulación de tasa requerida

## 1. Contexto

La pantalla "Simular tasa requerida" ya funciona: el usuario calcula la tasa anual que necesita para alcanzar una ganancia y puede guardar la simulación como inversión. Su presentación, en cambio, no está a la altura del resto de la aplicación. Los campos se ven como controles sin estilo, el botón ocupa todo el ancho, el resultado queda pequeño y el conjunto parece estático. Las pantallas de inversiones y deudas sí tienen tarjetas, encabezado, botones y campos con un lenguaje visual propio.

La causa es que los estilos de botón, campo y encabezado están definidos dentro de otras pantallas y no están disponibles aquí. El cambio debe resolverlo sin alterar el aspecto de esas pantallas.

## 2. Objetivo

Que la pantalla "Simular tasa requerida" se vea como el resto del módulo de inversiones, con el resultado como dato principal y un diseño claro en escritorio y teléfono, sin cambiar lo que hace la pantalla.

## 3. Fuera de alcance

- Cambios de comportamiento: campos, validaciones, mensajes, flujos y llamadas al backend siguen igual que en `simulacion-tasa-inversion`.
- Cambios de contrato o de datos del backend.
- Rediseño de las pantallas de listado, detalle o deudas. Pueden compartir estilos base, pero su apariencia no debe cambiar.
- Animaciones nuevas. Si las hay, deben respetar la preferencia de reducción de movimiento del sistema.
- Cambios en la navegación lateral.

## 4. Requisitos funcionales

- **RF-01** La pantalla usa el mismo lenguaje visual del módulo de inversiones: encabezado con título y subtítulo, tarjetas con borde redondeado, etiquetas de sección en mayúsculas y botones con la misma jerarquía (primario y secundario).
- **RF-02** Cada campo tiene su etiqueta visible encima del control, ocupa el ancho de su columna y muestra un borde de foco visible al enfocarse. Los controles miden al menos 44 px de alto.
- **RF-03** En escritorio (ancho de 900 px o más), el formulario va a la izquierda y la columna derecha muestra el resultado y la sección de guardado. En ancho menor de 900 px, todo va en una sola columna, en el orden del flujo.
- **RF-04** La tasa anual requerida es el dato más destacado del resultado, con un tamaño visualmente mayor que el monto objetivo y el plazo.
- **RF-05** Cada estado de la sección de resultado y de guardado tiene una presentación propia (ver §6), de modo que se distinga a simple vista un error, una advertencia y una confirmación.
- **RF-06** El botón "Calcular" no ocupa todo el ancho en escritorio. En las acciones de guardado, "Cancelar" es secundario y "Guardar" es primario, alineados a la derecha.
- **RF-07** La sección de guardado aparece como un bloque separado dentro de la columna derecha, solo después de haber un resultado vigente.
- **RF-08** Antes de calcular, la columna derecha muestra un texto de guía en lugar de quedar vacía.
- **RF-09** Sin cambios de comportamiento: todo caso de uso, validación, mensaje y llamada que cumple hoy la pantalla debe seguir cumpliéndose.
- **RF-10** El encabezado incluye un enlace "Volver a inversiones" que lleva al listado del módulo.
- **RF-11** Todos los colores salen del tema de la aplicación. Texto normal con contraste de al menos 4,5 : 1 en tema claro y en tema oscuro.
- **RF-12** Orden de tabulación de arriba abajo y de izquierda a derecha, con un indicador de foco visible en campos, botones y enlaces.

## 5. Flujos de usuario

1. El usuario entra desde el botón "Simular tasa" del listado de inversiones.
2. Ve el encabezado, el formulario a la izquierda y, a la derecha, el texto de guía (RF-08).
3. Completa monto, ganancia, fechas y capitalización. Los mensajes de error aparecen junto al campo.
4. Pulsa "Calcular". El botón muestra que está calculando y no se puede pulsar otra vez.
5. Ve el resultado a la derecha: la tasa como dato principal, y debajo el monto objetivo y el plazo.
6. Si quiere guardar, pulsa "Guardar como inversión". Aparece la sección de guardado con nombre y notas.
7. Confirma. Ve el bloque de confirmación con el enlace "Ver mis inversiones".
8. En cualquier momento puede usar "Volver a inversiones" para regresar al listado.

Si el usuario cambia un dato después de calcular, el resultado deja de estar vigente (ver §6).

## 6. Estados de la UI

| Zona | Estado | Qué se muestra |
|------|--------|----------------|
| Formulario | Inicial | Campos vacíos o con valores por defecto. "Calcular" con apariencia deshabilitada hasta que los datos sean válidos. |
| Formulario | Campo inválido | Mensaje en rojo debajo del campo, con el texto de §7 de `simulacion-tasa-inversion`. |
| Formulario | Calculando | Botón con indicador de carga y texto "Calculando…", no pulsable. Los campos no cambian de posición. |
| Resultado | Sin cálculo | Texto de guía centrado en la columna, con tono neutro. No muestra cifras. |
| Resultado | Error del cálculo | Bloque con borde y texto de error. Los datos del formulario siguen visibles. |
| Resultado | Vigente | Tarjeta con la tasa como cifra principal, monto objetivo y plazo como datos secundarios. |
| Resultado | Desactualizado | La tarjeta de resultado desaparece. Aviso de advertencia "Vuelve a calcular para guardar". |
| Guardado | Cerrado | Botón "Guardar como inversión" primario. Solo visible con resultado vigente; deshabilitado con apariencia clara cuando no hay resultado. |
| Guardado | Abierto | Sección separada con nombre y notas. Acciones "Cancelar" (secundario) y "Guardar" (primario). |
| Guardado | Guardando | "Guardar" muestra indicador y no se puede pulsar. |
| Guardado | Error | Bloque de error dentro de la sección. Nombre y notas conservados. |
| Guardado | Éxito | Bloque de confirmación con tono positivo y enlace "Ver mis inversiones". La sección de guardado se oculta. |

## 7. Validaciones de formulario

Sin cambios respecto de `simulacion-tasa-inversion` §7: mismas reglas y mismos textos de error. Este cambio solo define dónde y cómo se muestran.

## 8. Contrato con el backend

Sin cambios. Ver `simulacion-tasa-inversion` §8.

## 9. Modelos y tipos

Sin cambios.

## 10. Escenarios de aceptación

- **CA-01** (RF-03) Escritorio
  - Given: ventana de 1280 px de ancho
  - When: el usuario abre la pantalla
  - Then: el formulario está a la izquierda y la columna derecha a la derecha, sin desplazamiento horizontal

- **CA-02** (RF-03) Teléfono
  - Given: ventana de 360 px de ancho
  - When: el usuario abre la pantalla y completa el formulario
  - Then: todo está en una sola columna, sin desplazamiento horizontal, y todos los controles son visibles y pulsables

- **CA-03** (RF-04) Jerarquía del resultado
  - Given: un resultado vigente con tasa 9,57 %, monto objetivo $1.100.000,00 y plazo 365 días
  - When: el usuario mira la tarjeta de resultado
  - Then: la tasa es la cifra con mayor tamaño de la tarjeta

- **CA-04** (RF-08) Guía antes de calcular
  - Given: la pantalla recién abierta
  - When: el usuario mira la columna derecha
  - Then: ve el texto de guía y no ve ninguna cifra

- **CA-05** (RF-05, RF-06) Calculando
  - Given: formulario válido
  - When: el usuario pulsa "Calcular"
  - Then: el botón muestra "Calculando…" con indicador, no se puede pulsar de nuevo, y los campos no se mueven

- **CA-06** (RF-05) Error del cálculo
  - Given: el backend responde con error
  - When: termina el cálculo
  - Then: aparece un bloque de error con borde y texto de error, y los datos del formulario siguen visibles

- **CA-07** (RF-05) Resultado desactualizado
  - Given: un resultado vigente
  - When: el usuario cambia cualquier dato
  - Then: la tarjeta de resultado desaparece, aparece el aviso "Vuelve a calcular para guardar" y "Guardar como inversión" no se ve activo

- **CA-08** (RF-07, RF-06) Sección de guardado
  - Given: un resultado vigente
  - When: el usuario pulsa "Guardar como inversión"
  - Then: aparece la sección de guardado separada, con "Cancelar" secundario y "Guardar" primario alineados a la derecha

- **CA-09** (RF-05) Confirmación
  - Given: el guardado termina bien
  - When: el usuario ve el resultado de la acción
  - Then: aparece un bloque de confirmación con tono positivo y el enlace "Ver mis inversiones", y la sección de guardado desaparece

- **CA-10** (RF-11) Temas
  - Given: el tema claro y el tema oscuro
  - When: el usuario revisa todos los estados de §6
  - Then: todo el texto normal tiene contraste de al menos 4,5 : 1 y no aparece ningún color fijo fuera del tema

- **CA-11** (RF-12) Teclado
  - Given: la pantalla abierta
  - When: el usuario navega solo con teclado
  - Then: el orden de tabulación va de arriba abajo, cada campo, botón y enlace muestra su foco, y "Calcular" y "Guardar" se activan con Enter

- **CA-12** (RF-10) Volver
  - Given: la pantalla de simulación
  - When: el usuario pulsa "Volver a inversiones"
  - Then: llega al listado de inversiones

- **CA-13** (RF-09) Sin cambios de comportamiento
  - Given: los escenarios de la spec `simulacion-tasa-inversion`
  - When: se ejecutan sobre la pantalla rediseñada
  - Then: cumplen los mismos resultados que antes del rediseño

## 11. Criterios de no regresión

- El listado, el detalle y el formulario de inversiones mantienen su apariencia y comportamiento actuales.
- Las pantallas de deudas no cambian de apariencia.
- Tema claro y tema oscuro siguen funcionando en todas las pantallas tocadas.
- El botón "Simular tasa" del listado sigue llevando a la simulación.

## 12. Supuestos y preguntas abiertas

**Supuestos (tomados por defecto, pendientes de aprobación):**
- **S-01** Se agrega el enlace "Volver a inversiones" en el encabezado (RF-10). La navegación lateral ya existe, pero el enlace facilita volver desde la simulación.
- **S-02** El punto de corte entre una y dos columnas es 900 px. Es el ancho en el que el formulario y la columna de resultado caben sin apretarse.
- **S-03** La sección de guardado va dentro de la columna derecha y no en un modal. Así el resultado sigue visible mientras el usuario guarda.
- **S-04** Los textos (etiquetas, mensajes, botones) no cambian, salvo el enlace de S-01 y el texto de guía de RF-08.
- **S-05** Los montos y porcentajes siguen con el formato de la aplicación (`es-CO`, 2 decimales).
- **S-06** No se agregan imágenes, ilustraciones ni animaciones obligatorias.

**Preguntas abiertas:** ninguna bloqueante. La decisión de compartir o no los estilos base entre pantallas es del plan, siempre que se cumpla RF-09 y §11.
