---
name: sdd-spec
description: Fase 1 de SDD para el frontend Angular: redacta docs/specs/<slug>/spec.md con el qué y el por qué de un cambio (pantallas, flujos de usuario, estado, contrato con el backend, escenarios de aceptación CA-xx). Usar al iniciar un cambio nuevo o cuando el usuario pide escribir o revisar una spec del frontend.
---

# sdd-spec — Especificación (frontend)

Produce `docs/specs/<slug>/spec.md`. Describe el comportamiento visible y el contrato, **no** la implementación. Clases, archivos y rutas concretas van en `sdd-plan`.

## Antes de escribir

1. Leer `.github/copilot-instructions.md`, sobre todo "Dashboard", "Rutas", "Contrato con el backend" y "Convenciones — SIEMPRE respetar".
2. Revisar una feature parecida (`features/debts`, `features/investments`, `features/dashboard`) para reutilizar patrones: shell con sidebar, modales con signals booleanos, listas con filtros y estados de carga/error.
3. Si el cambio toca datos del backend, revisar la sección de contrato correspondiente y, si existe, la spec del backend en `c:\Estudio2026\finanzas\finanzas\docs\specs\`. Revisar también los pedidos y respuestas en `c:\Estudio2026\finanzas\finanzas\docpendiente\`, y las dudas del back en `docpendiente/` de este repo (`app-financiera/docpendiente/`).
4. Preguntar solo lo que bloquea la spec, con AskUserQuestion y opciones concretas. Si hay un valor razonable por defecto, usarlo, anotarlo como supuesto y seguir.

## Estructura de spec.md

Frontmatter obligatorio:

```markdown
---
slug: <slug>
status: draft
area: <feature o core, ej. features/debts | core/finances | nuevo>
backend: <ninguno | slug de la spec del backend>
fecha: <YYYY-MM-DD>
---
```

Secciones, en este orden:

1. **Contexto**: problema del usuario y pantalla o flujo afectado (1 o 2 párrafos).
2. **Objetivo**: resultado observable en una frase.
3. **Fuera de alcance**: lo que explícitamente no se hace.
4. **Requisitos funcionales**: `RF-01`, `RF-02`… verificables.
5. **Flujos de usuario**: pasos numerados desde la entrada hasta el resultado, incluyendo navegación y rutas.
6. **Estados de la UI**: para cada pantalla o componente, qué se muestra en carga, vacío, error y éxito. Indicar qué signal lo representa (`loading`, `error`, `hasData`).
7. **Validaciones de formulario**: campo, regla y mensaje. Los formularios son Reactive Forms.
8. **Contrato con el backend**: para cada endpoint consumido o nuevo: método, ruta, query params, request y response en JSON con nombres exactos, y códigos HTTP que el frontend debe manejar. Si el endpoint no existe, marcarlo como dependencia de backend.
9. **Modelos y tipos**: interfaces TypeScript nuevas o modificadas, con sus campos.
10. **Escenarios de aceptación**: Given/When/Then, con `CA-01`, `CA-02`… Cubrir caso feliz, cada error esperado y un caso límite. Cada `RF-xx` debe aparecer en al menos un `CA-xx`.
11. **Criterios de no regresión**: comportamiento existente que debe seguir igual (pantallas o flujos que se tocan, tema claro y oscuro incluidos).
12. **Supuestos y preguntas abiertas**: supuestos tomados por defecto, marcados como tales.

## Reglas de calidad

- Todo requisito es verificable. Evitar "rápido", "intuitivo", "bonito".
- Montos y fechas con formato explícito (ej. moneda con 2 decimales, fechas `YYYY-MM-DD`).
- Si cambia un campo del backend, indicar la nota de `transactionDate` (request) vs `date` (response) cuando aplique.
- Mock vs Java: si el cambio añade métodos a un port, indicar si el adaptador mock también debe implementarlos. Hoy solo auth y transacciones tienen mock.
- Idioma: español.
- Sin nombres de clases, signals ni detalles de implementación. Eso es del plan.

## Cierre

0. Si el cambio tiene `backend:` distinto de `ninguno` y existe `app-financiera/docpendiente/backend-<slug>.md` con dudas sin responder, aplicar el procedimiento de `sdd` sección 3.1 antes de pedir aprobación. Las dudas que cambien el contrato se reflejan en la sección 8.
0b. Si una pregunta del front depende de una respuesta del back (ver `sdd` sección 3, "Preguntas del front al back"), dejarla en `finanzas/docpendiente/frontend-<slug>.md` y no responderla en esta spec. La spec no se da por cerrada mientras esa pregunta siga abierta, y se señala en el resumen al usuario.
0c. Aplicar `sdd` sección 3.2 a supuestos, decisiones (`S-xx`, `D-xx`) y preguntas abiertas: cada una se verifica contra el estado real del back antes de pedir aprobación. Lo que el back ya resolvió se marca como resuelto en la spec, con evidencia.
1. Guardar `docs/specs/<slug>/spec.md` con `status: draft`.
2. Resumir al usuario: objetivo, pantallas y endpoints afectados, supuestos y preguntas abiertas.
3. Pedir aprobación explícita. Si pide cambios, editar y volver a pedirla.
4. Al aprobar, cambiar `status: approved` y sugerir `sdd-plan`.
