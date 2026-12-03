import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { INVESTMENT_PORT } from '../../infrastructure/tokens/investment.token';
import { Investment, SaveRequiredRateRequest } from '../../domain/models/investment.model';

/**
 * Caso de uso: guardar una simulación de tasa requerida como inversión nueva.
 * No modifica inversiones existentes.
 * @Injectable() sin providedIn — se provee en investments.routes.ts.
 */
@Injectable()
export class SaveRequiredRateUseCase {
  private readonly port = inject(INVESTMENT_PORT);

  /**
   * Crea la inversión a partir de la simulación.
   * @param req Datos de la simulación más nombre y notas
   */
  execute(req: SaveRequiredRateRequest): Observable<Investment> {
    console.log('[SaveRequiredRateUseCase] execute()', req.name);
    return this.port.saveRequiredRate(req).pipe(
      tap(investment => console.log('[SaveRequiredRateUseCase] execute() ← creada', investment.id)),
    );
  }
}
