---
slug: simulacion-abono-extraordinario
status: planned
fecha: 2026-11-30
---

# Plan técnico — Simulación de abono extraordinario (frontend)

## 1. Resumen técnico

El modal "Registrar pago" pide la simulación a un endpoint `GET` del backend y muestra ambas estrategias. El frontend no calcula nada: solo formatea lo que llega. La petición pasa por un use case nuevo, con debounce de 300 ms y cancelación de la petición anterior, dentro del propio modal. La simulación no toca el estado global del módulo (`DebtStateService`), porque es una lectura y no debe activar el `loading` de la pantalla. El modal recibe los datos de la deuda por un `@Input` nuevo, construido en `debt-detail`. Con la decisión B (S-09), en `reduce_term` la cuota se mantiene y la última cuota puede ser menor: el front solo muestra lo que llega. La implementación ya existe (13 de 14 tareas; T-13 manual pendiente), así que este plan documenta lo construido.

## 2. Decisiones de diseño

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Use case nuevo `SimulateExtraPaymentUseCase`, sin tocar `DebtStateService` | Reutilizar `RegisterPaymentUseCase` con flag | Es una lectura. No debe encender `loading` ni `error` globales de la pantalla. |
| Debounce y cancelación en el componente con RxJS (`valueChanges` → `debounceTime(300)` → `switchMap`) | Debounce en el use case o en un servicio | El debounce es comportamiento de UI. El use case sigue siendo una llamada simple. `switchMap` cancela la petición anterior (RF-12). |
| Estado local de la simulación en signals del componente (`simulation`, `simulationLoading`, `simulationError`) | Estado en un servicio `providedIn: 'root'` | La simulación vive solo mientras el modal está abierto. Un servicio global dejaría datos viejos entre aperturas. |
| `takeUntilDestroyed()` para liberar la suscripción | Desuscribir a mano en `ngOnDestroy` | Es el patrón moderno de Angular. Al cerrar el modal se cancela cualquier petición en curso (sección 5, paso 7). |
| Nuevo `@Input() simulationInput: DebtSimulationInput \| null` construido en `debt-detail` | Pasar el `Debt` completo | Cumple RF-10 y no expone al modal campos que no usa. |
| Formato de montos a 2 decimales con `formatMoney2()` nuevo | Reutilizar `formatAmount()` (0 decimales) | La spec pide 2 decimales. El `formatAmount` actual se usa en el resto del modal y no debe cambiar. |
| Modelos y tipos en `debt.model.ts`, sin archivo nuevo | Archivo `debt-simulation.model.ts` | Todos los tipos de deuda viven en ese archivo. Se mantiene el patrón. |
| Sin adaptador mock para la simulación | Crear `MockDebtAdapter` | El módulo de deudas no tiene mock (sección 8 de la spec). Las pruebas usan `HttpTestingController` y un port falso. |
| Validación de RF-10 en el componente | Validación en el modelo | Los modelos de dominio no contienen lógica de UI. |
| `409` del registro muestra un mensaje propio y deja el modal abierto. El `422` existente se conserva | Reemplazar el mapeo de `422` | El back confirmó `409` para deuda saldada o sin cuotas (D-03). El `422` sigue vigente y no se cambia. |
| La regla de `reduce_term` (cuota mantenida, decisión B; viabilidad con cuota actual) la define el back. El front solo lee `status` y valores | Calcular viabilidad en el front | Decisión B (S-09, 2026-11-30) y Q-05 cerrada por la spec del back. Una sola fuente de verdad. |

## 3. Mapeo a capas

