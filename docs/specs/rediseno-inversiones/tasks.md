---
slug: rediseno-inversiones
status: tasked
fecha: 2026-12-02
---

# Tareas — Rediseño visual de inversiones, tema claro (frontend)

Cambio de presentación: no hay capas de dominio, aplicación ni infraestructura. El orden es: prueba de tokens (roja), tokens del shell, pantallas hijas, verificación manual y suite. Comando de pruebas: `npm test -- --watch=false --include "<glob>"`.

## Test de tokens

- [x] **T-01 · (rojo) Prueba de contraste y de tokens del tema**
  - Cubre: CA-01, CA-02, CA-05 (parte de estilos), CA-06, CA-07 (parte de tokens)
  - Archivos: `src/app/features/investments/investments-theme.contrast.spec.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/investments/investments-theme.contrast.spec.ts"` falla por las razones esperadas: falta el token `--border-strong`, el borde actual da 1,15 : 1, el fondo da 1,07 : 1 y el texto apagado da 2,56 : 1. Las pruebas del tema oscuro pasan desde el inicio, porque actúan como guardia.
  - Notas: el test lee `investments-shell.component.scss` con `fs`, toma el bloque del tema claro (antes de `&.dark`) y el bloque oscuro, y calcula el contraste WCAG con una función pura dentro del mismo archivo. Casos:
    - Borde fuerte frente a `--bg-main` en claro: 3 : 1 o más (RF-01).
    - `--text-secondary` y `--text-muted` frente a `--bg-card` y `--bg-main` en claro: 4,5 : 1 o más (RF-06).
    - Valores oscuros de `--border-strong`, `--bg-main`, `--text-secondary` y `--text-muted` iguales a los actuales (RF-04).
    - Estilos de foco: `:focus-visible` presente en `investment-list.component.scss` e `investment-detail.component.scss` (CA-05).

## Shell (tokens)

- [x] **T-02 · (verde) Tokens del tema claro en el shell**
  - Cubre: CA-01, CA-02, CA-06, CA-07
  - Archivos: `src/app/features/investments/investments-shell.component.scss`
  - Hecho cuando: en `investments-theme.contrast.spec.ts` pasan los casos de tokens claros y oscuros (los de estilos de foco siguen pendientes).
  - Notas: valores del plan: `--bg-main` `#e6ebf2`, `--border-strong` `#74809a` (nuevo), `--text-secondary` `#526178`, `--text-muted` `#5b6b82`. En el bloque `.dark`, `--border-strong` es `rgba(255, 255, 255, 0.08)`, igual que `--border` actual. No cambiar ningún otro valor del bloque oscuro. No tocar `investments.component.scss` (legado).

## Pantallas hijas

- [x] **T-03 · (verde) Listado: tarjetas, chips y foco**
  - Cubre: CA-01, CA-04, CA-05
  - Archivos: `src/app/features/investments/investment-list/investment-list.component.scss`
  - Hecho cuando: pasa el caso de foco de `investment-list.component.scss` en `investments-theme.contrast.spec.ts`, y en el navegador (tema claro) las tarjetas tienen el borde fuerte, el chip activo se distingue del inactivo, y el paso del cursor y el foco se ven.
  - Notas: la tarjeta de inversión usa `--border-strong`. El chip activo tiene borde fuerte y relleno tintado con el color de acento; no depender solo del color del texto. Agregar `:focus-visible` a tarjetas y chips. No cambiar el comportamiento ni las clases del TypeScript ni de la plantilla.

- [x] **T-04 · (verde) Detalle: paneles, cifras resumen, modales y foco**
  - Cubre: CA-02, CA-03, CA-05, CA-07 (parte de oscuro)
  - Archivos: `src/app/features/investments/investment-detail/investment-detail.component.scss`
  - Hecho cuando: pasa el caso de foco de `investment-detail.component.scss` en `investments-theme.contrast.spec.ts`, y en el navegador (tema claro) los paneles y las cifras resumen (`hero-stat`) tienen borde propio, y los modales se distinguen del velo de fondo.
  - Notas: paneles y `hero-stat` usan `--border-strong`. Los modales conservan su superficie `--bg-card`. Agregar `:focus-visible` a los controles. En oscuro no debe cambiar nada: si algún selector usa un valor fijo nuevo, moverlo al token existente.

## Verificación

- [ ] **T-05 · (manual) Revisión visual de listado y detalle en claro y oscuro**
  - Cubre: CA-01, CA-02, CA-03, CA-04, CA-05, CA-07
  - Archivos: ninguno
  - Hecho cuando: con el service worker desregistrado o en incógnito, se revisan capturas de listado (con datos y vacío) y detalle en tema claro, y se confirma: tarjetas y paneles separados del fondo, cifras resumen con borde, chip activo distinguible, foco visible con teclado. En tema oscuro, las capturas coinciden con las de antes del cambio.
  - Notas: el borde fuerte puede verse pesado. Si pasa, ajustar solo el token en el shell y volver a correr T-01. Esta tarea no bloquea la suite, pero queda pendiente hasta confirmarse.

- [x] **T-06 · Suite completa y build de producción**
  - Cubre: CA-08 (no regresión)
  - Archivos: ninguno (solo comandos)
  - Hecho cuando: `npm test -- --watch=false` pasa todas las pruebas, y `npm run build -- --configuration production` termina con código 0. La advertencia de presupuesto de `dashboard.component.scss` ya existía y no cuenta como error.
  - Notas: si falla alguna prueba de listado, detalle o servicios de inversiones, detener y revisar antes de seguir.

## Trazabilidad

| CA | Tareas |
|----|--------|
| CA-01 | T-01, T-02, T-03, T-05 |
| CA-02 | T-01, T-02, T-04, T-05 |
| CA-03 | T-04, T-05 |
| CA-04 | T-03, T-05 |
| CA-05 | T-01, T-03, T-04, T-05 |
| CA-06 | T-01, T-02, T-05 |
| CA-07 | T-01, T-04, T-05 |
| CA-08 | T-06 |

Todos los CA de la spec tienen al menos una tarea. Sin huecos.
