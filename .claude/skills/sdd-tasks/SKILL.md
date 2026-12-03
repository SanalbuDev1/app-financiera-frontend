---
name: sdd-tasks
description: Fase 3 de SDD para el frontend Angular: convierte plan.md en docs/specs/<slug>/tasks.md, una lista ordenada de tareas pequeñas y verificables (spec primero, luego implementación) con trazabilidad a los CA-xx. Usar después de que plan.md existe (status planned).
---

# sdd-tasks — Desglose en tareas (frontend)

Produce `docs/specs/<slug>/tasks.md`. Cada tarea es un paso que se puede implementar y verificar aislado. **No modifica código.**

## Precondiciones

- `plan.md` existe y `spec.md` tiene `status: planned`.

## Reglas de desglose

- Una tarea = un archivo principal o una pieza cohesiva. Si toca más de 3 archivos, dividirla.
- Orden fijo por capas, de adentro hacia afuera:
  1. Domain: modelos, ports
  2. Infrastructure: token y adaptador HTTP (o mock)
  3. Application: use cases y servicio de estado, con sus specs
  4. Providers: `app.config.ts`, `*.routes.ts`
  5. Features: componentes, formularios, modales, con sus specs
  6. Rutas de la aplicación (`app.routes.ts`) si cambian
  7. Pruebas de flujo completo o de integración de la feature
  8. Documentación (`copilot-instructions.md`), que se hace en `sdd-verify`
- Cada tarea con código de comportamiento va **precedida** por su spec de Vitest. Si implementa un CA, referenciarlo.
- Cada tarea tiene criterio de hecho verificable: un comando (`npm test -- --watch=false --include <glob>`) o una condición observable en la UI.

## Formato de tasks.md

Frontmatter: `slug`, `status: tasked`, `fecha`.

Por cada tarea:

```markdown
- [ ] **T-01 · <título corto>**
  - Cubre: CA-01, CA-02 (o "infraestructura" si no cubre escenarios)
  - Archivos: `ruta/archivo1`, `ruta/archivo2`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/<ruta>/**/*.spec.ts"` pasa, o condición observable
  - Notas: decisiones o restricciones relevantes (opcional)
```

Al final, una tabla de trazabilidad: cada `CA-xx` → tareas que lo cubren. Si un CA no tiene tarea, corregir el desglose antes de cerrar.

## Cierre

1. Guardar `tasks.md`.
2. Actualizar `spec.md` a `status: tasked`.
3. Informar: número de tareas, capas tocadas y cobertura de CA. Continuar con `sdd-implement` sin esperar aprobación, salvo que el usuario pidió revisar las tareas.
