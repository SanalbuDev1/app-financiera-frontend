---
slug: simulacion-tasa-inversion
status: planned
fecha: 2026-12-02
---

# Plan técnico: simulación de tasa requerida para una inversión

## 1. Resumen técnico

La simulación es una pantalla nueva en `features/investments`, accesible desde el listado de inversiones y montada como ruta hija `required-rate`. Usa dos casos de uso nuevos (`simular` y `guardar`), que llaman a dos métodos nuevos del port de inversiones. El adaptador Java es el único que implementa el port, así que no hay mock que actualizar.

El estado de la pantalla (formulario, resultado, guardado) vive en el componente con signals. No hay estado global nuevo. El listado se recarga al entrar, así que la inversión guardada aparece sin invalidar nada.

No se calcula nada en el cliente. La tasa, el monto objetivo y el plazo salen del backend.

## 2. Decisiones de diseño

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Pantalla como ruta hija `required-rate` dentro de `investments.routes.ts` | Modal desde el listado | Hay formulario, resultado y sección de guardado. Un modal sería demasiado denso. Además la ruta permite volver con el navegador. |
| La ruta `required-rate` va **antes** de `:id` en los hijos | Después de `:id` | Con `:id` primero, `/investments/required-rate` se interpretaría como id de inversión. |
| Estado local con signals en el componente, sin `InvestmentStateService` | Agregar signals al servicio global | El resultado no se comparte con otras pantallas. Agregarlo al servicio global sería estado innecesario. |
| Al cambiar cualquier campo se limpia el resultado y se muestra "Vuelve a calcular para guardar" | Mantener el resultado anterior marcado como viejo | La spec permite cualquiera de las dos opciones (§6). Limpiarlo evita mostrar una tasa que ya no corresponde. |
| Entrada como botón secundario "Simular tasa" en el header del listado | Entrada en la barra lateral | La barra lateral es de navegación global. La simulación pertenece al listado. Mantiene el alcance de S-FE-01. |
| Fecha de inicio por defecto con fecha local formateada a `YYYY-MM-DD` | `toISOString().slice(0, 10)` | `toISOString` usa UTC y puede dar el día anterior después de las 19:00 en Colombia. |
| Formato de moneda con `Intl.NumberFormat('es-CO')` dentro del componente | Utilidad compartida | Solo esta pantalla lo necesita por ahora. Si una tercera pantalla lo usa, se extrae. Hay una copia similar en el modal de pago de deudas, anotada como posible refactor. |
| Use cases proveídos en el `providers` del shell de `investments.routes.ts` | `providedIn: 'root'` | Convención del proyecto (§ Convenciones 1). |

## 3. Mapeo a capas

| Requisito | Capa | Implementación |
|---|---|---|
| RF-01 Entrada desde el módulo | Features | Botón "Simular tasa" en `investment-list.component.html` que navega a `/investments/required-rate`. |
| RF-02 Formulario | Features | Reactive Form en el componente simulador. |
| RF-03 Calcular y mostrar resultado | Application + Infrastructure | `SimulateRequiredRateUseCase` → `port.requiredRate()` → `POST /api/investments/required-rate`. |
| RF-04 Sin cálculo en cliente | Features | El template muestra `result().requiredAnnualRate`, `expectedTotal` y `termDays` tal cual llegan. |
| RF-05 Invalidar resultado | Features | `form.valueChanges` limpia `result` y `saveOpen`. |
| RF-06 Guardar | Application + Infrastructure | `SaveRequiredRateUseCase` → `port.saveRequiredRate()` → `POST /api/investments/required-rate/save`. |
| RF-07 No altera existentes | Infrastructure | Sin cambios en endpoints existentes. El listado se recarga en `ngOnInit`. |
| RF-08 Errores sin perder datos | Features | Signals `simulationError` y `saveError`. El formulario no se resetea. |

## 4. Archivos

