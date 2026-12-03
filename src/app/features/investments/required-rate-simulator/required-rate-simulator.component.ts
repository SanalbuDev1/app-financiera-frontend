import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { SimulateRequiredRateUseCase } from '../../../core/investments/application/use-cases/simulate-required-rate.use-case';
import { SaveRequiredRateUseCase } from '../../../core/investments/application/use-cases/save-required-rate.use-case';
import {
  InvestmentCompoundingFrequency,
  RequiredRateResult,
  SaveRequiredRateRequest,
} from '../../../core/investments/domain/models/investment.model';

/** Fecha local en formato YYYY-MM-DD (no usa toISOString, que está en UTC) */
function todayLocal(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** La fecha objetivo debe ser posterior a la fecha de inicio (YYYY-MM-DD se compara como texto) */
function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const target = group.get('targetDate')?.value;
  if (!start || !target) return null;
  return target > start ? null : { dateRange: true };
}

/** El monto y la ganancia admiten como máximo 2 decimales */
function twoDecimalsValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value !== 'number') return null;
  const scaled = value * 100;
  return Math.abs(scaled - Math.round(scaled)) < 1e-6 ? null : { decimals: true };
}

/**
 * Pantalla para simular la tasa anual requerida de una inversión.
 * El cálculo lo hace el backend: aquí solo se envía el formulario y se muestra la respuesta.
 */
