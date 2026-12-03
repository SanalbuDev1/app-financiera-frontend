---
slug: simulacion-abono-extraordinario
status: tasked
area: features/debts/register-payment-modal
backend: simulacion-abono-extraordinario (spec del backend en finanzas/docs/specs/, implementada)
fecha: 2026-11-30
---

# Simulación de abono extraordinario antes de confirmar

## 1. Contexto

En el modal "Registrar pago" de una deuda, al elegir **Pago extraordinario** el usuario ingresa un monto y una estrategia (**Reducir cuota** o **Reducir plazo**), pero no ve el efecto del abono hasta confirmarlo. Como el abono modifica el cronograma de forma irreversible, el usuario necesita saber antes cuánto cambiaría su cuota, su plazo, el total a pagar y los intereses.

El backend ya aplica estas dos estrategias al registrar el pago (`reduce_installment` y `reduce_term`). Este cambio agrega un **endpoint de simulación en el backend** que calcula el resultado sin modificar datos. El frontend consume ese endpoint y no calcula fórmulas por su cuenta, para que la simulación y el registro usen la misma fuente de verdad.

## 2. Objetivo

Mostrar, en el modal de pago extraordinario y antes de pulsar "Registrar pago", cómo quedaría la deuda con el monto y la estrategia elegidos, con la comparación de ambas estrategias y actualizándose al cambiar el monto.

## 3. Fuera de alcance

- No se cambia el registro del pago ni su payload.
- No se cambia el cálculo de `RegisterPaymentUseCase` ni la validación de monto mínimo (ver S-02).
- No se simula el pago regular.
- No se guarda el resultado de la simulación ni se muestra en el detalle de la deuda después de confirmar.
- No se simulan abonos sobre otras deudas ni varios abonos encadenados.
- No se implementa la lógica de cálculo en el frontend.

## 4. Requisitos funcionales

- **RF-01**: Cuando el tipo de pago es "Pago extraordinario", el modal muestra una sección "Simulación" con el efecto del abono.
- **RF-02**: La sección muestra la comparación de **ambas estrategias** en paralelo, con la estrategia seleccionada resaltada.
- **RF-03**: Para cada estrategia, la sección muestra:
  - Cuota mensual actual y proyectada.
  - Cuotas restantes actuales y proyectadas.
  - Saldo tras el abono.
  - Intereses restantes actuales y proyectados.
  - Ahorro de intereses.
  - Total a pagar actual y proyectado (suma de cuotas pendientes).
  - Fecha de fin actual y proyectada (fecha de la última cuota).
- **RF-04**: La simulación se pide al backend cuando cambia el monto válido del abono, con espera de 300 ms desde el último cambio, sin pulsar ningún botón. Cambiar solo la estrategia no pide nada: la comparación ya trae ambas estrategias.
- **RF-05**: La simulación solo usa peticiones `GET`. Ninguna petición de simulación crea, modifica o elimina datos.
- **RF-06**: Si el monto es igual o mayor al saldo actual, la sección muestra que la deuda quedaría saldada.
- **RF-07**: Si la estrategia seleccionada es "Reducir plazo" y no es posible con la cuota actual, la sección muestra el motivo en la columna de esa estrategia y el botón "Registrar pago" queda deshabilitado. Si la estrategia seleccionada es viable, el botón no se deshabilita aunque la otra estrategia no lo sea.
- **RF-08**: La sección usa solo variables CSS del tema (claro y oscuro).
- **RF-09**: Todos los valores de la sección (cuotas, saldos, intereses, totales y fechas) vienen de la respuesta del backend. El frontend solo los formatea para mostrarlos.
- **RF-10**: El modal recibe como `@Input` la deuda con sus datos obligatorios: identificador, saldo actual, cuota actual y cuotas restantes (sección 7 y CA-11). Si falta alguno, la sección muestra "Simulación no disponible".
- **RF-11**: Si la simulación falla (error de red o respuesta de error del backend), la sección muestra "Simulación no disponible" y el botón "Registrar pago" sigue disponible.
- **RF-12**: Un cambio de monto cancela la petición anterior pendiente. La sección muestra solo la respuesta de la última petición.
- **RF-13**: Si la simulación responde `409` (deuda sin cuotas pendientes o ya pagada), la sección muestra "Esta deuda no tiene cuotas pendientes". El botón "Registrar pago" sigue habilitado: el backend valida el registro (RF-14).
- **RF-14**: Si el registro del pago responde `409`, el modal muestra "Esta deuda ya está saldada o no tiene cuotas pendientes", permanece abierto y no confirma el pago.
- **RF-15**: En "Reducir plazo" la cuota proyectada es igual a la cuota actual. La última cuota puede ser menor, y el total a pagar la incluye (S-09).