| Acción | Ruta | Propósito |
|---|---|---|
| Modificar | `src/app/core/investments/domain/models/investment.model.ts` | Agregar `RequiredRateRequest`, `RequiredRateResult` y `SaveRequiredRateRequest` (§9 de la spec). |
| Modificar | `src/app/core/investments/domain/ports/investment.port.ts` | Agregar `requiredRate(req)` y `saveRequiredRate(req)`. |
| Crear | `src/app/core/investments/application/use-cases/simulate-required-rate.use-case.ts` | Caso de uso `@Injectable()` sin `providedIn`. Llama `port.requiredRate`. |
| Crear | `src/app/core/investments/application/use-cases/save-required-rate.use-case.ts` | Caso de uso `@Injectable()` sin `providedIn`. Llama `port.saveRequiredRate`. |
| Modificar | `src/app/core/investments/infrastructure/adapters/java-investment.adapter.ts` | Implementar los dos métodos nuevos con `HttpClient`. |
| Modificar | `src/app/features/investments/investments.routes.ts` | Agregar los dos use cases al `providers` del shell y la ruta hija `required-rate` **antes** de `:id`. |
| Crear | `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.ts` | Componente standalone: formulario, cálculo, resultado y guardado. |
| Crear | `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.html` | Plantilla con los estados de §6 de la spec. |
| Crear | `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.scss` | Estilos con variables CSS del tema. |
| Modificar | `src/app/features/investments/investment-list/investment-list.component.html` | Botón secundario "Simular tasa" en el header. |
| Modificar | `src/app/features/investments/investment-list/investment-list.component.ts` | Método `openRequiredRate()` que navega a la ruta. |
| Crear | `src/app/core/investments/application/use-cases/simulate-required-rate.use-case.spec.ts` | Pruebas del caso de uso con port mock. |
| Crear | `src/app/core/investments/application/use-cases/save-required-rate.use-case.spec.ts` | Pruebas del caso de uso con port mock. |
| Crear | `src/app/core/investments/infrastructure/adapters/java-investment.adapter.spec.ts` | Pruebas de los dos métodos nuevos con `HttpTestingController`. |
| Crear | `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.spec.ts` | Pruebas del componente con use cases mock. |
| Crear | `src/app/features/investments/investment-list/investment-list.component.spec.ts` | Prueba del botón de entrada (CA-01). |

**No se modifica:** `app.config.ts` (el `INVESTMENT_PORT` ya está provisto con `JavaInvestmentAdapter`), `app.routes.ts` (la ruta `investments` ya tiene `authGuard`), `investment.token.ts`, ni el adaptador de proyección.

## 5. Estado y signals

Signals del componente `RequiredRateSimulatorComponent`:

| Signal | Tipo | Uso |
|---|---|---|
| `simulating` | `signal<boolean>` | Estado de carga del cálculo. |
| `simulationError` | `signal<string \| null>` | Mensaje de error del cálculo. |
| `result` | `signal<RequiredRateResult \| null>` | Resultado vigente. Se limpia al cambiar el formulario. |
| `saveOpen` | `signal<boolean>` | Muestra el subformulario de guardado. |
| `saving` | `signal<boolean>` | Estado de carga del guardado. |
| `saveError` | `signal<string \| null>` | Mensaje de error del guardado. |

Computed:

| Computed | Regla |
|---|---|
| `canCalculate` | El formulario de simulación es válido y no se está calculando. |
| `canSave` | Hay `result`, no se está guardando y el subformulario es válido. |
| `isStale` | Hay mensaje de "vuelve a calcular" (formulario cambiado sin resultado). |

Formularios:
- `simulationForm`: `fb.nonNullable.group` con `amount`, `expectedGain`, `startDate`, `targetDate` y `compoundingFrequency` (inicial `monthly`). Validador de grupo para `targetDate > startDate` (§7 de la spec).
- `saveForm`: `fb.nonNullable.group` con `name` (requerido, máximo 120) y `notes` (máximo 500).

No hay cambios en `InvestmentStateService`.

## 6. Rutas y providers

- `investments.routes.ts`, shell `providers`: agregar `SimulateRequiredRateUseCase` y `SaveRequiredRateUseCase`.
- `investments.routes.ts`, `children`: agregar `{ path: 'required-rate', component: RequiredRateSimulatorComponent }` **antes** de `{ path: ':id', ... }`.
- `app.config.ts`: sin cambios.
- Ruta protegida por el `authGuard` del padre `investments`. No se agrega guard nuevo.

## 7. Plan de pruebas

Cada `CA-xx` de la spec está asignado a un archivo de prueba. CA-13 es de no regresión; se verifica con la suite completa y, en la app, de forma manual.

