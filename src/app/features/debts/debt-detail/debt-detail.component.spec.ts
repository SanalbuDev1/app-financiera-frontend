import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { ComponentFixtureAutoDetect } from '@angular/core/testing';
import { DebtDetailComponent } from './debt-detail.component';
import { DebtStateService } from '../../../core/debts/application/services/debt-state.service';
import { GetDebtDetailUseCase } from '../../../core/debts/application/use-cases/get-debt-detail.use-case';
import { UpdateDebtUseCase } from '../../../core/debts/application/use-cases/update-debt.use-case';
import { DeleteDebtUseCase } from '../../../core/debts/application/use-cases/delete-debt.use-case';
import { RegisterPaymentUseCase } from '../../../core/debts/application/use-cases/register-payment.use-case';
import { Debt, DebtDetail } from '../../../core/debts/domain/models/debt.model';

const debt = {
  id: 'debt-1',
  currentBalance: 10000000,
  installmentAmount: 917351.85,
  remainingInstallments: 12,
  frequencyName: 'mensual',
  interestRate: 1.5,
  interestRateType: 'monthly',
} as Debt;

describe('DebtDetailComponent — paymentSimulationInput', () => {
  let component: DebtDetailComponent;
  let state: DebtStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DebtDetailComponent],
      providers: [
        { provide: ComponentFixtureAutoDetect, useValue: false },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'debt-1' }) } } },
        { provide: Router, useValue: { navigate: vi.fn() } },
        { provide: GetDebtDetailUseCase, useValue: { execute: vi.fn() } },
        { provide: UpdateDebtUseCase, useValue: { execute: vi.fn() } },
        { provide: DeleteDebtUseCase, useValue: { execute: vi.fn() } },
        { provide: RegisterPaymentUseCase, useValue: { execute: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(DebtDetailComponent);
    component = fixture.componentInstance;
    state = TestBed.inject(DebtStateService);
  });

  it('should return null when no debt is loaded', () => {
    state.currentDetail.set(null);

    expect(component.paymentSimulationInput()).toBeNull();
  });

  it('should build the simulation input from the loaded debt', () => {
    const detail: DebtDetail = { debt, schedule: [] };
    state.currentDetail.set(detail);

    expect(component.paymentSimulationInput()).toEqual({
      id: 'debt-1',
      currentBalance: 10000000,
      installmentAmount: 917351.85,
      remainingInstallments: 12,
    });
  });
});