## 5. Flujos de usuario

1. El usuario abre el modal desde el detalle de una deuda con "Registrar pago".
2. Selecciona **Pago extraordinario**. Aparece la sección "Simulación" con el aviso "Ingresa un monto y elige estrategia para ver la simulación" (si aún no hay monto válido).
3. Ingresa un monto válido. La sección muestra "Calculando…" y, al recibir la respuesta, la comparación de ambas estrategias con la seleccionada resaltada.
4. Cambia el monto. Tras 300 ms sin cambios, la sección vuelve a "Calculando…" y luego muestra la comparación nueva.
5. Cambia la estrategia. La comparación no se recalcula: se resalta la nueva estrategia con los datos ya recibidos.
6. Revisa los valores y pulsa "Registrar pago", que envía la petición existente sin cambios.
7. Si pulsa "Cancelar" o la X, el modal se cierra sin ninguna petición nueva. Si había una simulación en curso, se cancela.

## 6. Estados de la UI

| Estado | Condición | Qué muestra la sección "Simulación" | Signal |
|---|---|---|---|
| Sin datos | Monto vacío, inválido o 0 | Aviso de ingresar monto válido. Sin petición. | sin petición |
| Cargando | Petición de simulación en curso | "Calculando…". No muestra valores anteriores. | `loading` |
| Sin estrategia | Monto válido, estrategia no elegida | Comparación de ambas estrategias, ninguna resaltada, y aviso "Elige una estrategia" | `hasData` |
| Válido | Monto válido y estrategia elegida | Comparación completa con la estrategia resaltada | `hasData` |
| Saldada | `status = paid_off` en la estrategia | "Esta deuda quedaría saldada" con cuota 0, cuotas 0 e intereses 0 | `hasData` |
| Inviable | `status = not_viable` en "Reducir plazo" | Motivo en la columna de esa estrategia. Botón "Registrar pago" deshabilitado si es la seleccionada. | `hasData` |
| Error | Error de red o respuesta de error del backend | "Simulación no disponible". Botón "Registrar pago" habilitado. | `error` |
| No disponible | Falta un dato obligatorio de la deuda (RF-10) | "Simulación no disponible". Sin petición. Botón habilitado. | `error` |
| Sin cuotas | `409` de la simulación (RF-13) | "Esta deuda no tiene cuotas pendientes". Sin reintento. | `error` |
| Pago regular | Tipo "Cuota regular" | La sección no se muestra | — |

## 7. Validaciones de formulario

Sin cambios en las validaciones existentes:

- **Monto**: requerido y mayor o igual a 1 (`Validators.min(1)`). Ver S-02.
- **Estrategia**: requerida cuando el tipo es extraordinario.

La simulación solo se pide cuando el formulario tiene monto válido. Un monto inválido no muestra errores de la simulación.

Datos obligatorios de la deuda para simular (RF-10):

| Dato | Regla | Si falta |
|---|---|---|
| Identificador de la deuda | Requerido | "Simulación no disponible", sin petición |
| Saldo actual | Requerido, mayor que 0 | "Simulación no disponible", sin petición |
| Cuota actual | Requerida, mayor que 0 | "Simulación no disponible", sin petición |
| Cuotas restantes | Requerido, entero mayor o igual a 1 | "Simulación no disponible", sin petición |

Los datos del cronograma no son obligatorios en el modal: el backend devuelve el interés actual (sección 8).

## 8. Contrato con el backend

### Endpoint nuevo (implementado en el back, verificado 2026-11-30)

Ejemplo con los datos de prueba del registro: saldo 10,000,000, 12 cuotas, cuota 917,351.85, tasa 1.5 % mensual, abono 2,000,000. Con la decisión B (S-09), `reduce_term` mantiene la cuota actual: 9 cuotas de 917,351.85 y una última de 383,516.93. Ejemplo ilustrativo de la forma de la respuesta.

```
GET /api/debts/{id}/extra-payment-simulation?totalAmount=2000000
  200 OK:
  {
    "debtId": "string",
    "totalAmount": 2000000.00,
    "currentBalance": 10000000.00,
    "balanceAfter": 8000000.00,
    "paidOff": false,
    "current": {
      "installment": 917351.85,
      "remainingInstallments": 12,
      "totalInterest": 1008222.20,
      "totalToPay": 11008222.20,
      "endDate": "2027-11-30"
    },
    "strategies": [
      {
        "strategy": "reduce_installment",
        "status": "ok",
        "reason": null,
        "installment": 733439.94,
        "remainingInstallments": 12,
        "totalInterest": 801279.28,
        "totalToPay": 8801279.28,
        "endDate": "2027-11-30",
        "interestSaving": 206942.92
      },
      {
        "strategy": "reduce_term",
        "status": "ok",
        "reason": null,
        "installment": 917351.85,
        "remainingInstallments": 10,
        "totalInterest": 639683.58,
        "totalToPay": 8639683.58,
        "endDate": "2027-09-30",
        "interestSaving": 368538.62
      }
    ]
  }
```

