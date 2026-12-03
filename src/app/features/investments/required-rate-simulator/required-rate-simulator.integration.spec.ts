import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RequiredRateSimulatorComponent } from './required-rate-simulator.component';
import { SimulateRequiredRateUseCase } from '../../../core/investments/application/use-cases/simulate-required-rate.use-case';
import { SaveRequiredRateUseCase } from '../../../core/investments/application/use-cases/save-required-rate.use-case';
import { INVESTMENT_PORT } from '../../../core/investments/infrastructure/tokens/investment.token';
import { JavaInvestmentAdapter } from '../../../core/investments/infrastructure/adapters/java-investment.adapter';

const REQUIRED_RATE_URL = 'http://localhost:9000/api/investments/required-rate';
const SAVE_URL = 'http://localhost:9000/api/investments/required-rate/save';

const simulated = {
  amount: 1000000,
  expectedGain: 100000,
  expectedTotal: 1100000,
  startDate: '2026-12-01',
  targetDate: '2027-12-01',
  termDays: 365,
  compoundingFrequency: 'monthly',
  requiredAnnualRate: 9.57,
};

/**
 * Flujo completo del simulador con los casos de uso reales y el adaptador real.
 * Solo se mockea HTTP con HttpTestingController.
 */
describe('RequiredRateSimulator — flujo completo simular y guardar', () => {
  let fixture: ComponentFixture<RequiredRateSimulatorComponent>;
  let component: RequiredRateSimulatorComponent;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RequiredRateSimulatorComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: INVESTMENT_PORT, useClass: JavaInvestmentAdapter },
        SimulateRequiredRateUseCase,
        SaveRequiredRateUseCase,
      ],
    });

    fixture = TestBed.createComponent(RequiredRateSimulatorComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
  });

  it('should simulate without saving, then save the simulation as an investment (CA-02, CA-07, CA-11)', () => {
    // Given: formulario válido
    component.simulationForm.patchValue({
      amount: 1000000,
      expectedGain: 100000,
      startDate: '2026-12-01',
      targetDate: '2027-12-01',
      compoundingFrequency: 'monthly',
    });

    // When: calcula
    component.calculate();

    // Then: una sola petición de simulación, y ninguna de guardado (CA-11)
    const simulation = http.expectOne(REQUIRED_RATE_URL);
    expect(simulation.request.method).toBe('POST');
    expect(simulation.request.body).toEqual({
      amount: 1000000,
      expectedGain: 100000,
      startDate: '2026-12-01',
      targetDate: '2027-12-01',
      compoundingFrequency: 'monthly',
    });
    simulation.flush(simulated);
    fixture.detectChanges();

    // CA-02: la tasa viene del backend, sin recalcular
    expect(component.result()?.requiredAnnualRate).toBe(9.57);
    expect(fixture.nativeElement.textContent).toContain('9,57');
    http.expectNone(SAVE_URL);

    // When: guarda con nombre
    component.openSave();
    component.saveForm.patchValue({ name: 'Meta diciembre 2027', notes: '' });
    component.save();

    // Then: POST de guardado con los datos de la simulación vigente (CA-07)
    const save = http.expectOne(SAVE_URL);
    expect(save.request.method).toBe('POST');
    expect(save.request.body).toEqual({
      name: 'Meta diciembre 2027',
      notes: undefined,
      amount: 1000000,
      expectedGain: 100000,
      startDate: '2026-12-01',
      targetDate: '2027-12-01',
      compoundingFrequency: 'monthly',
    });
    save.flush({ id: 'inv-9', productType: 'inversion', status: 'active' });
    fixture.detectChanges();

    expect(component.saveSuccess()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Inversión creada');
  });
});
