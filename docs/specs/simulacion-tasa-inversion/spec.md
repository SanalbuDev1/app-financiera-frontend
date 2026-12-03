---
slug: simulacion-tasa-inversion
status: tasked
area: features/investments
backend: simulacion-tasa-inversion (spec del backend en finanzas/docs/specs/, aprobada; implementación pendiente)
fecha: 2026-12-02
---

# Simulación de tasa requerida para una inversión

## 1. Contexto

El módulo de inversiones muestra hoy la proyección de una inversión ya registrada. El usuario también necesita el camino inverso: quiere invertir un monto y obtener una ganancia concreta, y necesita saber qué tasa anual debe lograr para conseguirla.

Esta simulación es una pantalla nueva dentro del módulo de inversiones, separada de la proyección existente. El usuario ingresa un monto a invertir, una ganancia esperada y un plazo, y ve la tasa anual requerida. Si lo decide, puede guardar la simulación como una inversión nueva.

El cálculo lo hace el backend. El frontend no calcula la tasa.

## 2. Objetivo

Permitir que el usuario obtenga la tasa anual requerida para alcanzar una ganancia dada, y que guarde esa simulación como inversión cuando lo confirme.

## 3. Fuera de alcance

- Calcular el plazo necesario a partir de una tasa.
- Aportes periódicos: la simulación supone un único monto inicial.
- Impuestos, comisiones o inflación. La ganancia esperada se toma como bruta.
- Cambios en la proyección existente (`GET /api/investments/{id}/projection`) ni en el listado, detalle, edición o aportes de inversiones.
- Editar una simulación guardada desde esta pantalla. Para cambiarla, el usuario hace una simulación nueva.

## 4. Requisitos funcionales

- **RF-01**: La pantalla de simulación es accesible desde el módulo de inversiones, con una entrada visible que no compite con las acciones existentes.
- **RF-02**: El formulario pide monto a invertir, ganancia esperada, fecha de inicio, fecha objetivo y frecuencia de capitalización. La frecuencia tiene como valor inicial `monthly`.
- **RF-03**: Al pulsar "Calcular", el frontend envía la simulación al backend y muestra la tasa anual requerida (en porcentaje con 2 decimales), el monto objetivo y el plazo en días.
- **RF-04**: Toda cifra del resultado (tasa, monto objetivo, plazo) proviene de la respuesta del backend. El frontend no recalcula ni estima ningún valor.
- **RF-05**: Si el usuario cambia cualquier campo después de calcular, el resultado mostrado deja de ser válido. Mientras no se vuelva a calcular, no se puede guardar.
- **RF-06**: "Guardar como inversión" pide un nombre obligatorio y notas opcionales. Al guardar, se crea una inversión y el usuario recibe confirmación.
- **RF-07**: Guardar una simulación no altera ninguna inversión existente. Al volver al listado, la inversión nueva aparece en él.
- **RF-08**: Los errores del backend se muestran en la pantalla sin perder los datos del formulario.

## 5. Flujos de usuario

**Simular**
1. El usuario abre la pantalla de simulación desde el módulo de inversiones.
2. Completa monto, ganancia esperada, fecha de inicio y fecha objetivo. La frecuencia ya viene en `monthly` y puede cambiarla.
3. Pulsa "Calcular". Mientras espera la respuesta, se muestra estado de carga y el botón no se puede pulsar de nuevo.
4. Ve el resultado: tasa anual requerida, monto objetivo y plazo en días.

**Cambiar datos**
1. Con un resultado visible, el usuario cambia cualquier campo.
2. El resultado desaparece o se marca como desactualizado, y el botón "Guardar como inversión" queda deshabilitado.
3. Para volver a guardar, debe pulsar "Calcular" otra vez.

**Guardar**
1. Con un resultado vigente, el usuario pulsa "Guardar como inversión".
2. Se abre un formulario con nombre (obligatorio) y notas (opcional). Los datos de la simulación se muestran como solo lectura.
3. Al confirmar, se crea la inversión. Se muestra confirmación y el usuario puede ver la inversión en el listado.
4. Si el usuario cancela, no se crea nada y el resultado sigue visible.

**Salir**
- Cerrar o salir de la pantalla descarta la simulación. No se guarda nada sin confirmación explícita.

## 6. Estados de la UI

