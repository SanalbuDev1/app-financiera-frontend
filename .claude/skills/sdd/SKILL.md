---
name: sdd
description: Orquesta el flujo Spec-Driven Development (SDD) del frontend app-financiera (Angular 21). Usar cuando el usuario pide un cambio, pantalla, módulo, flujo o modificación nueva y quiere seguir el patrón SDD (spec → plan → tareas → implementación → verificación), o cuando pide continuar una spec existente en docs/specs/.
---

# SDD — Spec-Driven Development (orquestador, frontend)

Flujo de desarrollo del frontend. Cada cambio vive en `docs/specs/<slug>/` y avanza por fases. Cada fase produce un artefacto que la siguiente consume.

```
 spec.md ──► plan.md ──► tasks.md ──► código + specs ──► verification.md
 (sdd-spec)  (sdd-plan)  (sdd-tasks)  (sdd-implement)    (sdd-verify)
```

## 1. Determinar el cambio

1. Si el usuario dio un nombre o descripción, derivar un `slug` en kebab-case (ej. `debts-filtro-por-estado`).
2. Revisar si existe `docs/specs/<slug>/`. Si existe, leer el campo `status:` del frontmatter de `spec.md` y reanudar en la fase correspondiente:

| status en spec.md | Siguiente fase |
|-------------------|----------------|
| `draft` | Pedir aprobación del usuario (no avanzar sin ella) |
| `approved` | `sdd-plan` |
| `planned` | `sdd-tasks` |
| `tasked` | `sdd-implement` |
| `implemented` | `sdd-verify` |
| `verified` | Nada pendiente; informar |

3. Si no existe, empezar por `sdd-spec`.

## 2. Reglas de transición entre fases