| Requisito | Capa | Dónde |
|---|---|---|
| RF-01, RF-02, RF-08 | features | `register-payment-modal` (template y scss) |
| RF-03, RF-09 | features (formateo) | `register-payment-modal.component.html` con `formatMoney2`, `formatDate` |
| RF-04, RF-12 | features (orquestación) | `register-payment-modal.component.ts`: `valueChanges` → `debounceTime` → `switchMap` |
| RF-05 | infrastructure | `java-debt.adapter.ts`: solo `GET` |
| RF-06, RF-07 | features (presentación) | template según `status` de la estrategia |
| RF-10 | features + modelo | `DebtSimulationInput` en `debt.model.ts`, validado en el componente |
| RF-11 | features | `simulationError` signal, mensaje "Simulación no disponible" |
| RF-13 | features | Respuesta `409` de la simulación: estado "Sin cuotas", botón habilitado |
| RF-14 | features | `onSubmit` mapea `409` del registro a "Esta deuda ya está saldada o no tiene cuotas pendientes" y no cierra el modal |
| RF-15 (cuota mantenida en `reduce_term`, decisión B) | features (presentación) | La columna muestra la cuota que llega del endpoint. El front no recalcula. Texto del modal: "El plazo se acorta, la cuota se mantiene" |
| Contrato (sección 8) | domain | `ExtraPaymentSimulation`, `SimulationStrategyResult`, etc. en `debt.model.ts` |
| Acceso al backend | domain (port) + infrastructure (adapter) + application (use case) | `DebtPort.simulateExtraPayment`, `JavaDebtAdapter`, `SimulateExtraPaymentUseCase` |

## 4. Archivos

| Acción | Ruta | Propósito |
|---|---|---|
| Modificar | `src/app/core/debts/domain/models/debt.model.ts` | Agregar `SimulationStatus`, `ExtraPaymentSimulation`, `SimulationCurrentState`, `SimulationStrategyResult`, `DebtSimulationInput` |
| Modificar | `src/app/core/debts/domain/ports/debt.port.ts` | Agregar `simulateExtraPayment(id, totalAmount): Observable<ExtraPaymentSimulation>` |
| Modificar | `src/app/core/debts/infrastructure/adapters/java-debt.adapter.ts` | Implementar `simulateExtraPayment` con `GET /api/debts/{id}/extra-payment-simulation?totalAmount=` usando `HttpParams` |
| Crear | `src/app/core/debts/infrastructure/adapters/java-debt.adapter.spec.ts` | Pruebas de la ruta, el query param y los errores del nuevo método |
| Crear | `src/app/core/debts/application/use-cases/simulate-extra-payment.use-case.ts` | `@Injectable()` sin `providedIn`, inyecta `DEBT_PORT`, no toca `DebtStateService` |
| Crear | `src/app/core/debts/application/use-cases/simulate-extra-payment.use-case.spec.ts` | Pruebas con port falso: llama al port con los parámetros correctos y propaga el error |
| Modificar | `src/app/features/debts/debts.routes.ts` | Agregar `SimulateExtraPaymentUseCase` a `providers` |
| Modificar | `src/app/features/debts/register-payment-modal/register-payment-modal.component.ts` | Input `simulationInput`; signals `simulation`, `simulationLoading`, `simulationError`; pipeline de debounce y cancelación; `formatMoney2`; `selectedStrategyResult` (computed); mapeo `409` de la simulación (RF-13) y `409` del registro en `onSubmit` (RF-14). Se conserva el mapeo `422` |
| Modificar | `src/app/features/debts/register-payment-modal/register-payment-modal.component.html` | Sección "Simulación" bajo el selector de estrategia, con estados de la sección 6 de la spec; `[disabled]` en "Registrar pago" para RF-07 |
| Modificar | `src/app/features/debts/register-payment-modal/register-payment-modal.component.scss` | Estilos de la comparación, usando solo `var(--…)` |
| Crear | `src/app/features/debts/register-payment-modal/register-payment-modal.component.spec.ts` | Pruebas del componente con `TestBed`, `fakeAsync` y `tick(300)` |
| Modificar | `src/app/features/debts/debt-detail/debt-detail.component.ts` | Computed `paymentSimulationInput` construido desde `detail().debt` |
| Modificar | `src/app/features/debts/debt-detail/debt-detail.component.html` | Pasar `[simulationInput]="paymentSimulationInput()"` al modal |

No se modifican `app.config.ts`, `app.routes.ts` ni los tokens DI: no hay port nuevo ni ruta nueva.

## 5. Estado y signals

En `RegisterPaymentModalComponent`:

