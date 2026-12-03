---
slug: rediseno-simulacion-tasa-inversion
status: tasked
fecha: 2026-12-02
---

# Tareas — Rediseño visual de la simulación de tasa requerida (frontend)

Cambio de presentación: no hay capas de dominio, aplicación ni infraestructura. Se modifican la plantilla y los estilos del componente, y se agregan dos pruebas. Orden: pruebas rojas (TestBed y estilos), plantilla, estilos, verificación manual y suite. Comando de pruebas: `npm test -- --watch=false --include "<glob>"`.

## Pruebas (rojas)

- [x] **T-01 · (rojo) Pruebas de texto de guía y enlace de vuelta**
  - Cubre: CA-04, CA-12
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.spec.ts`
  - Hecho cuando: `npm test -- --watch=false --include "src/app/features/investments/required-rate-simulator/**/*.spec.ts"` falla en los dos casos nuevos porque la guía y el enlace no existen. Los 21 casos existentes siguen en verde.
  - Notas: casos nuevos:
    - `should show the guide text in the result column before any calculation` (CA-04): antes de calcular, el texto de guía está visible y no hay cifras.
    - `should link back to the investments list from the header` (CA-12): el enlace de encabezado apunta a `/investments`.

- [x] **T-02 · (rojo) Prueba de estilos del componente**
  - Cubre: CA-10, CA-11 (parte de estilos)
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.style.spec.ts`
  - Hecho cuando: el archivo existe y falla porque el SCSS actual no define `:focus-visible` para campos y botones. El caso de colores hexadecimales puede pasar desde el inicio: el SCSS actual no los usa.
  - Notas: lee `required-rate-simulator.component.scss` con `fs`. Casos:
    - `should not declare hard-coded colors in the component styles`: no hay `#` seguido de 3 o 6 dígitos hexadecimales, ni `rgb(` ni `rgba(`. Ignorar líneas que empiezan con `//`.
    - `should define focus-visible styles for fields and buttons`: aparece `:focus-visible` en el archivo.

## Plantilla

- [x] **T-03 · (verde) Encabezado con enlace, dos columnas y texto de guía**
  - Cubre: CA-01, CA-04, CA-12
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.html`
  - Hecho cuando: pasan `T-01` completo y los 21 casos existentes. En el navegador, la pantalla muestra el enlace "Volver a inversiones" en el encabezado y el formulario y la columna de resultado en contenedores separados.
  - Notas:
    - Enlace con `routerLink="/investments"` en el encabezado.
    - Contenedor de dos columnas: formulario en la columna principal, resultado y guardado en la columna lateral.
    - Texto de guía visible solo cuando no hay resultado: `@if (!result())`.
    - No cambiar textos de validación, de error ni de estado. No cambiar bindings ni handlers.

## Estilos

- [x] **T-04 · (verde) Estilos: encabezado, campos, botones, columnas, resultado y foco**
  - Cubre: CA-01, CA-02, CA-03, CA-08, CA-10, CA-11
  - Archivos: `src/app/features/investments/required-rate-simulator/required-rate-simulator.component.scss`
  - Hecho cuando: pasa `T-02` completo, y en el navegador: formulario a la izquierda y resultado a la derecha a 1280 px, una sola columna a 360 px sin desplazamiento horizontal, la tasa es la cifra más grande del resultado, y la sección de guardado tiene "Cancelar" y "Guardar" alineados a la derecha.
  - Notas:
    - Estilos locales con los mismos nombres de clase (`form-field`, `btn`, `page-header`). No usar hojas globales ni `styles.scss`.
    - Solo `var(--…)` del shell. Sin colores fijos.
    - Dos columnas desde 900 px; una columna por debajo.
    - `:focus-visible` en campos, botones y enlaces.
    - No cambiar nada fuera del componente.

## Verificación

- [ ] **T-05 · (manual) Revisión visual en claro y oscuro**
  - Cubre: CA-01, CA-02, CA-03, CA-05, CA-07, CA-08, CA-09, CA-11
  - Archivos: ninguno
  - Hecho cuando: con el service worker desregistrado o en incógnito, y tras probar a 1280 px, 1024 px, 900 px y 360 px, se confirma en el navegador: layout de dos columnas y una columna, tasa como cifra principal, estado "Calculando…" sin mover campos, estado desactualizado sin botón activo, bloque de confirmación con enlace, y tabulación de arriba abajo con foco visible. En tema oscuro, sin regresiones.
  - Notas: la grilla puede romperse entre 900 y 1024 px; esos anchos son obligatorios en la revisión. Esta tarea no bloquea la suite, pero queda pendiente hasta confirmarse.

- [x] **T-06 · Suite completa y build de producción**
  - Cubre: CA-13
  - Archivos: ninguno (solo comandos)
  - Hecho cuando: `npm test -- --watch=false` pasa todas las pruebas, y `npm run build -- --configuration production` termina con código 0. La advertencia de presupuesto de `dashboard.component.scss` ya existía y no cuenta como error.
  - Notas: si falla algún caso existente de la simulación, detener y revisar antes de seguir.

## Trazabilidad

| CA | Tareas |
|----|--------|
| CA-01 | T-03, T-04, T-05 |
| CA-02 | T-04, T-05 |
| CA-03 | T-04, T-05 |
| CA-04 | T-01, T-03, T-05 |
| CA-05 | T-05 (y los casos existentes de cálculo y estado) |
| CA-06 | Casos existentes de error de cálculo (T-06), T-05 |
| CA-07 | T-05 (y los casos existentes de resultado desactualizado) |
| CA-08 | T-04, T-05 |
| CA-09 | Casos existentes de guardado (T-06), T-05 |
| CA-10 | T-02, T-04 |
| CA-11 | T-02, T-04, T-05 |
| CA-12 | T-01, T-03 |
| CA-13 | T-06 |

Todos los CA de la spec tienen al menos una tarea o un caso existente que la cubre. Sin huecos.
