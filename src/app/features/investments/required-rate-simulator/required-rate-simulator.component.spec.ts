import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { RequiredRateSimulatorComponent } from './required-rate-simulator.component';
import { SimulateRequiredRateUseCase } from '../../../core/investments/application/use-cases/simulate-required-rate.use-case';
import { SaveRequiredRateUseCase } from '../../../core/investments/application/use-cases/save-required-rate.use-case';
import { RequiredRateResult } from '../../../core/investments/domain/models/investment.model';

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

const validInput = {
  amount: 1000000,
  expectedGain: 100000,
  startDate: '2026-12-01',
  targetDate: '2027-12-01',
  compoundingFrequency: 'monthly' as const,
};

describe('RequiredRateSimulatorComponent — formulario, cálculo y resultado', () => {
  let fixture: ComponentFixture<RequiredRateSimulatorComponent>;
  let component: RequiredRateSimulatorComponent;
  let simulate: { execute: ReturnType<typeof vi.fn> };
  let save: { execute: ReturnType<typeof vi.fn> };

  const calculateButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('[data-testid="calculate"]');

  beforeEach(() => {
    simulate = { execute: vi.fn(() => of(result)) };
    save = { execute: vi.fn(() => of({})) };

    TestBed.configureTestingModule({
      imports: [RequiredRateSimulatorComponent],
      providers: [
        provideRouter([]),
        { provide: SimulateRequiredRateUseCase, useValue: simulate },
        { provide: SaveRequiredRateUseCase, useValue: save },
      ],
    });

    fixture = TestBed.createComponent(RequiredRateSimulatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /** Rellena el formulario con datos válidos */
  const fillValid = (): void => {
    component.simulationForm.patchValue(validInput);
    fixture.detectChanges();
  };

  it('should show the form with monthly frequency and a disabled calculate button (CA-01)', () => {
    expect(component.simulationForm.controls.compoundingFrequency.value).toBe('monthly');
    expect(component.canCalculate()).toBe(false);
    expect(calculateButton().disabled).toBe(true);
  });

  it('should show required rate 9,57 %, expected total and term days from the backend (CA-02)', () => {
    fillValid();
    component.calculate();
    fixture.detectChanges();

    expect(simulate.execute).toHaveBeenCalledTimes(1);
    expect(component.result()).toEqual(result);
    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('9,57');
    expect(text).toContain('365');
  });

  it('should send compoundingFrequency yearly when selected (CA-03)', () => {
    fillValid();
    component.simulationForm.patchValue({ compoundingFrequency: 'yearly' });

    component.calculate();

    expect(simulate.execute).toHaveBeenCalledWith(
      expect.objectContaining({ compoundingFrequency: 'yearly' }),
    );
  });

  it('should clear the result and show the recalculate message when a field changes (CA-04)', () => {
    fillValid();
    component.calculate();
    fixture.detectChanges();

    component.simulationForm.patchValue({ amount: 2000000 });
    fixture.detectChanges();

    expect(component.result()).toBeNull();
    expect(component.stale()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Vuelve a calcular para guardar');
  });

  it('should not send the request when targetDate is not after startDate (CA-05)', () => {
    fillValid();
    component.simulationForm.patchValue({ targetDate: '2026-12-01' });
    fixture.detectChanges();

    expect(component.canCalculate()).toBe(false);
    component.calculate();

    expect(simulate.execute).not.toHaveBeenCalled();
  });

  it('should show the backend error and keep the form values when calculation fails (CA-06)', () => {
    simulate.execute.mockReturnValueOnce(
      throwError(() => ({ status: 400, error: { message: 'Datos inválidos' } })),
    );
    fillValid();

    component.calculate();
    fixture.detectChanges();

    expect(component.result()).toBeNull();
    expect(component.simulationError()).toBe('Datos inválidos');
    expect(component.simulationForm.controls.amount.value).toBe(1000000);
    expect(fixture.nativeElement.textContent).toContain('Datos inválidos');
  });

  it('should not call the save use case when calculating (CA-11)', () => {
    fillValid();

    component.calculate();

    expect(save.execute).not.toHaveBeenCalled();
  });

  it('should not show a result when calculation fails with 401 (CA-12)', () => {
    simulate.execute.mockReturnValueOnce(throwError(() => ({ status: 401 })));
    fillValid();

    component.calculate();

    expect(component.result()).toBeNull();
    expect(component.simulationError()).not.toBeNull();
  });

  describe('guardado', () => {
    /** Calcula una vez para tener resultado vigente y abre el guardado */
    const calculateAndOpenSave = (): void => {
      fillValid();
      component.calculate();
      fixture.detectChanges();
      component.openSave();
      fixture.detectChanges();
    };

    it('should save with the given name and show success when confirmed (CA-07)', () => {
      calculateAndOpenSave();
      component.saveForm.patchValue({ name: 'Meta diciembre 2027', notes: 'nota' });

      component.save();
      fixture.detectChanges();

      expect(save.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Meta diciembre 2027',
          amount: 1000000,
          compoundingFrequency: 'monthly',
          notes: 'nota',
        }),
      );
      expect(component.saveSuccess()).toBe(true);
      expect(fixture.nativeElement.textContent).toContain('Inversión creada');
    });

    it('should not call save and show the name error when name is empty (CA-08)', () => {
      calculateAndOpenSave();

      component.save();
      fixture.detectChanges();

      expect(save.execute).not.toHaveBeenCalled();
      expect(fixture.nativeElement.textContent).toContain('El nombre es obligatorio');
    });

    it('should show the save error and keep name and notes when backend returns 400 (CA-09)', () => {
      save.execute.mockReturnValueOnce(
        throwError(() => ({ status: 400, error: { message: 'Nombre inválido' } })),
      );
      calculateAndOpenSave();
      component.saveForm.patchValue({ name: 'Meta diciembre 2027', notes: 'nota' });

      component.save();
      fixture.detectChanges();

      expect(component.saveError()).toBe('Nombre inválido');
      expect(component.saveSuccess()).toBe(false);
      expect(component.saveForm.controls.name.value).toBe('Meta diciembre 2027');
      expect(component.saveForm.controls.notes.value).toBe('nota');
    });

    it('should close the save section without calling the use case on cancel (CA-10)', () => {
      calculateAndOpenSave();

      component.cancelSave();
      fixture.detectChanges();

      expect(component.saveOpen()).toBe(false);
      expect(save.execute).not.toHaveBeenCalled();
      expect(component.result()).not.toBeNull();
    });
  });

  describe('validación de campos (§7 de la spec)', () => {
    /** Marca el control como tocado y actualiza el DOM */
    const touch = (name: string): void => {
      const control = component.simulationForm.get(name) ?? component.saveForm.get(name);
      control?.markAsTouched();
      control?.markAsDirty();
      fixture.detectChanges();
    };

    it('should show the amount message when amount is not greater than 0', () => {
      component.simulationForm.patchValue({ amount: 0 });
      touch('amount');

      expect(fixture.nativeElement.textContent).toContain('Ingresa un monto mayor a 0');
    });

    it('should show the gain message when expectedGain is not greater than 0', () => {
      component.simulationForm.patchValue({ expectedGain: 0 });
      touch('expectedGain');

      expect(fixture.nativeElement.textContent).toContain('Ingresa una ganancia mayor a 0');
    });

    it('should reject amounts with more than 2 decimals', () => {
      component.simulationForm.patchValue({ amount: 1000.555 });
      touch('amount');

      expect(component.simulationForm.controls.amount.invalid).toBe(true);
      expect(fixture.nativeElement.textContent).toContain('Máximo 2 decimales');
    });

    it('should accept amounts with 2 decimals', () => {
      component.simulationForm.patchValue({ amount: 1000.55 });

      expect(component.simulationForm.controls.amount.valid).toBe(true);
    });

    it('should show the start date message when startDate is empty', () => {
      component.simulationForm.patchValue({ startDate: '' });
      touch('startDate');

      expect(fixture.nativeElement.textContent).toContain('Selecciona la fecha de inicio');
    });

    it('should show the target date message when targetDate is empty', () => {
      component.simulationForm.patchValue({ targetDate: '' });
      touch('targetDate');

      expect(fixture.nativeElement.textContent).toContain('Selecciona la fecha objetivo');
    });

    it('should show the max length message when the name exceeds 120 characters', () => {
      component.openSave();
      fixture.detectChanges();
      component.saveForm.patchValue({ name: 'a'.repeat(121) });
      touch('name');

      expect(fixture.nativeElement.textContent).toContain('Máximo 120 caracteres');
    });

    it('should show the max length message when the notes exceed 500 characters', () => {
      component.openSave();
      fixture.detectChanges();
      component.saveForm.patchValue({ notes: 'a'.repeat(501) });
      touch('notes');

      expect(fixture.nativeElement.textContent).toContain('Máximo 500 caracteres');
    });
  });

  describe('encabezado y guía (rediseño)', () => {
    it('should show the guide text in the result column before any calculation (CA-04)', () => {
      const guide: HTMLElement | null = fixture.nativeElement.querySelector('[data-testid="result-guide"]');

      expect(guide).not.toBeNull();
      expect(guide?.textContent).toContain('Completa los datos');
      expect(fixture.nativeElement.querySelector('.required-rate__result')).toBeNull();
    });

    it('should link back to the investments list from the header (CA-12)', () => {
      const link = fixture.nativeElement.querySelector('.page-header a[href="/investments"]');

      expect(link).not.toBeNull();
      expect(link.textContent).toContain('Volver a inversiones');
    });
  });
});
