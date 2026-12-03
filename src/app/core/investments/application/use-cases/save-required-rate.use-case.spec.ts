import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SaveRequiredRateUseCase } from './save-required-rate.use-case';
import { INVESTMENT_PORT } from '../../infrastructure/tokens/investment.token';
import { Investment, SaveRequiredRateRequest } from '../../domain/models/investment.model';

const request: SaveRequiredRateRequest = {
  name: 'Meta diciembre 2027',
  amount: 1000000,
  expectedGain: 100000,
  startDate: '2026-12-01',
  targetDate: '2027-12-01',
  compoundingFrequency: 'monthly',
  notes: 'nota',
};

const created = {
  id: 'inv-9',
  name: 'Meta diciembre 2027',
  productType: 'inversion',
  status: 'active',
  initialAmount: 1000000,
  currentAmount: 1000000,
  annualRate: 9.57,
} as Investment;

describe('SaveRequiredRateUseCase', () => {
  let useCase: SaveRequiredRateUseCase;
  let port: { saveRequiredRate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    port = { saveRequiredRate: vi.fn(() => of(created)) };
    TestBed.configureTestingModule({
      providers: [
        SaveRequiredRateUseCase,
        { provide: INVESTMENT_PORT, useValue: port },
      ],
    });
    useCase = TestBed.inject(SaveRequiredRateUseCase);
  });

  it('should call port.saveRequiredRate and return the created investment', () => {
    let received: Investment | undefined;
    useCase.execute(request).subscribe((inv) => (received = inv));

    expect(port.saveRequiredRate).toHaveBeenCalledWith(request);
    expect(received).toEqual(created);
  });
});
