import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SimulateRequiredRateUseCase } from './simulate-required-rate.use-case';
import { INVESTMENT_PORT } from '../../infrastructure/tokens/investment.token';
import { RequiredRateRequest, RequiredRateResult } from '../../domain/models/investment.model';

const request: RequiredRateRequest = {
  amount: 1000000,
  expectedGain: 100000,
  startDate: '2026-12-01',
  targetDate: '2027-12-01',
  compoundingFrequency: 'monthly',
};

const result: RequiredRateResult = {
  amount: 1000000,
  expectedGain: 100000,
  expectedTotal: 1100000,
  startDate: '2026-12-01',
  targetDate: '2027-12-01',
  termDays: 365,
  compoundingFrequency: 'monthly',
  requiredAnnualRate: 9.57,
};

describe('SimulateRequiredRateUseCase', () => {
  let useCase: SimulateRequiredRateUseCase;
  let port: { requiredRate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    port = { requiredRate: vi.fn(() => of(result)) };
    TestBed.configureTestingModule({
      providers: [
        SimulateRequiredRateUseCase,
        { provide: INVESTMENT_PORT, useValue: port },
      ],
    });
    useCase = TestBed.inject(SimulateRequiredRateUseCase);
  });

  it('should call port.requiredRate with the request and return the result', () => {
    let received: RequiredRateResult | undefined;
    useCase.execute(request).subscribe((r) => (received = r));

    expect(port.requiredRate).toHaveBeenCalledWith(request);
    expect(received).toEqual(result);
  });
});
