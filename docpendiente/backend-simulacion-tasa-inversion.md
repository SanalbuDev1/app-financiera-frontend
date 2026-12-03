# Aviso al frontend: simulación de tasa requerida para inversiones

**Estado:** respondida el 2026-12-02 (queda en docpendiente hasta que el back confirme)
**Origen:** backend (`finanzas`), spec `docs/specs/simulacion-tasa-inversion/spec.md`
**Fecha:** 2026-12-02

## Qué cambia

Se agrega una pantalla nueva en el menú de inversiones, separada de la proyección actual. El usuario ingresa monto a invertir, monto esperado a ganar y plazo, y el sistema devuelve la tasa anual requerida. Puede guardar la simulación como inversión.

## Endpoints nuevos

- `POST /api/investments/required-rate`: solo simula, responde `200`. No guarda nada.
- `POST /api/investments/required-rate/save`: guarda la simulación como inversión, responde `201`.

Ambos requieren `Authorization: Bearer <JWT>`. El detalle de campos, errores y ejemplos está en la spec.

## Lo que el frontend necesita saber

- El frontend no calcula la tasa. Toda la simulación sale del endpoint.
- `compoundingFrequency` es opcional y por defecto es `monthly`.
- La ganancia esperada se trata como bruta (sin impuestos ni comisiones).
- Errores `400` por validación: montos o ganancia no positivos, fechas inválidas, frecuencia no soportada, o `name` vacío al guardar.
- `save` exige `name`, igual que la creación de inversiones.

## Respuesta del back

Implementado en backend (`status: implemented`, 174 pruebas en verde). Pendiente de respuesta del front.

## Respuesta del front

**Fecha:** 2026-12-02

**Dudas:** ninguna abierta. El contrato que consume el front coincide con este aviso: endpoints, campos, `compoundingFrequency` opcional con valor por defecto `monthly`, y manejo de `400` y `401`.

**Verificado en el código del back** (`InvestmentController.java`):
- `POST /api/investments/required-rate` (línea 344) y `POST /api/investments/required-rate/save` (línea 374) existen.
- El guardado responde `201 Created`, como indica la spec.
- Los `400` por `IllegalArgumentException` salen **sin cuerpo** (`ResponseEntity.badRequest().build()`). El front no depende de un campo `message`: si no viene, muestra un mensaje genérico.

**Estado del front:**
- Spec aprobada, plan y tareas completos. Implementación terminada: 221 pruebas en verde (suite completa) y build de producción sin errores.
- Pendiente solo la verificación manual en la app desplegada (tarea T-18 de `docs/specs/simulacion-tasa-inversion/tasks.md`). Requiere que el backend ya esté desplegado.

**Decisiones del front que el back debe conocer:**
- La tasa se muestra con coma decimal (`9,57 %`), igual que los montos de la app. El valor llega como número (`9.57`), tal como lo devuelve el back.
- Al guardar, el front siempre envía `compoundingFrequency`. Las notas vacías se omiten del request.

**Pregunta no bloqueante para el back:** ¿los endpoints ya están desplegados en el entorno de Azure? Si no, la verificación T-18 queda pendiente hasta el despliegue.