| Zona | Estado | Qué se muestra |
|------|--------|----------------|
| Formulario | Inicial | Campos vacíos, frecuencia en `monthly`, botón "Calcular" habilitado solo con campos válidos. |
| Formulario | Inválido | Mensaje junto al campo con el error. "Calcular" deshabilitado. |
| Cálculo | Cargando | Indicador de carga en el botón y en la zona de resultado. Formulario bloqueado. |
| Cálculo | Error | Mensaje en la zona de resultado. Los datos del formulario se conservan. |
| Resultado | Vigente | Tasa, monto objetivo, plazo, frecuencia y fechas. "Guardar como inversión" habilitado. |
| Resultado | Desactualizado | Tasa anterior no visible como válida. Mensaje "Vuelve a calcular para guardar". "Guardar" deshabilitado. |
| Guardado | Cargando | Botón de guardar con indicador. No se puede enviar dos veces. |
| Guardado | Error | Mensaje en el formulario de guardado. El nombre y las notas se conservan. |
| Guardado | Éxito | Confirmación y acceso al listado de inversiones. |

Todos los estados deben verse bien en tema claro y en tema oscuro.

## 7. Validaciones de formulario

Las reglas del cliente replican las del backend para evitar peticiones inválidas. El backend sigue siendo la validación final.

| Campo | Regla | Mensaje |
|-------|-------|---------|
| Monto a invertir | Obligatorio, mayor a 0, 2 decimales como máximo | "Ingresa un monto mayor a 0" |
| Ganancia esperada | Obligatoria, mayor a 0, 2 decimales como máximo | "Ingresa una ganancia mayor a 0" |
| Fecha de inicio | Obligatoria, formato `YYYY-MM-DD` | "Selecciona la fecha de inicio" |
| Fecha objetivo | Obligatoria, posterior a la fecha de inicio | "La fecha objetivo debe ser posterior al inicio" |
| Frecuencia | Obligatoria, una de `monthly`, `quarterly`, `yearly` | — (el selector solo ofrece esas opciones) |
| Nombre (al guardar) | Obligatorio, máximo 120 caracteres | "El nombre es obligatorio" / "Máximo 120 caracteres" |
| Notas (al guardar) | Opcional, máximo 500 caracteres | "Máximo 500 caracteres" |

## 8. Contrato con el backend

Todos los endpoints requieren `Authorization: Bearer <JWT>`. Ambos son nuevos y dependen de la implementación del backend.

### 8.1 Simular (sin persistencia)

`POST /api/investments/required-rate`

Request:
```json
{
  "amount": 1000000.00,
  "expectedGain": 100000.00,
  "startDate": "2026-12-01",
  "targetDate": "2027-12-01",
  "compoundingFrequency": "monthly"
}
```

Response `200 OK`:
```json
{
  "amount": 1000000.00,
  "expectedGain": 100000.00,
  "expectedTotal": 1100000.00,
  "startDate": "2026-12-01",
  "targetDate": "2027-12-01",
  "termDays": 365,
  "compoundingFrequency": "monthly",
  "requiredAnnualRate": 9.57
}
```

Errores que el frontend maneja:
- `400`: validación del backend no cumplida. Se muestra mensaje genérico en la zona de resultado, o el mensaje del backend si lo trae.
- `401`: sin sesión válida. Se gestiona con el flujo de sesión existente.

### 8.2 Guardar como inversión

`POST /api/investments/required-rate/save`

Request: mismo cuerpo de 8.1, más:
```json
{
  "name": "Meta diciembre 2027",
  "notes": "opcional"
}
```

Response `201 Created`: mismo shape que `Investment` de `POST /api/investments`, con `productType` = `inversion`, `status` = `active`, `initialAmount` = `amount` y `annualRate` = `requiredAnnualRate`.

Errores que el frontend maneja:
- `400`: validación no cumplida o `name` vacío. No se crea nada.
- `401`: igual que en 8.1.

### 8.3 Dependencias

- Ambos endpoints están aprobados en el backend pero no implementados todavía. El frontend puede implementarse contra el contrato de esta sección, pero no se puede verificar de punta a punta hasta que el backend esté desplegado.
- No hay cambios en los endpoints de inversiones existentes.
- El módulo de inversiones no tiene adaptador mock. Este cambio no requiere mock.

## 9. Modelos y tipos

Nuevos tipos en el dominio de inversiones:

- `RequiredRateRequest`: `amount: number`, `expectedGain: number`, `startDate: string`, `targetDate: string`, `compoundingFrequency?: InvestmentCompoundingFrequency`.
- `RequiredRateResult`: los campos de la respuesta de 8.1 (`amount`, `expectedGain`, `expectedTotal`, `startDate`, `targetDate`, `termDays`, `compoundingFrequency`, `requiredAnnualRate`).
- `SaveRequiredRateRequest`: `RequiredRateRequest` (con `compoundingFrequency` obligatorio en el envío) más `name: string` y `notes?: string`.

El tipo `Investment` existente se reutiliza para la respuesta de guardado.

## 10. Escenarios de aceptación

- **CA-01** (RF-01, RF-02) Acceso y formulario inicial
  - Given: un usuario autenticado en el módulo de inversiones
  - When: abre la simulación de tasa requerida
  - Then: ve el formulario con la frecuencia en `monthly` y el botón "Calcular" deshabilitado hasta que los campos sean válidos

