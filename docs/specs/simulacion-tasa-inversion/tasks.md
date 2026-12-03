---
slug: simulacion-tasa-inversion
status: tasked
fecha: 2026-12-02
---

# Tareas — Simulación de tasa requerida para una inversión (frontend)

Orden por capas, de adentro hacia afuera. Las tareas rojas escriben la prueba antes que el código. Comando de pruebas: `npm test -- --watch=false --include "<glob>"`.

## Domain

- [x] **T-01 · Tipos de la simulación en `investment.model.ts`**
  - Cubre: contrato (sección 8 y 9 de la spec). Sin escenarios propios.
  - Archivos: `src/app/core/investments/domain/models/investment.model.ts`
  - Hecho cuando: `npx tsc --noEmit -p tsconfig.app.json` no reporta errores y los tipos `RequiredRateRequest`, `RequiredRateResult` y `SaveRequiredRateRequest` están exportados.
  - Notas: solo tipos. No hay fórmulas en el frontend (RF-04). `compoundingFrequency` es opcional en `RequiredRateRequest` y obligatorio en el envío de `SaveRequiredRateRequest`.

- [x] **T-02 · Métodos nuevos en el port**
  - Cubre: infraestructura. Se verifica en T-04.
  - Archivos: `src/app/core/investments/domain/ports/investment.port.ts`
  - Hecho cuando: el port declara `requiredRate(req)` y `saveRequiredRate(req)` con sus tipos de retorno. Se considera hecho al cerrar T-04.
  - Notas: hasta que T-04 implemente el adaptador, `tsc` falla por el método faltante. Es esperado y no bloquea los pasos intermedios.

## Infrastructure

- [x] **T-03 · (rojo) Prueba del adaptador HTTP para los dos endpoints**
  - Cubre: CA-02, CA-07, CA-12 (parte de adaptador)
  - Archivos: `src/app/core/investments/infrastructure/adapters/java-investment.adapter.spec.ts`
  - Hecho cuando: el archivo existe y falla porque `requiredRate` y `saveRequiredRate` no existen (falla esperada).
  - Notas: con `HttpTestingController`. Verificar que `requiredRate` hace `POST` a `/api/investments/required-rate` y `saveRequiredRate` hace `POST` a `/api/investments/required-rate/save`, con el body tal cual. Para CA-12, responder `401` y verificar que el error llega al llamador sin transformarse.

- [x] **T-04 · (verde) Métodos en el adaptador Java**
  - Cubre: CA-02, CA-07, CA-12 (parte de adaptador)
  - Archivos: `src/app/core/investments/domain/ports/investment.port.ts` (ver T-02), `src/app/core/investments/infrastructure/adapters/java-investment.adapter.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/core/investments/infrastructure/**/*.spec.ts"` pasa y `npx tsc --noEmit -p tsconfig.app.json` compila.
  - Notas: sin cambios en `getProjection` ni en `normalizeProjection`. No hay mock que actualizar (el módulo de inversiones solo tiene adaptador Java).

## Application

- [x] **T-05 · (rojo) Pruebas de los dos use cases**
  - Cubre: CA-02, CA-07
  - Archivos: `src/app/core/investments/application/use-cases/simulate-required-rate.use-case.spec.ts`, `src/app/core/investments/application/use-cases/save-required-rate.use-case.spec.ts`
  - Hecho cuando: ambos archivos existen y fallan porque los módulos de los use cases no existen (falla esperada).
  - Notas: port mock con `of()`. Verificar que cada use case delega en el método correspondiente del port con el request sin modificar.

- [x] **T-06 · (verde) Use cases de simulación y guardado**
  - Cubre: CA-02, CA-07
  - Archivos: `src/app/core/investments/application/use-cases/simulate-required-rate.use-case.ts`, `src/app/core/investments/application/use-cases/save-required-rate.use-case.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/core/investments/application/**/*.spec.ts"` pasa.
  - Notas: `@Injectable()` sin `providedIn`. Inyectan `INVESTMENT_PORT` con `inject()`. JSDoc en clase y métodos, y `console.log('[ClassName] execute()')`.

## Providers

- [x] **T-07 · Providers de los use cases nuevos en el shell de inversiones**
  - Cubre: infraestructura de DI (RF-03, RF-06)
  - Archivos: `src/app/features/investments/investments.routes.ts`
  - Hecho cuando: `npx tsc --noEmit -p tsconfig.app.json` compila y el arreglo `providers` del shell incluye `SimulateRequiredRateUseCase` y `SaveRequiredRateUseCase`.
  - Notas: solo providers. La ruta `required-rate` se agrega en T-15, cuando exista el componente. Así el build no se rompe antes de tiempo.

