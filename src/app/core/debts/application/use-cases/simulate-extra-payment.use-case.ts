import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DEBT_PORT } from '../../infrastructure/tokens/debt.token';
import { ExtraPaymentSimulation } from '../../domain/models/debt.model';

/**
 * Caso de uso: simular un abono extraordinario antes de confirmarlo.
 * Solo lectura. No usa DebtStateService: la simulación no debe encender
 * el loading ni el error de la pantalla de deudas.
 * @Injectable() sin providedIn — se provee en debts.routes.ts.
 */
@Injectable()
export class SimulateExtraPaymentUseCase {
  private readonly port = inject(DEBT_PORT);

  /**
   * Pide la simulación del abono al backend.
   * @param debtId ID de la deuda
   * @param totalAmount Monto del abono extraordinario
   */
  execute(debtId: string, totalAmount: number): Observable<ExtraPaymentSimulation> {
    console.log('[SimulateExtraPaymentUseCase] execute()', debtId, totalAmount);
    return this.port.simulateExtraPayment(debtId, totalAmount);
  }
}
