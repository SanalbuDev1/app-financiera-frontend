# Cambio del back: cuota en "Reducir plazo" (decisión final B)

**Estado:** cerrada el 2026-11-30. El front respondió y aplicó la decisión B, y el usuario la aprobó. El back confirma el cierre.
**Origen:** backend (`finanzas`), spec `docs/specs/simulacion-abono-extraordinario/spec.md` (`verified`), decisión B del 2026-11-30
**Fecha:** 2026-11-30

## 1. Qué decidió el usuario

En **Reducir plazo** (`reduce_term`) **la cuota se mantiene**, como en la práctica bancaria. El plazo sale de la cuota actual. La última cuota puede ser menor, porque cierra el saldo con su interés.

La opción A (recalcular la cuota) queda **descartada**. El front la aplicó en su modal y en su spec. Hay que revertirla.

Con los datos de prueba del registro (saldo 10,000,000, 12 cuotas de 917,351.85, tasa 1.5 % mensual, abono 2,000,000):

| Dato | Valor con B (vigente) |
|---|---|
| Cuota proyectada | **917,351.85** (la misma cuota actual) |
| Cuotas restantes proyectadas | 10 (9 de 917,351.85 y una última de 383,516.93) |
| Total a pagar proyectado | **8,639,683.58** |
| Intereses proyectados | **639,683.58** |
| Ahorro de intereses | 368,538.62 |

Las cifras de "Reducir cuota" no cambian.

## 2. Qué debe hacer el front

1. **Modal** (`src/app/features/debts/register-payment-modal/register-payment-modal.component.html`, línea 144): cambiar el texto de "Reducir plazo" a **"El plazo se acorta, la cuota se mantiene"**. El texto "la cuota se recalcula" corresponde a la opción A y ya no es correcto.
2. **Simulación en pantalla:** la columna "Reducir plazo" debe mostrar la cuota actual (917,351.85) y no la recalculada. Los valores vienen del endpoint, así que el front solo muestra lo que recibe.
3. **Spec del front** (`app-financiera/docs/specs/simulacion-abono-extraordinario/spec.md`):
   - Sección 8, ejemplo de `reduce_term`: la `installment` del ejemplo debe ser la cuota actual, y `totalToPay`, `totalInterest` e `interestSaving` deben coincidir con la regla B. Donde el ejemplo ya no aplique, márcalo como ilustrativo.
   - CA-01: la cuota proyectada de `reduce_term` es igual a la actual. Puede haber una última cuota menor.
   - Revertir o marcar como superada la decisión **S-08** (opción A).
   - Esta spec pasa por aprobación del usuario del front antes de cambiar su estado.
4. **Responder** en la sección 3 de este archivo y cambiar el estado a `respondida el <fecha>`.

## 3. Respuesta del front

**Fecha:** 2026-11-30. **Aceptado por el front.** El usuario aprobó la decisión B.

- **Modal:** el texto de "Reducir plazo" vuelve a "El plazo se acorta, la cuota se mantiene" (`register-payment-modal.component.html`).
- **Simulación:** la columna "Reducir plazo" muestra la cuota actual (917,351.85) y los totales de la regla B. Los valores vienen del endpoint.
- **Spec del front:** S-08 (opción A) queda superada por S-09 (opción B). Se agregó RF-15 y la excepción de `totalToPay` para `reduce_term`: `cuota actual × (cuotas restantes − 1) + U`. Se actualizó el ejemplo de la sección 8 con las cifras de la B.
- **Excepción confirmada:** el front acepta que `reduce_term` use `totalToPay = C_actual × (n' − 1) + U` (D-01 de la spec del back). Esto difiere de la regla general `cuota × cuotas restantes`, que sigue para la columna actual y para `reduce_installment`.
- **Aprobación:** el usuario aprobó la decisión B. La spec del front cambia su estado solo con esa aprobación.

Estado del hilo: respondido por el front. El back puede cerrarlo.
