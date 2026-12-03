---
slug: simulacion-abono-extraordinario
status: tasked
fecha: 2026-11-30
---

# Tareas — Simulación de abono extraordinario (frontend)

Orden por capas, de adentro hacia afuera. Las tareas rojas escriben la prueba antes que el código. Comando de pruebas: `npm test -- --watch=false --include "<glob>"`.

## Domain

- [x] **T-01 · Tipos de la simulación en `debt.model.ts`**
  - Cubre: contrato (sección 8 y 9 de la spec). Sin escenarios propios.
  - Archivos: `src/app/core/debts/domain/models/debt.model.ts`
  - Hecho cuando: `npm run build` compila sin errores y los tipos `SimulationStatus`, `ExtraPaymentSimulation`, `SimulationCurrentState`, `SimulationStrategyResult` y `DebtSimulationInput` están exportados.
  - Notas: solo tipos y datos de entrada. No hay lógica ni fórmulas en el frontend (RF-09).

## Infrastructure

- [x] **T-02 · (rojo) Prueba del adaptador HTTP para la simulación**
  - Cubre: CA-04, CA-10
  - Archivos: `src/app/core/debts/infrastructure/adapters/java-debt.adapter.spec.ts`
  - Hecho cuando: el archivo existe y falla porque `simulateExtraPayment` no existe todavía (falla esperada).
  - Notas: con `HttpTestingController`. Verificar que la petición es `GET` a `/api/debts/{id}/extra-payment-simulation` con `totalAmount` como único query param. Ningún `POST`, `PUT`, `PATCH` ni `DELETE` (CA-04). Para CA-10, la deuda quincenal no cambia la petición.

- [x] **T-03 · (verde) Método `simulateExtraPayment` en el port y el adaptador**
  - Cubre: CA-04, CA-10
  - Archivos: `src/app/core/debts/domain/ports/debt.port.ts`, `src/app/core/debts/infrastructure/adapters/java-debt.adapter.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/core/debts/infrastructure/**/*.spec.ts"` pasa y `npm run build` compila.
  - Notas: `HttpParams` con `totalAmount`. Logs `console.log('[JavaDebtAdapter] simulateExtraPayment()', id)`. JSDoc en el método.

## Application

- [x] **T-04 · (rojo) Prueba del use case de simulación**
  - Cubre: infraestructura de la simulación (pass-through del port). Sin escenarios propios.
  - Archivos: `src/app/core/debts/application/use-cases/simulate-extra-payment.use-case.spec.ts`
  - Hecho cuando: el archivo existe y falla porque el use case no existe todavía.
  - Notas: port falso `{ simulateExtraPayment: vi.fn() }` provisto con `DEBT_PORT`. Debe comprobar que llama al port con `(debtId, totalAmount)` y que propaga el error sin tocar `DebtStateService`.

- [x] **T-05 · (verde) Use case y provider en `debts.routes.ts`**
  - Cubre: infraestructura de la simulación.
  - Archivos: `src/app/core/debts/application/use-cases/simulate-extra-payment.use-case.ts`, `src/app/features/debts/debts.routes.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/core/debts/application/**/*.spec.ts"` pasa.
  - Notas: `@Injectable()` sin `providedIn`, `inject(DEBT_PORT)`. Se agrega a `providers` del shell de deudas, no a `app.config.ts`.

## Features: modal de pago

- [x] **T-06 · (rojo) Pruebas del modal: pipeline y estados básicos**
  - Cubre: CA-01, CA-02, CA-03, CA-07, CA-08
  - Archivos: `src/app/features/debts/register-payment-modal/register-payment-modal.component.spec.ts`
  - Hecho cuando: el archivo existe y las pruebas fallan (el componente aún no tiene la lógica).
  - Notas: `TestBed` con el port falso de la simulación y `RegisterPaymentUseCase` falso. `fakeAsync` y `tick(300)` para CA-03. CA-02 cuenta llamadas al cambiar la estrategia. CA-07 comprueba que regular no llama al port. CA-08 comprueba que monto vacío o `0` no llama al port.

- [x] **T-07 · (rojo) Pruebas del modal: estados de error y de dominio**
  - Cubre: CA-05, CA-06, CA-11, CA-13, CA-14, CA-15, CA-16
  - Archivos: `src/app/features/debts/register-payment-modal/register-payment-modal.component.spec.ts`
  - Hecho cuando: las pruebas nuevas existen y fallan.
  - Notas: CA-05 con `paid_off`. CA-06 con `not_viable` en la estrategia elegida. CA-11 con deuda sin `remainingInstallments`. CA-13 con 500 y 404. CA-14 con respuestas diferidas (`fakeAsync`). CA-15 con `409` en la simulación. CA-16 con `409` en el registro: el modal queda abierto y no emite `saved`.

- [x] **T-08 · (verde) Lógica del modal: signals, pipeline y mapeo de errores**
  - Cubre: CA-01, CA-02, CA-03, CA-07, CA-08, CA-11, CA-13, CA-14, CA-15, CA-16
  - Archivos: `src/app/features/debts/register-payment-modal/register-payment-modal.component.ts`
  - Hecho cuando: las pruebas de llamadas al port y de signals pasan (CA-02, CA-03, CA-07, CA-08, CA-11, CA-14). Las de texto y botón se cierran en T-09.
  - Notas: input `simulationInput`. Signals `simulation`, `simulationLoading`, `simulationError`. Computed `selectedStrategy`, `selectedStrategyResult` y `simulationInputValid`. Pipeline `valueChanges` → `debounceTime(300)` → `switchMap` con `takeUntilDestroyed`. `formatMoney2()` nuevo. En `onSubmit` mapear `409` a "Esta deuda ya está saldada o no tiene cuotas pendientes" y conservar el mapeo `422`. Mapear `409` de la simulación a "Esta deuda no tiene cuotas pendientes". Logs `console.log('[RegisterPaymentModalComponent] …')` y `console.warn()` en errores.

