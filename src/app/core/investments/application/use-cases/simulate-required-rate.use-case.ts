import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { INVESTMENT_PORT } from '../../infrastructure/tokens/investment.token';
import { RequiredRateRequest, RequiredRateResult } from '../../domain/models/investment.model';

/**
 * Caso de uso: simular la tasa anual requerida para alcanzar una ganancia.
 * Solo lectura: el backend calcula la tasa y no persiste nada.
 * @Injectable() sin providedIn — se provee en investments.routes.ts.
 */
@Injectable()
export class SimulateRequiredRateUseCase {
  private readonly port = inject(INVESTMENT_PORT);

  /**
   * Pide la tasa requerida al backend. El cliente no calcula ningún valor.
   * @param req Monto, ganancia esperada, fechas y frecuencia de la simulación
   */
  execute(req: RequiredRateRequest): Observable<RequiredRateResult> {
    console.log('[SimulateRequiredRateUseCase] execute()', req.amount, req.targetDate);
    return this.port.requiredRate(req).pipe(
      tap(result => console.log('[SimulateRequiredRateUseCase] execute() ← tasa', result.requiredAnnualRate)),
    );
  }
}
