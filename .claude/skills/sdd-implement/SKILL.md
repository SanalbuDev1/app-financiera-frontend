---
name: sdd-implement
description: Fase 4 de SDD para el frontend Angular: ejecuta las tareas de docs/specs/<slug>/tasks.md en orden, spec-first con Vitest, siguiendo la arquitectura hexagonal y las convenciones del frontend, y marca cada tarea como hecha. Usar cuando tasks.md existe (status tasked) o para retomar tareas pendientes.
---

# sdd-implement — Implementación test-first (frontend)

Ejecuta `docs/specs/<slug>/tasks.md`. Avanza tarea por tarea y no pasa a la siguiente sin que la actual esté verde.

## Precondiciones

- `tasks.md` existe y `spec.md` tiene `status: tasked` o `implemented` (si se retoma).
- Leer `spec.md`, `plan.md` y `tasks.md` completos antes de tocar código.

## Ciclo por tarea

1. **Leer** la tarea y los CA que cubre en `spec.md`.
2. **Escribir la spec de Vitest** (si la tarea tiene comportamiento). Archivo `*.spec.ts` junto al código. Un `describe` por clase, un `it('should <resultado> when <condición>')` por escenario.
3. **Ejecutar** la prueba y confirmar que falla por la razón esperada: `npm test -- --watch=false --include "<glob>"`.
4. **Implementar** lo mínimo para que pase, cumpliendo las convenciones de abajo.
5. **Verificar** con el comando de "Hecho cuando" de la tarea.
6. **Marcar** la tarea como `- [x]` en `tasks.md`.
7. Si la verificación falla, corregir y repetir. Si tras dos intentos sigue fallando, detenerse y reportar la salida exacta del error.

## Convenciones obligatorias (de copilot-instructions.md)

- Use cases: `@Injectable()` **sin** `providedIn`. Se proveen en el `*.routes.ts` de la feature.
- `AuthStateService` y servicios de estado: `providedIn: 'root'`.
- Ports: interfaces TypeScript puras en `domain/ports/`, sin dependencias de Angular.
- Adaptadores en `infrastructure/adapters/`, que implementan el port. Para cambiar de mock a Java solo se toca `useClass` en `app.config.ts`.
- Componentes standalone. Nunca NgModules.
- Estado con signals (`signal()`, `computed()`). Nunca `BehaviorSubject`.
- Formularios con Reactive Forms (`FormBuilder`, `Validators`).
- JSDoc en cada clase e inyectable y en cada método. Logs `console.log('[ClassName] methodName()')`. Errores con `console.warn()`.
- Colores solo con `var(--nombre)`. Verificar el tema claro y oscuro.
- Layout: sidebar y topbar sticky según las convenciones del dashboard.
- Modales: signals booleanos, emiten `saved` y `closed`.
- Idioma de nombres de dominio y comentarios: español, igual que el código existente.

## Reglas de disciplina

- No editar `spec.md` para que encaje el código. Si la spec está mal, detenerse y seguir el procedimiento de `sdd` (sección "Cambios a la spec").
- No hacer refactors fuera del alcance de las tareas. Lo útil fuera de alcance se anota en el mensaje final, no se implementa.
- No ejecutar `git commit` ni `git push` salvo que el usuario lo pida.
- No inventar endpoints ni campos que no estén en el contrato de la spec. Si falta un endpoint del backend, detenerse en esa tarea y reportarlo.

## Cierre

1. Cuando todas las tareas estén `[x]`, actualizar `spec.md` a `status: implemented`.
2. Ejecutar la suite completa `npm test -- --watch=false` y el build `npm run build`. Registrar el resultado real.
3. Informar: tareas completadas, specs añadidas, resultado de tests y build, y tareas pendientes o fallidas con su error.
4. Sugerir continuar con `sdd-verify`.
