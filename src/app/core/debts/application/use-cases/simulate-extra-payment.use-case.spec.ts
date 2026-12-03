import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { SimulateExtraPaymentUseCase } from './simulate-extra-payment.use-case';
import { DEBT_PORT } from '../../infrastructure/tokens/debt.token';
import { DebtPort } from '../../domain/ports/debt.port';
import { DebtStateService } from '../services/debt-state.service';
import { ExtraPaymentSimulation } from '../../domain/models/debt.model';

const mockSimulation: ExtraPaymentSimulation = {
  debtId: 'debt-1',
  totalAmount: 2000000,
  currentBalance: 10000000,
  balanceAfter: 8000000,
  paidOff: false,
  current: { installment: 917351.85, remainingInstallments: 12, totalInterest: 1008222.2, totalToPay: 11008222.2, endDate: '2027-11-30' },
  strategies: [],
};

describe('SimulateExtraPaymentUseCase', () => {
  let useCase: SimulateExtraPaymentUseCase;
  let port: { simulateExtraPayment: ReturnType<typeof vi.fn> };
  let state: DebtStateService;

  beforeEach(() => {
    port = { simulateExtraPayment: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        SimulateExtraPaymentUseCase,
        { provide: DEBT_PORT, useValue: port as unknown as DebtPort },
      ],
    });
    useCase = TestBed.inject(SimulateExtraPaymentUseCase);
    state = TestBed.inject(DebtStateService);
  });

  it('should call the port with the debt id and the total amount', () => {
    port.simulateExtraPayment.mockReturnValue(of(mockSimulation));

    useCase.execute('debt-1', 2000000).subscribe();

    expect(port.simulateExtraPayment).toHaveBeenCalledWith('debt-1', 2000000);
  });

  it('should return the simulation emitted by the port', () => {
    port.simulateExtraPayment.mockReturnValue(of(mockSimulation));
    let result: ExtraPaymentSimulation | undefined;

    useCase.execute('debt-1', 2000000).subscribe(r => result = r);

    expect(result).toEqual(mockSimulation);
  });

  it('should propagate the error from the port', () => {
    port.simulateExtraPayment.mockReturnValue(throwError(() => ({ status: 409 })));
    let status: number | undefined;

    useCase.execute('debt-1', 2000000).subscribe({ error: err => status = err.status });

    expect(status).toBe(409);
  });

  it('should not touch the global debt state (no loading or error)', () => {
    port.simulateExtraPayment.mockReturnValue(throwError(() => ({ status: 500 })));

    useCase.execute('debt-1', 2000000).subscribe({ error: () => undefined });

    expect(state.loading()).toBe(false);
    expect(state.error()).toBeNull();
  });
});
