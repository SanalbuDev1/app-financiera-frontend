# Dudas del back para el frontend: simulación de abono extraordinario

**Estado:** cerrada el 2026-11-30
**Origen:** backend (`finanzas`), spec `docs/specs/simulacion-abono-extraordinario/spec.md` (en `planned`)
**Fecha:** 2026-11-30

Este documento es el canal para que el back consulte al front. El back deja las dudas en las secciones 1 y 2; el front completa la sección **Respuesta del front** al final. Cuando el front responda, el back actualiza su spec y avisa.

Pedido original del front, para contexto: `c:\Estudio2026\finanzas\finanzas\docpendiente\frontend-simulacion-abono-extraordinario.md`.

---

## 1. Dudas abiertas

### D-01 · Cálculo de `totalToPay` e `totalInterest` actuales

La spec del back usa `totalToPay = cuota × cuotas restantes`, y `totalInterest = totalToPay − saldo`. El pedido del front (sección 7 de su documento) propone sumar las cuotas pendientes del cronograma.

Ambas opciones dan el mismo resultado, salvo por redondeo o por ajuste de la última cuota.

**Pregunta para el front:** ¿hay algún lugar del modal donde la diferencia de centavos sea visible o cambie una decisión del usuario?

### D-02 · Deuda activa sin cuotas pendientes

Si una deuda tiene estado `active` pero cero cuotas pendientes, el back propone responder **409** a la simulación, porque no hay cronograma que simular. El pedido del front no lo cubre.

**Pregunta para el front:** ¿puede el modal llegar a esta situación? Si la respuesta es sí, ¿qué mensaje debe mostrar?

### D-03 · Registro de pago sobre deuda saldada o sin cuotas (hallazgo)

Hoy `RegisterPaymentUseCase` lanza `IllegalStateException` para deudas `paid_off` y para deudas sin cuotas pendientes. No hay mapeo HTTP explícito, así que el back probablemente responde 500.

El back propone que el registro use **409**, el mismo código que la simulación. Hoy el modal mapea 422 a "Esta deuda no tiene cuotas pendientes", pero no mapea 409.

**Pregunta para el front:** ¿aceptan 409 para ambos casos y mapearlo en el modal?

---

## 2. Análisis del front (borrador para revisar)

**D-01.** El modal solo muestra los valores que llegan (RF-09 de la spec del front). No hay impacto visual si la diferencia es de centavos. Preferencia del front: `cuota × cuotas restantes`, porque coincide con la respuesta ya incorporada en la spec del front.

*Acción pendiente:* la sección 7 del documento de pedido, en el repo del back (`finanzas/docpendiente/frontend-simulacion-abono-extraordinario.md`), propone otra regla. Hay que corregirla para que coincida con la spec del front o con la decisión final del back.

**D-02.** Cualquier error de la simulación muestra "Simulación no disponible" y no bloquea el registro (RF-11). No hay cambios en el front por esta decisión.

**D-03.** Impacto real en el front. Con un 500 o un código no mapeado, el modal muestra "Error inesperado, intenta de nuevo", que no explica el problema al usuario.

*Acción propuesta para el front:* mapear 409 en `register-payment-modal.component.ts` a un mensaje como "Esta deuda ya está saldada o no tiene cuotas pendientes". Esto se hace solo si el back confirma 409 para el registro.

---

## 3. Respuesta del front

**D-01 · `totalToPay`: aceptado.** El front usa `totalToPay = cuota × cuotas restantes` (actual y proyectado), y `totalInterest = totalToPay − saldo`. Esto coincide con la spec del backend. La diferencia de centavos no se muestra en el modal, así que no cambia ninguna decisión del usuario. El pedido del front (sección 7) se corrige a esta misma regla.

**D-02 · Deuda activa sin cuotas pendientes: aceptado.** El front acepta el `409` de la simulación. El modal puede llegar a esta situación si la deuda no tiene cuotas pendientes. Mensaje: **"Esta deuda no tiene cuotas pendientes"**. El botón "Registrar pago" sigue habilitado, porque el backend valida el registro.

**D-03 · Registro sobre deuda saldada o sin cuotas: aceptado.** El front acepta que el registro responda `409` en estos casos. El modal mapeará `409` a **"Esta deuda ya está saldada o no tiene cuotas pendientes"**. El modal permanece abierto y no confirma el pago. El `422` que el modal ya mapea se mantiene sin cambios.

**Impacto en la spec del back:** ninguna respuesta cambia el contrato de la sección 8 del front, salvo el `409` del registro, que se agrega como respuesta documentada. Las reglas de `endDate`, `not_viable` y errores no cambian.

Fecha: 2026-11-30.
