---
name: sdd-plan
description: Fase 2 de SDD para el frontend Angular: a partir de una spec aprobada (status approved), redacta docs/specs/<slug>/plan.md con el cómo técnico mapeado a las capas hexagonales (domain, application, infrastructure, features), rutas, providers DI y plan de pruebas. Usar después de que el usuario aprueba una spec.
---

# sdd-plan — Plan técnico (frontend)

Produce `docs/specs/<slug>/plan.md`. Traduce la spec aprobada a archivos concretos respetando la arquitectura del frontend. **No modifica código.**

## Precondiciones

- `docs/specs/<slug>/spec.md` existe con `status: approved`. Si no, detenerse y avisar.
- Si la spec tiene `backend:` distinto de `ninguno`, revisar la sección **Respuesta del back** del pedido en `c:\Estudio2026\finanzas\finanzas\docpendiente\`. Si una decisión abierta cambia la estructura del plan, detenerse. Si solo cambia valores del contrato, documentarla en el plan.
- Revisar las dudas del back en `docpendiente/` de este repo (`app-financiera/docpendiente/backend-<slug>.md`), con el procedimiento de `sdd` sección 3.1. Si el campo `Estado:` sigue pendiente de respuesta del front, detenerse: una duda abierta que cambie la UI o los estados de la spec se resuelve antes de planificar; si no, se documenta en el plan.
- Antes de escribir riesgos y dependencias, aplicar `sdd` sección 3.2: verificar en el back el estado real de cada dependencia (código, `tasks.md`). No copiar el estado de un plan o spec anterior.
- Leer la spec completa, `.github/copilot-instructions.md` (secciones "Arquitectura Hexagonal", "Estructura de archivos", "Rutas", "Inyección de dependencias", "Convenciones") y la feature más parecida en `src/app`.

## Reglas del proyecto que el plan debe cumplir

- **Domain** (`core/<módulo>/domain/`): modelos e interfaces TypeScript puras en `models/`, ports en `ports/`. Sin Angular.
- **Application** (`core/<módulo>/application/`):
  - Use cases en `use-cases/` con `@Injectable()` **sin** `providedIn`. Se proveen en el archivo de rutas de la feature. Inyectan el port con `inject(TOKEN)`.
  - Estado en `services/` con `providedIn: 'root'`, usando signals. Nunca `BehaviorSubject`.
- **Infrastructure** (`core/<módulo>/infrastructure/`): token `InjectionToken<Port>` en `tokens/`, adaptadores en `adapters/` que implementan el port. Adaptador Java con `HttpClient` contra `environment.apiUrl`. Guards e interceptores en sus carpetas.
- **Providers**: nuevos tokens y adaptadores se registran en `app.config.ts`. Los use cases se proveen en el `*.routes.ts` de la feature.
- **Features** (`features/<feature>/`): componentes standalone, sin NgModules. Reactive Forms. Modales con `@Input` y signals booleanos, emiten `saved` y `closed`. Los componentes consumen use cases, nunca adaptadores directamente.
- **Rutas**: nuevas rutas en `app.routes.ts` o en el `*.routes.ts` de la feature con `loadChildren`. Respetar `authGuard` y `roleGuard` cuando aplique.
- **Estilos**: solo CSS custom properties (`var(--nombre)`), con soporte claro y oscuro. Sin colores hardcodeados.
- **Logs**: `console.log('[ClassName] methodName()')` en desarrollo y `console.warn()` para errores. JSDoc en cada clase e inyectable y en cada método.

## Estructura de plan.md

Frontmatter: `slug`, `status: planned`, `fecha`.

1. **Resumen técnico**: 3 a 5 líneas sobre el enfoque.
2. **Decisiones de diseño**: tabla con decisión, alternativa descartada y motivo. Solo decisiones no obvias.
3. **Mapeo a capas**: tabla por requisito o pantalla, indicando la capa que lo implementa.
4. **Archivos**: tabla con `Acción` (crear / modificar), `Ruta`, `Propósito`. Orden por capa: domain, application, infrastructure, features, rutas y providers (`app.routes.ts`, `app.config.ts`), pruebas.
5. **Estado y signals**: signals nuevos o modificados en servicios de estado, y los `computed` derivados.
6. **Rutas y providers**: rutas nuevas y tokens o providers que cambian en `app.config.ts`.
7. **Plan de pruebas**: por cada `CA-xx`, el archivo `*.spec.ts` co-localizado y el `it('should …')` correspondiente. Indicar si se prueba el use case con un port mock, el componente con `TestBed`, o el adaptador HTTP con `HttpTestingController`.
8. **Impacto en documentación**: secciones de `copilot-instructions.md` que habrá que actualizar en `sdd-verify`.
9. **Riesgos y mitigaciones**: dependencias de backend no disponibles, cambios de contrato, regresiones de tema o layout, SSR (la app usa CSR en Azure SWA).
10. **Orden sugerido**: capas en el orden en que deben construirse. `sdd-tasks` lo usará.

## Cierre

0. Aplicar `sdd` sección 3.2 a la sección "Riesgos y mitigaciones": cada riesgo de dependencia se verifica en el back antes de cerrar el plan.
1. Actualizar `spec.md` a `status: planned`.
2. Si el plan revela que la spec no puede cumplirse (por ejemplo, falta un endpoint), documentarlo en el plan y volver a pedir aprobación de la spec.
3. Si no hay bloqueos, continuar con `sdd-tasks`.