- `simulation`: `signal<ExtraPaymentSimulation | null>(null)`. Respuesta de la última petición (RF-12).
- `simulationLoading`: `signal(false)`. Muestra "Calculando…" (estado Cargando).
- `simulationError`: `signal(false)`. Muestra "Simulación no disponible" (RF-11, RF-10).
- `selectedStrategy` (computed desde el form): estrategia elegida, para resaltar la columna.
- `selectedStrategyResult` (computed): entrada de `simulation().strategies` cuya `strategy` coincide con la elegida. Si `status === 'not_viable'`, el botón se deshabilita (RF-07).
- `simulationInputValid` (computed): `true` si `simulationInput` tiene id, `currentBalance > 0`, `installmentAmount > 0` y `remainingInstallments >= 1`. Si no, la sección muestra "Simulación no disponible" sin petición (RF-10, CA-11).

En `SimulateExtraPaymentUseCase`: sin signals. Es un pass-through del port.

En `DebtDetailComponent`: `paymentSimulationInput = computed(() => ...)` que devuelve `DebtSimulationInput | null` desde `detail()?.debt`.

## 6. Rutas y providers

- `debts.routes.ts`: agregar `SimulateExtraPaymentUseCase` a `providers` del shell. El modal está dentro de `DebtDetailComponent`, hijo del shell, así que lo hereda.
- Sin rutas nuevas. Sin cambios en `app.config.ts`.

## 7. Plan de pruebas

| CA | Archivo | `it('should …')` | Tipo |
|---|---|---|---|
| CA-01 | `register-payment-modal.component.spec.ts` | should call simulate once and show both strategies when amount is valid and strategy is chosen | TestBed + port falso. RF-15 (cuota de `reduce_term` igual a la actual) se verifica en T-13 (manual), porque las pruebas de render fallaron con NG0100 |
| CA-02 | `register-payment-modal.component.spec.ts` | should not call simulate again when strategy changes | TestBed, contar llamadas |
| CA-03 | `register-payment-modal.component.spec.ts` | should call simulate with the new amount after 300 ms without changes | `fakeAsync` + `tick(300)` |
| CA-04 | `java-debt.adapter.spec.ts` | should send only GET requests when simulating | `HttpTestingController` |
| CA-05 | `register-payment-modal.component.spec.ts` | should show paid off message when strategy status is paid_off | TestBed |
| CA-06 | `register-payment-modal.component.spec.ts` | should disable submit when selected strategy is not_viable | TestBed |
| CA-07 | `register-payment-modal.component.spec.ts` | should not show simulation nor call port when payment type is regular | TestBed |
| CA-08 | `register-payment-modal.component.spec.ts` | should not call port when amount is empty or zero | `fakeAsync` |
| CA-09 | Integración o manual | Sin spec unitaria: depende del backend. Se verifica al cerrar (`sdd-verify`). | manual |
| CA-10 | `java-debt.adapter.spec.ts` | should send only totalAmount as query param for quincenal debts | `HttpTestingController` |
| CA-11 | `register-payment-modal.component.spec.ts` | should show unavailable message and not call port when debt data is missing | TestBed |
| CA-12 | Manual | Revisión visual en tema oscuro | manual |
| CA-13 | `register-payment-modal.component.spec.ts` | should show unavailable message and keep submit enabled when simulation fails | TestBed, port que falla con 500 y 404 |
| CA-14 | `register-payment-modal.component.spec.ts` | should call port once with last amount and ignore late earlier responses | `fakeAsync` + respuestas diferidas |
| CA-15 | `register-payment-modal.component.spec.ts` | should show no-installments message and keep submit enabled when simulation responds 409 | TestBed, port que falla con 409 |
| CA-16 | `register-payment-modal.component.spec.ts` | should show already-paid-off message and keep modal open when registration responds 409 | TestBed, `RegisterPaymentUseCase` falso que falla con 409 |

Cada spec usa un port falso (`{ simulateExtraPayment: vi.fn() }`) provisto en `TestBed` con `DEBT_PORT`. Vitest es el framework (`ng test`).