- [x] **T-09 · (verde) Plantilla del modal: sección "Simulación" y botón**
  - Cubre: CA-01, CA-05, CA-06, CA-07, CA-11, CA-13, CA-15, CA-16
  - Archivos: `src/app/features/debts/register-payment-modal/register-payment-modal.component.html`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/debts/register-payment-modal/**/*.spec.ts"` pasa completo.
  - Notas: sección bajo el selector de estrategia, solo con pago extraordinario. Estados de la sección 6 de la spec: sin datos, cargando, sin estrategia, válido, saldada, inviable, error, sin cuotas. `[disabled]` del botón agrega `selectedStrategyResult()?.status === 'not_viable'`. Dos columnas por estrategia; la elegida resaltada con clase. Usar `formatMoney2` y `formatDate`.

- [x] **T-10 · Estilos de la sección "Simulación"**
  - Cubre: CA-12 (en parte; la revisión visual es T-13)
  - Archivos: `src/app/features/debts/register-payment-modal/register-payment-modal.component.scss`
  - Hecho cuando: `npm run build` compila, y una búsqueda de `#` o `rgb(` en las clases nuevas del scss no devuelve colores.
  - Notas: solo `var(--…)`. Revisar las variables existentes en "Sistema de temas" de `copilot-instructions.md` antes de crear una nueva. Si falta una variable, documentarla en `sdd-verify`. Layout responsive: las dos columnas se apilan en pantallas angostas.

## Features: integración en el detalle de la deuda

- [x] **T-11 · (rojo) Prueba del input construido en el detalle**
  - Cubre: infraestructura de RF-10 (datos obligatorios del modal)
  - Archivos: `src/app/features/debts/debt-detail/debt-detail.component.spec.ts`
  - Hecho cuando: el archivo existe y falla porque `paymentSimulationInput` no existe todavía.
  - Notas: con `DebtStateService` real y `detail` falso. Debe comprobar que devuelve `null` sin deuda y que, con deuda, devuelve `id`, `currentBalance`, `installmentAmount` y `remainingInstallments`.

- [x] **T-12 · (verde) Computed y binding en el detalle**
  - Cubre: RF-10
  - Archivos: `src/app/features/debts/debt-detail/debt-detail.component.ts`, `src/app/features/debts/debt-detail/debt-detail.component.html`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/debts/debt-detail/**/*.spec.ts"` pasa y `npm run build` compila.
  - Notas: `paymentSimulationInput = computed(() => …)` desde `detail()?.debt`. En la plantilla, `[simulationInput]="paymentSimulationInput()"` sobre `app-register-payment-modal`.

## Verificación

- [ ] **T-13 · Verificación manual de CA-09 y CA-12**
  - Estado: pendiente. Requiere backend local con base de datos y revisión en navegador. No se ejecutó en esta sesión.
  - Cubre: CA-09, CA-12, RF-15 (decisión B: en `reduce_term` la cuota de pantalla es la actual)
  - Archivos: ninguno
  - Hecho cuando: con el backend levantado, para la misma deuda, la simulación de cada estrategia y el resultado después de registrar el pago coinciden en cuota, cuotas restantes y saldo, con diferencia máxima de 0.01 (CA-09). En tema oscuro, la sección "Simulación" se ve legible y sin colores fijos (CA-12).
  - Notas: se hace con `npm start` y el backend en local. Probar con una deuda de prueba y borrarla al terminar. Si el resultado no coincide, la diferencia se reporta en `sdd-verify`.

- [x] **T-14 · Suite completa y build**
  - Cubre: regresión (sección 12 de la spec)
  - Archivos: ninguno
  - Hecho cuando: `npm test -- --watch=false` pasa completo y `npm run build` compila sin errores.
  - Notas: la documentación de `copilot-instructions.md` no se toca aquí. Se hace en `sdd-verify`.

---

## Trazabilidad

| CA | Tareas |
|---|---|
| CA-01 | T-06, T-08, T-09 |
| CA-02 | T-06, T-08 |
| CA-03 | T-06, T-08 |
| CA-04 | T-02, T-03 |
| CA-05 | T-07, T-09 |
| CA-06 | T-07, T-09 |
| CA-07 | T-06, T-08, T-09 |
| CA-08 | T-06, T-08 |
| CA-09 | T-13 |
| CA-10 | T-02, T-03 |
| CA-11 | T-07, T-08, T-09 |
| CA-12 | T-10, T-13 |
| CA-13 | T-07, T-08, T-09 |
| CA-14 | T-07, T-08 |
| CA-15 | T-07, T-08, T-09 |
| CA-16 | T-07, T-08, T-09 |

RF-15 (cuota mantenida en `reduce_term`, decisión B) se verifica en T-09 (texto del modal) y T-13 (cuota en pantalla, manual). No tiene prueba automática: las pruebas de render fallaron con `NG0100` (ver plan, sección 7).

Cobertura: los 16 CA tienen al menos una tarea. RF-01 a RF-14 se cubren por sus CA (sección 11 de la spec). RF-10 se cubre con T-11 y T-12.