## Features: simulador

- [x] **T-08 · (rojo) Pruebas del simulador: formulario, cálculo y resultado**
  - Cubre: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-11 (cálculo), CA-12 (componente)
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.spec.ts`
  - Hecho cuando: el archivo existe y falla porque el componente no existe (falla esperada).
  - Notas: `TestBed` con `provideRouter([])` y use cases mock. Casos:
    - CA-01: formulario con frecuencia `monthly` y botón "Calcular" deshabilitado.
    - CA-02: el resultado muestra 9.57 %, 1.100.000,00 y 365 días, valores que vienen del mock.
    - CA-03: al elegir `yearly`, el request incluye `compoundingFrequency: 'yearly'`.
    - CA-04: cambiar un campo limpia el resultado y muestra "Vuelve a calcular para guardar".
    - CA-05: `targetDate` igual o anterior a `startDate` no llama al use case.
    - CA-06: error 400 muestra el mensaje y conserva los valores del formulario.
    - CA-11: calcular no llama a los use cases de guardado ni de listado.
    - CA-12: error 401 no muestra resultado.

- [x] **T-09 · (verde) Componente simulador: formulario, cálculo y resultado**
  - Cubre: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-11, CA-12
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.ts`, `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.html`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/investments/required-rate-simulator/**/*.spec.ts"` pasa los casos de T-08.
  - Notas: componente standalone con Reactive Forms (`fb.nonNullable.group`). Signals `simulating`, `simulationError`, `result` y computed `canCalculate`. Validador de grupo para fechas (§7 de la spec). Formato de moneda con `Intl.NumberFormat('es-CO')` y 2 decimales. Fecha de inicio por defecto con formato local `YYYY-MM-DD`, no `toISOString`. El componente no calcula la tasa: muestra `requiredAnnualRate`, `expectedTotal` y `termDays` tal cual llegan. Sin `InvestmentStateService`.

- [x] **T-10 · (rojo) Pruebas del simulador: guardado**
  - Cubre: CA-07, CA-08, CA-09, CA-10, CA-11 (guardado no altera el listado)
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.spec.ts` (se extiende el de T-08)
  - Hecho cuando: los casos nuevos fallan porque el guardado no existe todavía (falla esperada).
  - Notas: casos:
    - CA-07: con resultado vigente y nombre "Meta diciembre 2027", llama al use case con el request correcto y muestra confirmación.
    - CA-08: nombre vacío no llama al use case y muestra "El nombre es obligatorio".
    - CA-09: error 400 al guardar muestra el error y conserva nombre y notas.
    - CA-10: cancelar cierra el subformulario sin llamar al use case.
    - CA-11: guardar no vuelve a llamar al use case de listado.

- [x] **T-11 · (verde) Componente simulador: guardado**
  - Cubre: CA-07, CA-08, CA-09, CA-10, CA-11
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.ts`, `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.html`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/investments/required-rate-simulator/**/*.spec.ts"` pasa todos los casos de T-08 y T-10.
  - Notas: signals `saveOpen`, `saving`, `saveError`, computed `canSave`. Formulario `saveForm` con `name` (requerido, máximo 120) y `notes` (máximo 500). Al cambiar el formulario de simulación, `saveOpen` se cierra. El botón "Guardar como inversión" solo se habilita con resultado vigente.

- [x] **T-12 · Estilos del simulador**
  - Cubre: criterio de no regresión (§11 de la spec), tema claro y oscuro
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.scss`
  - Hecho cuando: `npm run build -- --configuration production` compila sin errores nuevos, y la pantalla se ve bien en tema claro y oscuro, y en ancho de teléfono.
  - Notas: solo `var(--nombre)`, sin colores hardcodeados. Revisar también el estado de carga y el estado desactualizado, que deben verse igual de legibles en ambos temas.

## Features: entrada desde el listado

- [x] **T-13 · (rojo) Prueba del botón de entrada en el listado**
  - Cubre: CA-01 (entrada a la simulación), RF-01
  - Archivos: `src/app/features/investments/investment-list/investment-list.component.spec.ts`
  - Hecho cuando: el archivo existe y falla porque `openRequiredRate` no existe (falla esperada).
  - Notas: `TestBed` con mocks de los use cases del listado y `Router` espiado. Verificar que el clic en "Simular tasa" llama `router.navigate(['/investments', 'required-rate'])`.

- [x] **T-14 · (verde) Botón "Simular tasa" en el listado**
  - Cubre: CA-01, RF-01
  - Archivos: `src/app/features/investments/investment-list/investment-list.component.html`, `src/app/features/investments/investment-list/investment-list.component.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/investments/investment-list/**/*.spec.ts"` pasa.
  - Notas: botón secundario (`btn btn--ghost`) en el header, junto a "Nueva inversión". Método `openRequiredRate()` con JSDoc y `console.log`. No modificar el flujo de creación ni el de detalle.