@Component({
  selector: 'app-required-rate-simulator',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './required-rate-simulator.component.html',
  styleUrl: './required-rate-simulator.component.scss',
})
export class RequiredRateSimulatorComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly simulateUseCase = inject(SimulateRequiredRateUseCase);
  private readonly saveUseCase = inject(SaveRequiredRateUseCase);

  /** Formulario de la simulación */
  readonly simulationForm = this.fb.nonNullable.group(
    {
      amount: [0, [Validators.required, Validators.min(0.01), twoDecimalsValidator]],
      expectedGain: [0, [Validators.required, Validators.min(0.01), twoDecimalsValidator]],
      startDate: [todayLocal(), Validators.required],
      targetDate: ['', Validators.required],
      compoundingFrequency: ['monthly' as InvestmentCompoundingFrequency, Validators.required],
    },
    { validators: [dateRangeValidator] },
  );

  /** Resultado vigente del backend (null si no hay o si el formulario cambió) */
  readonly result = signal<RequiredRateResult | null>(null);

  /** Hay cálculo en curso */
  readonly simulating = signal(false);

  /** Mensaje de error del cálculo */
  readonly simulationError = signal<string | null>(null);

  /** El formulario cambió después de un resultado: hay que volver a calcular */
  readonly stale = signal(false);

  /** Estado de validez del formulario como signal */
  private readonly formStatus = toSignal(
    this.simulationForm.statusChanges.pipe(startWith(this.simulationForm.status)),
    { initialValue: this.simulationForm.status },
  );

  /** Se puede calcular con el formulario válido y sin cálculo en curso */
  readonly canCalculate = computed(() => this.formStatus() === 'VALID' && !this.simulating());

  /** Sección de guardado abierta */
  readonly saveOpen = signal(false);

  /** Hay guardado en curso */
  readonly saving = signal(false);

  /** Mensaje de error del guardado */
  readonly saveError = signal<string | null>(null);

  /** La inversión se creó correctamente */
  readonly saveSuccess = signal(false);

  /** Formulario del guardado: nombre obligatorio y notas opcionales */
  readonly saveForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    notes: ['', Validators.maxLength(500)],
  });

  /** Estado de validez del formulario de guardado como signal */
  private readonly saveFormStatus = toSignal(
    this.saveForm.statusChanges.pipe(startWith(this.saveForm.status)),
    { initialValue: this.saveForm.status },
  );

  /** Se puede guardar con resultado vigente, formulario de guardado válido y sin guardado en curso */
  readonly canSave = computed(
    () => this.result() !== null && this.saveFormStatus() === 'VALID' && !this.saving(),
  );

  constructor() {
    // Cualquier cambio invalida el resultado mostrado (RF-05) y cierra el guardado
    this.simulationForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.simulationError.set(null);
        this.saveOpen.set(false);
        if (this.result() !== null) {
          this.result.set(null);
          this.stale.set(true);
        }
      });
  }

  /** Abre el formulario de guardado con el resultado vigente */
  openSave(): void {
    console.log('[RequiredRateSimulatorComponent] openSave()');
    this.saveError.set(null);
    this.saveSuccess.set(false);
    this.saveOpen.set(true);
  }

  /** Cierra el formulario de guardado sin crear nada */
  cancelSave(): void {
    console.log('[RequiredRateSimulatorComponent] cancelSave()');
    this.saveOpen.set(false);
    this.saveError.set(null);
  }

  /** Crea la inversión a partir del resultado vigente y el nombre. No modifica inversiones existentes */
  save(): void {
    const r = this.result();
    this.saveForm.markAllAsTouched();
    if (!r || !this.canSave()) {
      console.log('[RequiredRateSimulatorComponent] save() sin petición: datos incompletos o resultado no vigente');
      return;
    }

    const v = this.saveForm.getRawValue();
    const req: SaveRequiredRateRequest = {
      name: v.name,
      notes: v.notes || undefined,
      amount: r.amount,
      expectedGain: r.expectedGain,
      startDate: r.startDate,
      targetDate: r.targetDate,
      compoundingFrequency: r.compoundingFrequency,
    };
    console.log('[RequiredRateSimulatorComponent] save()', req.name);
    this.saving.set(true);
    this.saveError.set(null);

    this.saveUseCase
      .execute(req)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.saveOpen.set(false);
          this.saveSuccess.set(true);
        },
        error: (err) => {
          console.warn('[RequiredRateSimulatorComponent] save() ← error', err);
          this.saving.set(false);
          this.saveError.set(this.saveErrorMessage(err));
        },
      });
  }

  /** Pide la tasa requerida al backend con los datos del formulario */
  calculate(): void {
    if (!this.canCalculate()) {
      console.log('[RequiredRateSimulatorComponent] calculate() sin petición: formulario inválido');
      return;
    }

    const v = this.simulationForm.getRawValue();
    console.log('[RequiredRateSimulatorComponent] calculate()', v.amount, v.targetDate);
    this.simulating.set(true);
    this.simulationError.set(null);

    this.simulateUseCase
      .execute({
        amount: v.amount,
        expectedGain: v.expectedGain,
        startDate: v.startDate,
        targetDate: v.targetDate,
        compoundingFrequency: v.compoundingFrequency,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (r) => {
          this.result.set(r);
          this.stale.set(false);
          this.simulating.set(false);
        },
        error: (err) => {
          console.warn('[RequiredRateSimulatorComponent] calculate() ← error', err);
          this.simulating.set(false);
          this.simulationError.set(this.errorMessage(err));
        },
      });
  }

  /**
   * Mensaje de error de un campo según §7 de la spec.
   * Solo aparece si el usuario ya tocó o editó el campo.
   */
  fieldError(field: 'amount' | 'expectedGain' | 'startDate' | 'targetDate' | 'name' | 'notes'): string | null {
    const control = field === 'name' || field === 'notes'
      ? this.saveForm.controls[field]
      : this.simulationForm.controls[field];
    if (!control.touched && !control.dirty) return null;

    const errors = control.errors;
    if (!errors) return null;

    if (field === 'amount') {
      return errors['decimals'] ? 'Máximo 2 decimales' : 'Ingresa un monto mayor a 0';
    }
    if (field === 'expectedGain') {
      return errors['decimals'] ? 'Máximo 2 decimales' : 'Ingresa una ganancia mayor a 0';
    }
    if (field === 'startDate') return 'Selecciona la fecha de inicio';
    if (field === 'targetDate') return 'Selecciona la fecha objetivo';
    if (field === 'name') {
      if (errors['required']) return 'El nombre es obligatorio';
      return errors['maxlength'] ? 'Máximo 120 caracteres' : null;
    }
    return errors['maxlength'] ? 'Máximo 500 caracteres' : null;
  }

  /** Formatea un porcentaje con 2 decimales (es-CO) */
  formatPercent(value: number): string {
    return `${new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} %`;
  }

  /** Formatea un monto con 2 decimales (es-CO) */
  formatMoney(value: number): string {
    return `$${new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
  }

  /** Traduce el error del guardado a un mensaje. El formulario conserva sus valores */
  private saveErrorMessage(err: unknown): string {
    const e = err as { status?: number; error?: { message?: string } };
    if (e?.status === 400) return e?.error?.message ?? 'Datos inválidos';
    if (e?.status === 401) return 'Tu sesión no es válida. Inicia sesión de nuevo';
    return 'No se pudo guardar la inversión';
  }

  /** Traduce el error del cálculo a un mensaje. Sin mensaje del backend, usa uno genérico */
  private errorMessage(err: unknown): string {
    const e = err as { status?: number; error?: { message?: string } };
    if (e?.status === 400) return e?.error?.message ?? 'Datos inválidos';
    if (e?.status === 401) return 'Tu sesión no es válida. Inicia sesión de nuevo';
    return 'No se pudo calcular la tasa';
  }
}
