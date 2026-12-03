import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { JavaDebtAdapter } from './java-debt.adapter';
import { ExtraPaymentSimulation } from '../../domain/models/debt.model';

const SIMULATION_URL = 'http://localhost:9000/api/debts/debt-1/extra-payment-simulation';

const mockSimulation: ExtraPaymentSimulation = {
  debtId: 'debt-1',
  totalAmount: 2000000,
  currentBalance: 10000000,
  balanceAfter: 8000000,
  paidOff: false,
  current: {
    installment: 917351.85,
    remainingInstallments: 12,
    totalInterest: 1008222.2,
    totalToPay: 11008222.2,
    endDate: '2027-11-30',
  },
  strategies: [
    {
      strategy: 'reduce_installment',
      status: 'ok',
      reason: null,
      installment: 733439.94,
      remainingInstallments: 12,
      totalInterest: 801279.28,
      totalToPay: 8801279.28,
      endDate: '2027-11-30',
      interestSaving: 206942.92,
    },
    {
      strategy: 'reduce_term',
      status: 'ok',
      reason: null,
      installment: 867473.42,
      remainingInstallments: 10,
      totalInterest: 674734.2,
      totalToPay: 8674734.2,
      endDate: '2027-09-30',
      interestSaving: 333488,
    },
  ],
};

describe('JavaDebtAdapter.simulateExtraPayment', () => {
  let adapter: JavaDebtAdapter;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        JavaDebtAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    adapter = TestBed.inject(JavaDebtAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should make GET request to the simulation endpoint with totalAmount', () => {
    adapter.simulateExtraPayment('debt-1', 2000000).subscribe();

    const req = httpTesting.expectOne(r =>
      r.url === SIMULATION_URL && r.params.get('totalAmount') === '2000000'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockSimulation);
  });

  it('should return the response body unchanged', () => {
    let result: ExtraPaymentSimulation | undefined;
    adapter.simulateExtraPayment('debt-1', 2000000).subscribe(r => result = r);

    httpTesting.expectOne(r => r.url === SIMULATION_URL).flush(mockSimulation);

    expect(result).toEqual(mockSimulation);
  });

  it('should send only totalAmount as query param, with no other params', () => {
    adapter.simulateExtraPayment('debt-1', 1000000).subscribe();

    const req = httpTesting.expectOne(r => r.url === SIMULATION_URL);
    expect(req.request.params.keys()).toEqual(['totalAmount']);
    req.flush(mockSimulation);
  });

  it('should send only GET requests when simulating (no POST, PUT, PATCH or DELETE)', () => {
    adapter.simulateExtraPayment('debt-1', 2000000).subscribe();

    const req = httpTesting.expectOne(r => r.url === SIMULATION_URL);
    expect(req.request.method).toBe('GET');
    expect(req.request.body).toBeNull();
    req.flush(mockSimulation);
  });

  it('should propagate a 409 error when the debt has no pending installments', () => {
    let status: number | undefined;
    adapter.simulateExtraPayment('debt-1', 2000000).subscribe({
      error: err => status = err.status,
    });

    httpTesting.expectOne(r => r.url === SIMULATION_URL)
      .flush(null, { status: 409, statusText: 'Conflict' });

    expect(status).toBe(409);
  });
});