Reglas del contrato:

- `strategies` siempre trae dos elementos, en el orden `reduce_installment`, `reduce_term`.
- `status` por estrategia: `ok` | `paid_off` | `not_viable`.
- Con `paid_off`: `installment`, `remainingInstallments`, `totalInterest`, `totalToPay` en 0, `endDate` en `null`, `interestSaving` igual al interés actual.
- Con `not_viable`: los campos numéricos y `endDate` vienen en `null`; `reason` trae un código legible (ej. `installment_does_not_cover_interest`).
- `paidOff` es `true` cuando `totalAmount >= currentBalance`.
- Montos con 2 decimales. Fechas en `YYYY-MM-DD`.
- **`endDate`** (actual y proyectada): fecha de vencimiento de la última cuota pendiente = próxima fecha de pago + (cuotas restantes − 1) períodos. Período mensual: +1 mes. Período quincenal: +15 días. Si la estrategia es `paid_off`, `endDate` es `null`.
- **`not_viable`**: solo aplica a `reduce_term`. Ocurre cuando `saldo' · r / cuota ≥ 1`, donde `saldo'` es el saldo tras el abono, `r` la tasa por período definida en la spec del backend y `cuota` la cuota actual. `reason` = `installment_does_not_cover_interest`. `reduce_installment` nunca devuelve `not_viable`.
- **`totalToPay`** (actual y proyectado): cuota × cuotas restantes, incluyendo intereses. Para la estrategia actual usa la cuota actual; para cada estrategia, su cuota proyectada. **Excepción `reduce_term` (S-09):** `totalToPay = cuota actual × (cuotas restantes − 1) + U`, donde `U` es la última cuota (puede ser menor).
- **`totalInterest`** = `totalToPay − saldo` de la misma columna (actual o proyectada). El saldo de referencia es `currentBalance` para la actual y `balanceAfter` para las proyectadas.
- **`interestSaving`** = `current.totalInterest − strategy.totalInterest`.

Respuestas de error que el frontend debe manejar (todas muestran "Simulación no disponible", RF-11, salvo el 409 que sigue RF-13):

| HTTP | Caso |
|---|---|
| 400 | `totalAmount` ausente o menor o igual a 0 |
| 404 | Deuda no existe o no pertenece al usuario |
| 409 | Deuda ya pagada o sin cuotas pendientes (RN-005). Muestra "Esta deuda no tiene cuotas pendientes" (RF-13). |
| 5xx | Error interno |

Estado de cierre del contrato: el back confirmó la sección 8 el 2026-11-30 (sección 10 del pedido en `finanzas/docresuelta/`). Los puntos de `endDate`, `not_viable`, `totalToPay`, errores y ruta quedan definidos en este documento. El `409` del registro (D-03) está implementado en el back (`DebtPaymentController`). Caso conocido del registro: ver S-07.

### Contrato existente (sin cambios)

- `POST /api/debts/{id}/payments` con `paymentType: "extra"`, `totalAmount`, `extraPaymentStrategy` (`reduce_installment` | `reduce_term`), `paymentDate` y `notes`.
- `GET /api/debts/{id}` para recargar el detalle después de confirmar.
- El `POST` de registro puede responder `409` cuando la deuda está saldada o no tiene cuotas pendientes. El frontend muestra "Esta deuda ya está saldada o no tiene cuotas pendientes" (RF-14). El resto de respuestas de registro no cambian. Caso conocido: para `reduce_term` no viable, el registro responde `404` (ver S-07).

**Fuente de verdad**: el backend. La simulación usa el mismo cálculo que el registro, y debe coincidir con él (CA-09).

**Nota de tipos**: no aplica la regla `transactionDate` / `date`, porque la simulación no envía fechas.

**Mock**: el módulo de deudas no tiene adaptador mock (solo auth y transacciones lo tienen). El nuevo método se prueba con `HttpTestingController`.

## 9. Modelos y tipos

Tipos nuevos en el contrato con el backend (ver sección 8):

