import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { JavaInvestmentAdapter } from './java-investment.adapter';
import {
  RequiredRateRequest,
  RequiredRateResult,
  SaveRequiredRateRequest,
} from '../../domain/models/investment.model';

const REQUIRED_RATE_URL = 'http://localhost:9000/api/investments/required-rate';
const SAVE_URL = 'http://localhost:9000/api/investments/required-rate/save';

const request: RequiredRateRequest = {
  amount: 1000000,
  expectedGain: 100000,
  startDate: '2026-12-01',
  targetDate: '2027-12-01',
  compoundingFrequency: 'monthly',
};

const saveRequest: SaveRequiredRateRequest = {
  ...request,
  compoundingFrequency: 'monthly',
  name: 'Meta diciembre 2027',
  notes: 'nota',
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

describe('JavaInvestmentAdapter — required-rate', () => {
  let adapter: JavaInvestmentAdapter;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [JavaInvestmentAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    adapter = TestBed.inject(JavaInvestmentAdapter);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should POST to /api/investments/required-rate with the request body when simulating', () => {
    let received: RequiredRateResult | undefined;
    adapter.requiredRate(request).subscribe((r) => (received = r));

    const req = http.expectOne(REQUIRED_RATE_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(result);

    expect(received).toEqual(result);
  });

  it('should propagate a 401 error from the required-rate endpoint', () => {
    let status: number | undefined;
    adapter.requiredRate(request).subscribe({ error: (err: HttpErrorResponse) => (status = err.status) });

    http.expectOne(REQUIRED_RATE_URL).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);
  });

  it('should POST to /api/investments/required-rate/save with the body when saving', () => {
    let received: unknown;
    adapter.saveRequiredRate(saveRequest).subscribe((inv) => (received = inv));

    const req = http.expectOne(SAVE_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(saveRequest);
    req.flush({ id: 'inv-9', productType: 'inversion', status: 'active' });

    expect(received).toEqual({ id: 'inv-9', productType: 'inversion', status: 'active' });
  });

  it('should propagate a 401 error from the save endpoint', () => {
    let status: number | undefined;
    adapter.saveRequiredRate(saveRequest).subscribe({ error: (err: HttpErrorResponse) => (status = err.status) });

    http.expectOne(SAVE_URL).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);
  });
});