- **Spec → Plan**: requiere aprobación explícita del usuario. Es el único punto de aprobación obligatorio. Al terminar `sdd-spec`, detenerse y pedirla.
- **Plan → Tareas → Implementación → Verificación**: avanzar sin detenerse salvo bloqueo real. Si una fase falla, reportar qué falló y con qué salida antes de continuar.
- Nunca saltar una fase. Si un artefacto anterior está incompleto, corregirlo primero.
- Si durante la implementación la spec resulta incorrecta o incompleta, **no** modificarla en silencio: detener, documentar el cambio propuesto en `spec.md` (sección "Cambios a la spec") y pedir confirmación.
- **Cambios que requieren backend**: si la spec necesita endpoints o campos que no existen en el backend Java, documentarlos en la spec como dependencia y no inventar el contrato. El backend tiene su propio flujo SDD en `c:\Estudio2026\finanzas\finanzas\docs\specs\<slug>\`; enlazar ambas specs con el mismo slug cuando aplique.

## 3. Principios transversales

- Las fuentes de verdad son `.github/copilot-instructions.md` (arquitectura, convenciones, rutas, contrato con el backend) y los `docs/` existentes. Leerlos antes de diseñar.
- Pedidos al backend: el back responde en `c:\Estudio2026\finanzas\finanzas\docpendiente\` (sección **Respuesta del back**). Antes de planificar o verificar un cambio con `backend:` distinto de `ninguno`, leer esa respuesta. Si cambió el contrato, actualizar la sección 8 de la spec y volver a pedir aprobación.
- Dudas del back: el back consulta al front en `docpendiente/` de este repo (`app-financiera/docpendiente/`). Antes de planificar, verificar o implementar un cambio con `backend:` distinto de `ninguno`, aplicar el procedimiento de la sección 3.1. Una duda que cambie el alcance se incorpora a la spec, no se decide en silencio.
- Preguntas del front al back: **nunca se responden por cuenta propia**, aunque el front tenga una idea de la respuesta. La pregunta se deja en `c:\Estudio2026\finanzas\finanzas\docpendiente\frontend-<slug>.md` (sección de preguntas, con estado `pendiente de respuesta del back`), y el back responde en su sección "Respuesta del back". Mientras tanto, el cambio que depende de la respuesta no avanza: no se acepta texto, no se cambia la spec ni el ejemplo de contrato. Un aviso del back que contradice una regla acordada (por ejemplo, "mantener cuota") se trata igual: se pregunta al back, y si la regla de negocio cambia, la decide el usuario.
- Avisos del front al back (salida, automática): cuando el front cambia un contrato que consume el back (campos, rutas, reglas) o toma una decisión que afecta al back, deja el aviso en `c:\Estudio2026\finanzas\finanzas\docpendiente\frontend-<slug>.md`, con estado `pendiente de respuesta del back`. Si ya existe en `docpendiente/`, se actualiza sin duplicar. Si existe en `docresuelta/` y el cambio lo contradice, se reabre moviéndolo de vuelta a `docpendiente/`. No hace falta que alguien lo pida, y se verifica en `sdd-verify`.
- Pruebas con Vitest mediante `ng test`. Cada escenario de aceptación (`CA-xx`) debe tener al menos una prueba que lo cubra.
- No hacer commits ni push salvo que el usuario lo pida.
- Al cerrar, informar en el mensaje final: slug, fase alcanzada, archivos creados o modificados, resultado de tests y build, y qué queda pendiente.

### 3.1 Validar dudas del back (`docpendiente/`)

Aplica cuando el cambio tiene `backend:` distinto de `ninguno`. Lo ejecutan `sdd-spec` (antes de cerrar), `sdd-plan` (precondición) y `sdd-verify`.

El archivo es `app-financiera/docpendiente/backend-<slug>.md`. Si no existe, no hay dudas que validar.

1. **Revisar el estado.** Leer el campo `Estado:`. Si dice pendiente de respuesta del front, o si la sección **Respuesta del front** no tiene contenido propio (solo el texto de plantilla), el cambio no puede pasar a `sdd-plan`.
2. **Responder cada duda `D-xx`** de la sección 1 en **Respuesta del front**. Por cada una: aceptar, rechazar o proponer alternativa, con motivo breve. Si la duda es una decisión de producto (mensajes, UX), se pregunta al usuario con AskUserQuestion y no se responde por cuenta propia.
3. **Revisar el análisis del front** (sección 2 del archivo). Si contradice la spec o el pedido enviado al back, corregir la spec o el pedido para que coincidan. No dejar dos versiones distintas de la misma regla.
4. **Si una respuesta cambia el alcance, el contrato o una regla de negocio:** actualizar la sección afectada de la spec (sección 8, 10 o 12), volver a pedir aprobación al usuario y avisar al back para que actualice su spec.
5. **Cerrar la validación:** cambiar el campo `Estado:` a `respondida el <YYYY-MM-DD>` y avisar al usuario qué queda pendiente de su decisión.
6. **Mover lo resuelto:** cuando todas las dudas de un archivo tienen respuesta y el back confirmó, mover el archivo de `app-financiera/docpendiente/` a `app-financiera/docresuelta/`. Las decisiones de cada cambio se documentan también en `finanzas/docresuelta/<slug>.md`, con su motivo. Un pedido que espera la respuesta del otro repo (por ejemplo, la sección 10 del back) se queda en `docpendiente/`.

Nunca escribir la respuesta del front sin revisar antes la spec del back y la del front. Si el back pidió algo que no está en el pedido original, anotarlo en la respuesta, no asumirlo.

### 3.2 Barrido de pendientes (riesgos, dependencias y supuestos)

Lo ejecutan `sdd-spec` (antes de cerrar), `sdd-plan` (antes de escribir riesgos y dependencias), `sdd-tasks` y `sdd-verify`.

Un riesgo o dependencia abierta se verifica contra el estado real, no contra el texto del documento anterior ni contra lo que se dijo en la conversación:

1. **Dependencia del back:** buscar el endpoint, la clase o el test en `c:\Estudio2026\finanzas\finanzas\src\main\java` (y `src\test`), y revisar `c:\Estudio2026\finanzas\finanzas\docs\specs\<slug>\tasks.md`, `docpendiente\` y `docresuelta\` del back.
2. **Supuesto o decisión:** revisar que siga vigente en la spec aprobada y en `docresuelta\` de ambos repos.
3. **Si el back ya lo resolvió:** marcarlo como resuelto en el mismo documento, con la evidencia (archivo y tarea, o test). No dejarlo como riesgo.
4. **Si sigue abierto:** escribirlo con la fecha de verificación y lo que se consultó (ej. "verificado 2026-11-30: no existe `GET …/extra-payment-simulation`").
5. **Si el cambio de estado afecta la spec o el plan:** actualizarlos en la misma sesión y decir cuáles cambiaron.
6. **Cerrar los hilos resueltos** (sección 3.1, paso 6). No dejar hilos cerrados en `docpendiente/`.

Prohibido escribir "pendiente en el back" sin haberlo comprobado en el back.

## 4. Skills del flujo

- `sdd-spec`: redacta `spec.md` (qué y por qué, pantallas, flujos, contrato, escenarios).
- `sdd-plan`: redacta `plan.md` (cómo, mapeo a capas domain/application/infrastructure/features, archivos, rutas).
- `sdd-tasks`: redacta `tasks.md` (lista ordenada de tareas verificables).
- `sdd-implement`: ejecuta las tareas test-first y marca su avance.
- `sdd-verify`: corre tests y build, cruza spec ↔ specs de Vitest, revisa convenciones y sincroniza `copilot-instructions.md`.