## 8. Impacto en documentación

Para `sdd-verify` en `.github/copilot-instructions.md`:

- "Contrato con el backend": nuevo `GET /api/debts/{id}/extra-payment-simulation`, con request y response. En "Deudas", agregar `409` al `POST /api/debts/{id}/payments`.
- "Modales": una fila para `RegisterPaymentModal`, que muestra la sección "Simulación" para pago extraordinario.
- "Modelos y tipos" del módulo de deudas: los 5 tipos nuevos.
- "Estructura de archivos": `simulate-extra-payment.use-case.ts`.
- "Inyección de dependencias": no hay cambios de providers globales.
- "Próximos pasos": marcar el ítem de simulación.

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| El endpoint del backend aún no existe | Resuelto por el back: `GET /api/debts/{id}/extra-payment-simulation` está implementado (T-13) y verificado contra base de datos (T-15, 2026-11-30). El frontend se prueba con el port falso y `HttpTestingController`. CA-09 se verifica al cerrar. |
| Diferencia de formato de montos (0 decimales en el modal actual vs 2 en la simulación) | `formatMoney2` nuevo solo para la sección. No se toca `formatAmount`. |
| Pruebas de debounce frágiles con timers reales | `fakeAsync` + `tick(300)`. |
| Respuestas viejas que llegan después de un cambio de monto | `switchMap` cancela la petición anterior. CA-14 lo verifica. |
| Regresión en el registro de pagos | No se cambia `onSubmit` ni el payload. Se conserva la prueba del flujo regular/extra existente si la hay. |
| Regresión de tema | Solo `var(--…)` en el scss nuevo. CA-12 es revisión manual en tema oscuro. |
| `detail()` puede ser null al abrir el modal | El modal ya se renderiza solo con `@if (isPaymentModalOpen() && detail())`. `paymentSimulationInput` devuelve `null` si no hay deuda, y el modal muestra "Simulación no disponible". |
| Verificación de dependencias (sdd 3.2, 2026-11-30) | `docpendiente/` vacío en ambos repos. En el back, `DebtPaymentController` tiene el `GET` de simulación, `409` para simulación y registro, y `400` para monto inválido (`InvalidSimulationAmountException`). T-13 y T-15 de `tasks.md` del back lo confirman. Regla B verificada en código (2026-11-30): `SimulateExtraPaymentUseCase` mantiene la cuota en `reduce_term` y calcula `totalToPay = cuota × (n' − 1) + U`; `RegisterPaymentUseCase` aplica la misma regla. El front ya aceptó la excepción de `totalToPay` (hilo `docpendiente/backend-simulacion-reduce-term-cuota.md`, pendiente de cierre por el back). |
| Registro responde `404` para `reduce_term` no viable (S-07) | El botón queda deshabilitado en ese caso (RF-07), así que no se llega desde la UI. Si llega igual, el mensaje de `404` existente se muestra. Corrección en cambio aparte del back. |
| `409` del registro para deuda saldada o sin cuotas | Resuelto por el back (`DebtPaymentController`, verificado en T-15). El mapeo del modal se prueba con CA-16. |
| Monto con decimales de más (más de 2) en la simulación | El back responde `400` (`InvalidSimulationAmountException`). El modal muestra "Simulación no disponible" (CA-13). Revisar en `sdd-verify` si el input debe limitar decimales. |
| Renderizado en SSR | La app usa CSR en Azure SWA (`app.routes.server.ts`). Ninguna llamada corre en servidor. |

## 10. Orden sugerido

1. Modelos y port (`debt.model.ts`, `debt.port.ts`).
2. Adaptador HTTP y su spec (`java-debt.adapter.ts` + `.spec.ts`).
3. Use case y su spec, y provider en `debts.routes.ts`.
4. Componente del modal: lógica, signals, pipeline de debounce, y su spec.
5. Template y scss de la sección "Simulación".
6. Cableado en `debt-detail` (`paymentSimulationInput` y `[simulationInput]`).
7. Suite completa (`npm test -- --watch=false`) y build (`npm run build`).