- `ExtraPaymentSimulation`: `debtId`, `totalAmount`, `currentBalance`, `balanceAfter`, `paidOff`, `current`, `strategies`.
- `SimulationCurrentState`: `installment`, `remainingInstallments`, `totalInterest`, `totalToPay`, `endDate`.
- `SimulationStrategyResult`: `strategy`, `status`, `reason`, `installment`, `remainingInstallments`, `totalInterest`, `totalToPay`, `endDate`, `interestSaving`.

Dato de entrada del modal (no es respuesta del backend):

- `DebtSimulationInput`: `id`, `currentBalance`, `installmentAmount`, `remainingInstallments`.

Ninguno de estos tipos se persiste.

## 10. Reglas de negocio y cálculo

El cálculo vive en el backend, no en el frontend. La spec del backend debe definir las fórmulas y garantizar que la simulación use las mismas que el registro del pago (`RegisterPaymentUseCase`).

Reglas que el frontend sí aplica:

- Formato de montos: 2 decimales, con separador de miles.
- Formato de fechas: se muestran como `YYYY-MM-DD` convertidas al formato de la app.
- Si `interestSaving` es negativo, se muestra tal cual con signo. El frontend no lo corrige.

## 11. Escenarios de aceptación

- **CA-01** (RF-01, RF-02, RF-03, RF-09, RF-15): Given una deuda con saldo, cuota, cuotas restantes y tipo "Pago extraordinario", When el usuario ingresa monto 3000000 y elige "Reducir plazo", Then se hace una sola petición `GET /api/debts/{id}/extra-payment-simulation?totalAmount=3000000`, la sección muestra ambas estrategias con los valores de la respuesta, resalta "Reducir plazo" y muestra cuota, cuotas restantes, saldo, intereses, total a pagar, fecha de fin y ahorro, actuales y proyectados.
- **CA-02** (RF-04): Given el CA-01 con la respuesta recibida, When el usuario cambia la estrategia a "Reducir cuota", Then la resaltada cambia y no se hace ninguna petición nueva.
- **CA-03** (RF-04): Given el CA-01, When el usuario cambia el monto a 1000000 y no vuelve a cambiarlo durante 300 ms, Then se hace una petición con `totalAmount=1000000` y la sección muestra "Calculando…" hasta recibir la respuesta, luego los valores nuevos.
- **CA-04** (RF-05): Given cualquier simulación visible, When el usuario cambia monto o estrategia, Then las únicas peticiones son `GET` de simulación, sin `POST`, `PUT`, `PATCH` ni `DELETE`.
- **CA-05** (RF-06): Given saldo actual 2000000, When el monto es 2000000 o mayor y el backend responde `paidOff: true`, Then la sección muestra "Esta deuda quedaría saldada" con cuota 0, cuotas 0 e intereses 0.
- **CA-06** (RF-07): Given una respuesta con "Reducir plazo" en `not_viable`, When la estrategia seleccionada es "Reducir plazo", Then la columna muestra el motivo y el botón "Registrar pago" está deshabilitado. Si la seleccionada es "Reducir cuota", el botón sigue habilitado.
- **CA-07** (RF-01): Given el tipo "Cuota regular", When el usuario selecciona regular, Then la sección "Simulación" no se muestra y no hay peticiones de simulación.
- **CA-08** (sección 6, sin datos): Given monto vacío o 0, When el usuario observa la sección, Then muestra el aviso de ingresar monto válido y no hay peticiones.
- **CA-09** (sección 8, coincidencia con el registro): Given una simulación válida, When el usuario confirma el pago, Then los valores de cuota, cuotas restantes y saldo que muestra la deuda después de confirmar coinciden con la estrategia simulada, con diferencia máxima de 0.01 por valor (verificación de integración o manual).
- **CA-10** (RF-09, quincenal): Given una deuda con frecuencia `quincenal`, When se simula, Then la sección muestra los valores de la respuesta sin recalcularlos en el frontend, y la petición incluye solo `totalAmount`. La coincidencia con el registro para frecuencia quincenal se verifica en la spec del backend.
- **CA-11** (RF-10, sección 7): Given una deuda sin cuotas restantes, When el usuario selecciona extraordinario, Then la sección muestra "Simulación no disponible", no hay petición y el usuario puede registrar el pago.
- **CA-12** (RF-08): Given tema oscuro, When se muestra la simulación, Then los colores se toman de variables CSS del tema.
- **CA-13** (RF-11): Given que el endpoint responde 500 o 404, When el usuario ingresa un monto válido, Then la sección muestra "Simulación no disponible" y el botón "Registrar pago" sigue habilitado.
- **CA-14** (RF-12): Given que el usuario cambia el monto tres veces en menos de 300 ms, When termina de escribir, Then se hace una sola petición con el último monto, y si llega una respuesta anterior después, no se muestra.
- **CA-15** (RF-13): Given una deuda sin cuotas pendientes, When el usuario ingresa un monto válido, Then la simulación responde `409`, la sección muestra "Esta deuda no tiene cuotas pendientes" y el botón "Registrar pago" sigue habilitado.
- **CA-16** (RF-14): Given una deuda saldada o sin cuotas pendientes, When el usuario pulsa "Registrar pago" y el registro responde `409`, Then el modal muestra "Esta deuda ya está saldada o no tiene cuotas pendientes", permanece abierto y no confirma el pago.

