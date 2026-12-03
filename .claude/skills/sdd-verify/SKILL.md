---
name: sdd-verify
description: Fase 5 de SDD para el frontend Angular: verifica un cambio implementado contra su spec (suite de Vitest, build, cobertura de CA-xx, contrato con el backend, convenciones), escribe docs/specs/<slug>/verification.md y sincroniza .github/copilot-instructions.md. Usar cuando tasks.md está completo (status implemented) o para revalidar un cambio.
---

# sdd-verify — Verificación y cierre (frontend)

Confirma que lo implementado cumple la spec. Reporta hallazgos con evidencia real. **No corrige código** salvo que el usuario lo pida: los hallazgos van al reporte.

## Precondiciones

- `spec.md`, `plan.md` y `tasks.md` existen. Lo normal es `status: implemented`.
- Si la spec tiene `backend:` distinto de `ninguno`, la sección **Respuesta del back** del pedido en `c:\Estudio2026\finanzas\finanzas\docpendiente\` debe estar completa. Si no lo está, reportarlo como pendiente. Además, las dudas del back en `docpendiente/` de este repo deben tener **Respuesta del front** completa cuando afecten al cambio.

## Pasos

1. **Suite completa**: `npm test -- --watch=false`. Guardar el resumen (total, fallidos, omitidos). Si falla, registrar la salida del error.

2. **Build**: `npm run build`. Registrar si compila. Un error de TypeScript o de template es un fallo de verificación.

3. **Trazabilidad CA ↔ specs**: por cada `CA-xx`, localizar el `it('should …')` que lo cubre. Clasificar: `cubierto`, `parcial`, `sin cobertura`. Los escenarios de UI que no se pueden probar con Vitest se marcan como `manual` y se describen los pasos para revisarlos.

4. **Contrato con el backend**: comparar las interfaces TypeScript y el adaptador HTTP con la sección de contrato de la spec. Verificar nombres exactos de campos (`transactionDate` al enviar, `date` al recibir) y las rutas contra `environment.apiUrl`. Si la spec tiene `backend:` apuntando a un slug, revisar también su `verification.md` en `c:\Estudio2026\finanzas\finanzas\docs\specs\<slug>\`.

5. **Reglas de arquitectura**: revisar archivos nuevos o modificados con búsquedas simples:
   - `BehaviorSubject` en `application/services/`: debe haber 0.
   - `providedIn` en use cases (`*.use-case.ts`): debe haber 0.
   - Imports de `@angular/` dentro de `domain/`: debe haber 0.
   - NgModules (`@NgModule`): debe haber 0.
   - Colores hexadecimales o `rgb(` en componentes `.scss` o `.html` nuevos: debe haber 0 fuera de las variables de tema.
   - Adaptadores nuevos registrados en `app.config.ts` cuando corresponde.
   - JSDoc presente en clases y métodos públicos nuevos.
   - Cada port nuevo tiene implementación en el adaptador Java y, si existe mock para ese módulo, también en el mock.

6. **Regresión**: confirmar que los criterios de no regresión de la spec tienen specs que siguen en verde. Para pantallas sin pruebas, marcarlas como `manual`.

7. **Sincronizar documentación**: `.github/copilot-instructions.md` es la fuente de verdad y debe reflejar el cambio. Seguir su sección "Regla de auto-actualización":
   - Archivos o carpetas nuevos → árbol de "Estructura de archivos".
   - Rutas nuevas → "Rutas (`app.routes.ts`)".
   - Modelos, ports o adaptadores nuevos → su capa correspondiente.
   - Componentes o features nuevos → sección con layout, signals y convenciones relevantes.
   - Providers o tokens nuevos → "Inyección de dependencias".
   - Variables CSS nuevas → "Sistema de temas".
   - Endpoints consumidos → "Contrato con el backend".
   - Ítems de "Próximos pasos" completados → `[x]`, o nuevos `[ ]`.
   - Cambios en convenciones → "Convenciones — SIEMPRE respetar", solo si el usuario lo indicó.
   - Aplicar la edición mínima con Edit, sin duplicar lo ya documentado, y listarla en el reporte.

8. **Reporte**: escribir `docs/specs/<slug>/verification.md`:

```markdown
---
slug: <slug>
status: verified | failed
fecha: <YYYY-MM-DD>
---

## Resultado de la suite
<total, fallidos, omitidos, comando ejecutado>

## Build
<resultado de npm run build>

## Trazabilidad
| CA | Spec | Estado |
|----|------|--------|

## Contrato con el backend
<coincidencias y diferencias>

## Reglas de arquitectura
<hallazgos con archivo:línea>

## Verificación manual
<escenarios que requieren revisión visual, con pasos>

## Documentación actualizada
<secciones de copilot-instructions.md modificadas>

## Pendientes
<hallazgos que requieren acción>
```

## Cierre

- Si la suite y el build pasan, todos los CA están `cubierto` o `manual` y no hay hallazgos de arquitectura: `status: verified` en `verification.md` y en `spec.md`.
- Si algo falla: `status: failed`, sin marcar nada como verificado. Listar cada pendiente con su evidencia.
- Mensaje final: resultado de suite y build, cobertura de CA, hallazgos, pruebas manuales pendientes y cambios en `copilot-instructions.md`. No afirmar que algo funciona si no se ejecutó.