## Routes

- [x] **T-15 · Ruta hija `required-rate` antes de `:id`**
  - Cubre: RF-01, orden de rutas (§2 del plan)
  - Archivos: `src/app/features/investments/investments.routes.ts`
  - Hecho cuando: `npm run build` compila y, en el navegador, `/investments/required-rate` muestra el simulador y no el detalle de una inversión.
  - Notas: agregar `{ path: 'required-rate', component: RequiredRateSimulatorComponent }` **antes** de `{ path: ':id', ... }`. Es el riesgo de ruta más probable del plan, por eso se verifica en el navegador además del build.

## Integración

- [x] **T-16 · Flujo completo simular y guardar, con adaptador real**
  - Cubre: CA-02, CA-07, CA-11 (integración de punta a punta en el frontend)
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.integration.spec.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/investments/required-rate-simulator/*.integration.spec.ts"` pasa.
  - Notas: usa los use cases reales y `JavaInvestmentAdapter` con `HttpTestingController`. Simula el cálculo (CA-02), verifica que no hubo `POST` a `/save` (CA-11) y luego guarda (CA-07). Es la única prueba que cruza la capa de adaptador y la de features.

## Verificación

- [x] **T-17 · Suite completa y build de producción**
  - Cubre: CA-13 (parte automática), criterio de no regresión (§11)
  - Archivos: ninguno (solo comandos)
  - Hecho cuando: `npm test -- --watch=false` pasa todas las pruebas (las existentes y las nuevas) y `npm run build -- --configuration production` termina con código 0. La advertencia de presupuesto de `dashboard.component.scss` ya existía y no cuenta como error.
  - Notas: si alguna prueba existente falla, detener y revisar antes de seguir.

- [ ] **T-18 · (manual) Verificación en la app desplegada de CA-01, CA-13 y tema oscuro**
  - Cubre: CA-01 (entrada desde el listado), CA-13 (proyección y listado sin cambios), §6 de la spec (estados en tema oscuro)
  - Archivos: ninguno
  - Hecho cuando: en la app desplegada se confirma que el botón abre el simulador, que la proyección y el listado de una inversión existente siguen igual, y que la pantalla se ve bien en tema oscuro.
  - Notas: requiere que el backend ya esté desplegado. Si el service worker sirve una versión vieja, desregistrarlo antes de verificar (ver instrucciones previas). Esta tarea no bloquea el cierre de `sdd-verify`, pero queda pendiente hasta confirmarse.

## Correcciones de validación (§7 de la spec)

Agregadas tras la revisión de la implementación: la spec pide mensajes por campo y el límite de 2 decimales, y las tareas anteriores no los cubrían. Son requisitos de §7, no escenarios CA, por eso no aparecen en la trazabilidad.

- [x] **T-19 · (rojo) Pruebas de mensajes por campo y de decimales**
  - Cubre: §7 (validaciones de formulario)
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.spec.ts`
  - Hecho cuando: los casos nuevos fallan por falta de mensajes o de validador de decimales (falla esperada).
  - Notas: monto y ganancia (mayor a 0 y máximo 2 decimales), fechas (obligatorias), nombre (máximo 120) y notas (máximo 500).

- [x] **T-20 · (verde) Mensajes por campo y validador de 2 decimales**
  - Cubre: §7 (validaciones de formulario)
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.ts`, `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.html`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/investments/required-rate-simulator/**/*.spec.ts"` pasa todos los casos.
  - Notas: `fieldError()` centraliza los mensajes y solo aparecen si el campo fue tocado o editado. El validador de decimales se aplica a monto y ganancia.

## Trazabilidad

| CA | Tareas |
|----|--------|
| CA-01 | T-08, T-09, T-13, T-14, T-18 |
| CA-02 | T-03, T-04, T-05, T-06, T-08, T-09, T-16 |
| CA-03 | T-08, T-09 |
| CA-04 | T-08, T-09 |
| CA-05 | T-08, T-09 |
| CA-06 | T-08, T-09 |
| CA-07 | T-03, T-04, T-05, T-06, T-10, T-11, T-16 |
| CA-08 | T-10, T-11 |
| CA-09 | T-10, T-11 |
| CA-10 | T-10, T-11 |
| CA-11 | T-08, T-09, T-10, T-11, T-16 |
| CA-12 | T-03, T-04, T-08, T-09 |
| CA-13 | T-17, T-18 |

Todos los CA de la spec tienen al menos una tarea. Sin huecos.