- **CA-02** (RF-03, RF-04) Cálculo feliz
  - Given: monto 1000000.00, ganancia 100000.00, inicio 2026-12-01, objetivo 2027-12-01, frecuencia mensual
  - When: pulsa "Calcular"
  - Then: envía `POST /api/investments/required-rate` y muestra tasa 9.57 %, monto objetivo 1.100.000,00, plazo 365 días

- **CA-03** (RF-02) Frecuencia enviada según selección
  - Given: el usuario elige frecuencia anual
  - When: pulsa "Calcular"
  - Then: el request incluye `compoundingFrequency` = `yearly` y la tasa mostrada es la del backend

- **CA-04** (RF-05) Cambiar un campo invalida el resultado
  - Given: un resultado vigente visible
  - When: el usuario cambia el monto
  - Then: el resultado se marca como desactualizado y "Guardar como inversión" queda deshabilitado

- **CA-05** (§7) Validación del cliente antes de enviar
  - Given: fecha objetivo igual o anterior a la fecha de inicio
  - When: el usuario intenta calcular
  - Then: no se envía petición y se muestra el mensaje de fecha

- **CA-06** (RF-08) Error del backend al calcular
  - Given: el backend responde `400`
  - When: el usuario pulsa "Calcular"
  - Then: se muestra el error en la zona de resultado y los datos del formulario se conservan

- **CA-07** (RF-06, RF-07) Guardar la simulación
  - Given: un resultado vigente y nombre "Meta diciembre 2027"
  - When: confirma "Guardar como inversión"
  - Then: envía `POST /api/investments/required-rate/save`, muestra confirmación y la inversión creada aparece en el listado con `productType` = `inversion`

- **CA-08** (RF-06) Nombre obligatorio al guardar
  - Given: el formulario de guardado con nombre vacío
  - When: intenta confirmar
  - Then: no se envía petición y se muestra "El nombre es obligatorio"

- **CA-09** (RF-06) Error del backend al guardar
  - Given: el backend responde `400` al guardar
  - When: el usuario confirma
  - Then: el error se muestra en el formulario de guardado, con el nombre y las notas conservados, y no aparece confirmación de éxito

- **CA-10** (RF-06) Cancelar el guardado
  - Given: el formulario de guardado abierto
  - When: el usuario cancela
  - Then: no se envía petición, no se crea inversión y el resultado sigue visible

- **CA-11** (RF-07) La simulación no crea inversiones
  - Given: un usuario con inversiones existentes
  - When: calcula una simulación sin guardarla
  - Then: el listado de inversiones no cambia

- **CA-12** (RF-08) Sesión expirada
  - Given: el token no es válido
  - When: el usuario calcula o guarda
  - Then: se aplica el flujo de sesión existente y no se muestra un resultado

- **CA-13** (no regresión) Proyección y listado sin cambios
  - Given: una inversión existente
  - When: el usuario abre su proyección y el listado de inversiones
  - Then: se muestran igual que antes de este cambio

## 11. Criterios de no regresión

- La proyección de una inversión existente (`GET /api/investments/{id}/projection`) se muestra igual que antes.
- El listado, el detalle, la creación, edición, eliminación y los aportes de inversiones no cambian de comportamiento.
- La navegación lateral del módulo mantiene sus opciones y su orden.
- Tema claro y tema oscuro se ven correctamente en todas las pantallas tocadas.

## 12. Supuestos y preguntas abiertas

**Supuestos (tomados por defecto, pendientes de aprobación):**
- **S-FE-01** La entrada a la simulación es un acceso visible dentro del módulo de inversiones. Ubicación exacta la define el plan.
- **S-FE-02** El cálculo se dispara con el botón "Calcular", no al cambiar cada campo. Así se evitan peticiones por cada tecla, y el usuario decide cuándo calcular.
- **S-FE-03** Fecha de inicio por defecto: hoy. Fecha objetivo sin valor por defecto.
- **S-FE-04** Después de guardar, el usuario ve confirmación y puede ir al listado. No se navega automáticamente.
- **S-FE-05** Monto y ganancia se muestran con formato de moneda y 2 decimales, igual que el resto de la app.
- **S-FE-06** La simulación no se conserva al recargar la página. No se usa almacenamiento del navegador.

**Supuestos heredados de la spec del backend (S-01 a S-05):** capitalización mensual por defecto, plazo en `días / 365`, ganancia bruta, la inversión guardada es de tipo `inversion`, y sin límites superiores para tasa ni plazo.

**Preguntas abiertas:** ninguna bloqueante. La spec del backend tampoco tiene preguntas abiertas.

**Dependencia:** el backend debe implementar los dos endpoints antes de poder probar el flujo completo. El aviso correspondiente está en `docpendiente/backend-simulacion-tasa-inversion.md`.