| CA | Archivo | Caso (`it`) |
|---|---|---|
| CA-01 | `investment-list.component.spec.ts` | `should navigate to the required-rate route when the simulate button is clicked` |
| CA-01 | `required-rate-simulator.component.spec.ts` | `should show the form with monthly frequency and a disabled calculate button` |
| CA-02 | `required-rate-simulator.component.spec.ts` | `should show required rate 9.57, expected total and term days from the backend` |
| CA-02 | `simulate-required-rate.use-case.spec.ts` | `should call port.requiredRate with the request and return the result` |
| CA-02 | `java-investment.adapter.spec.ts` | `should POST to /api/investments/required-rate with the body` |
| CA-03 | `required-rate-simulator.component.spec.ts` | `should send compoundingFrequency yearly when selected` |
| CA-04 | `required-rate-simulator.component.spec.ts` | `should clear the result and show the recalculate message when a field changes` |
| CA-05 | `required-rate-simulator.component.spec.ts` | `should not send the request when targetDate is not after startDate` |
| CA-06 | `required-rate-simulator.component.spec.ts` | `should show the backend error and keep the form values when calculation fails` |
| CA-07 | `save-required-rate.use-case.spec.ts` | `should call port.saveRequiredRate and return the created investment` |
| CA-07 | `required-rate-simulator.component.spec.ts` | `should save with the given name and show success` |
| CA-07 | `java-investment.adapter.spec.ts` | `should POST to /api/investments/required-rate/save with the body` |
| CA-08 | `required-rate-simulator.component.spec.ts` | `should not send save when name is empty` |
| CA-09 | `required-rate-simulator.component.spec.ts` | `should show the save error and keep name and notes when the backend returns 400` |
| CA-10 | `required-rate-simulator.component.spec.ts` | `should close the save section without calling the use case on cancel` |
| CA-11 | `required-rate-simulator.component.spec.ts` | `should not call the save or list use cases when calculating` |
| CA-12 | `java-investment.adapter.spec.ts` | `should propagate a 401 error from the required-rate endpoints` |
| CA-12 | `required-rate-simulator.component.spec.ts` | `should not show a result when calculation fails with 401` |
| CA-13 | Suite completa + verificación manual | Proyección y listado sin cambios (ver §10, paso 8). |

Herramientas:
- Use cases: port mock con `of()` y `throwError()`.
- Componente: `TestBed` con `provideRouter([])`, use cases mock y `NoopAnimationsModule` si aplica.
- Adaptador: `provideHttpClient()` + `provideHttpClientTesting()` + `HttpTestingController`.
- Los tests del componente usan `fixture.detectChanges()` y consultan el DOM por clases del template.

## 8. Impacto en documentación

Para `sdd-verify`, actualizar en `.github/copilot-instructions.md`:
- **Estructura de archivos**: nueva carpeta `features/investments/required-rate-simulator/` y los dos use cases nuevos.
- **Rutas**: nueva ruta hija `investments/required-rate`.
- **Contrato con el backend → Inversiones**: agregar `POST /api/investments/required-rate` y `POST /api/investments/required-rate/save` con su shape.
- **Próximos pasos**: si la lista lo menciona, marcar la simulación como implementada.

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| **El backend no está desplegado.** Los endpoints están aprobados pero no implementados. Si el frontend se despliega antes, el botón lleva a una pantalla que devuelve 404. | No desplegar el frontend antes que el backend. Si hay que desplegar antes, el error ya se muestra en pantalla (CA-06) y no rompe el listado. Las pruebas del adaptador usan `HttpTestingController`, así que no dependen del backend. |
| **Orden de rutas.** Si `required-rate` queda después de `:id`, la simulación nunca se abre. | Ruta antes de `:id` (§2). Verificación manual: abrir `/investments/required-rate` debe mostrar el simulador, no un detalle. |
| **Service Worker sirve bundle viejo.** Ya pasó con la simulación de abono: el navegador conserva la versión anterior. | Al verificar, desregistrar el Service Worker o usar ventana de incógnito (ver instrucciones previas). |
| **Forma del error 400.** El backend puede no devolver `message`. | Mensaje genérico "Datos inválidos" si no hay `message`, igual que el resto de módulos. |
| **Regresión en tema oscuro o layout móvil.** | Solo variables CSS del tema. Verificación en claro y oscuro (§6 de la spec). |
| **Fechas en zona horaria.** | Formateo local `YYYY-MM-DD` (§2). |
| **SSR.** La app se despliega en modo CSR (Azure SWA), así que no hay riesgo de hidratación. | Ninguna acción. |

## 10. Orden sugerido de construcción

1. **Domain**: modelos nuevos y métodos nuevos del port.
2. **Application**: los dos use cases.
3. **Infrastructure**: métodos del adaptador Java.
4. **Rutas y providers**: `investments.routes.ts`.
5. **Features**: componente simulador (ts, html, scss).
6. **Listado**: botón de entrada y `openRequiredRate()`.
7. **Pruebas**: cada archivo `*.spec.ts` se escribe antes de su implementación (spec-first, según `sdd-implement`).
8. **Verificación**: suite completa, build de producción y revisión manual de CA-13.