Cada RF aparece en al menos un CA: RF-01 (CA-01, CA-07), RF-02 (CA-01, CA-02), RF-03 (CA-01), RF-04 (CA-02, CA-03), RF-05 (CA-04), RF-06 (CA-05), RF-07 (CA-06), RF-08 (CA-12), RF-09 (CA-01, CA-10), RF-10 (CA-11), RF-11 (CA-13), RF-12 (CA-14), RF-13 (CA-15), RF-14 (CA-16), RF-15 (CA-01).

## 12. Criterios de no regresión

- El registro de pagos regulares y extraordinarios sigue igual: mismo payload y mismo flujo de confirmación. Único cambio: el mensaje para `409` (RF-14).
- Las validaciones existentes del formulario no cambian.
- El cierre del modal con "Cancelar" y la X no envía peticiones de simulación nuevas.
- El detalle de la deuda y el cronograma siguen mostrando los datos del backend después de confirmar.

## 13. Decisiones, supuestos y preguntas

- **S-01 (decisión):** la simulación la calcula el backend con un endpoint `GET` nuevo (sección 8). El frontend no tiene cálculo local ni fallback: si el endpoint falla, la sección muestra "Simulación no disponible" (RF-11). Endpoint propuesto al back y contrato confirmado (sección 10 del pedido, cerrado en `finanzas/docresuelta/`).
- **S-02 (decisión cerrada):** RN-103 (abono mínimo de $1,000) queda fuera de este cambio. Se mantiene `min(1)` en el modal y `DecimalMin 0.01` en el backend. Se abrirá un cambio aparte que defina el mínimo en el backend (fuente de verdad) y después en el modal.
- **S-06 (decisión cerrada, respuesta del back):** `endDate`, `not_viable`, `totalToPay`, errores y ruta se definen como en la sección 8. Las reglas están en el contrato, no en la sección 10.
- **S-07 (hallazgo del back, fuera de este cambio):** el registro de `reduce_term` no viable responde `404`, que el back reconoce como incorrecto. El botón queda deshabilitado en ese caso (RF-07), así que el usuario no llega a ese error desde la UI. Si llega igual (por ejemplo, la simulación quedó desactualizada), el modal muestra el mensaje de `404` que da el backend ("Deuda no encontrada"). La corrección es un cambio aparte en el back.
- **S-03 (decisión aprobada):** se muestran ambas estrategias en paralelo, y la seleccionada se resalta.
- **S-04 (decisión):** el modal recibe por `@Input` la deuda con los datos obligatorios de la sección 7. El cronograma no es obligatorio, porque el backend devuelve el interés actual.
- **S-05 (decisión):** la comparación incluye todos los campos de RF-03, con total a pagar y fecha de fin actuales y proyectados, todos calculados por el backend.
- **D-01 (decisión, respuesta del front):** `totalToPay` = `cuota × cuotas restantes` (sección 8). La diferencia de centavos no es visible en el modal. El pedido al back se alinea con esta regla.
- **D-02 (decisión, respuesta del front):** el `409` de la simulación muestra "Esta deuda no tiene cuotas pendientes" (RF-13).
- **D-03 (decisión, respuesta del front):** el registro responde `409` para deuda saldada o sin cuotas, y el modal muestra "Esta deuda ya está saldada o no tiene cuotas pendientes" (RF-14).
- **S-08 (superada, 2026-11-30):** la opción A (recalcular la cuota en `reduce_term`) queda descartada por la decisión B de S-09.
- **S-09 (decisión del usuario, 2026-11-30, opción B):** en `reduce_term` la cuota se mantiene: la cuota proyectada es la cuota actual, y la última cuota puede ser menor (RF-15). El texto del modal es "El plazo se acorta, la cuota se mantiene". La excepción a `totalToPay` está en la sección 8. Confirmado por la spec del back (RF-10, decisión B); el front aplica el mismo resultado.
- **Supuesto:** el debounce de 300 ms es un valor por defecto, ajustable en el plan.

Sin preguntas abiertas.
