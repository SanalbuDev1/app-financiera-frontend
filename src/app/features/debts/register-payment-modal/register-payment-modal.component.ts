import { Component, DestroyRef, EventEmitter, Input, OnInit, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, Observable, catchError, debounceTime, merge, switchMap, tap } from 'rxjs';
import { RegisterPaymentUseCase } from '../../../core/debts/application/use-cases/register-payment.use-case';
import { SimulateExtraPaymentUseCase } from '../../../core/debts/application/use-cases/simulate-extra-payment.use-case';
import {
  DebtScheduleItem,
  DebtSimulationInput,
  ExtraPaymentSimulation,
  ExtraPaymentStrategy,
  PaymentType,
  RegisterPaymentRequest,
  SimulationStrategyResult,
} from '../../../core/debts/domain/models/debt.model';

/**
 * Modal para registrar un pago (regular o extraordinario) en una deuda.
 * Si es regular, muestra la próxima cuota pendiente como referencia.
 * Si es extraordinario, muestra la simulación del abono (comparación de ambas
 * estrategias) antes de confirmar. La simulación la calcula el backend.
 */
@Component({
  selector: 'app-register-payment-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register-payment-modal.component.html',
  styleUrl: './register-payment-modal.component.scss',
})
export class RegisterPaymentModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly registerPaymentUseCase = inject(RegisterPaymentUseCase);
  private readonly simulateExtraPaymentUseCase = inject(SimulateExtraPaymentUseCase);
  private readonly destroyRef = inject(DestroyRef);

  /** ID de la deuda a la que se registra el pago */
  @Input({ required: true }) debtId!: string;

  /** Próxima cuota pendiente del cronograma (null si no hay) */
  @Input() nextInstallment: DebtScheduleItem | null = null;

  /** Emite al guardar exitosamente */
  @Output() saved = new EventEmitter<void>();

  /** Emite al cancelar o cerrar el modal */
  @Output() closed = new EventEmitter<void>();

  /** Datos de la deuda que el modal necesita para simular (signal interno del @Input) */
  private readonly debtInput = signal<DebtSimulationInput | null>(null);

  /** Datos de la deuda para simular el abono. Si falta alguno, la simulación no está disponible */
  @Input()
  set simulationInput(value: DebtSimulationInput | null) {
    console.log('[RegisterPaymentModalComponent] simulationInput()', value?.id);
    this.debtInput.set(value);
  }
  get simulationInput(): DebtSimulationInput | null {
    return this.debtInput();
  }

  /** Error del servidor al registrar el pago */
  readonly serverError = signal<string | null>(null);

  /** Indica si se está guardando */
  readonly saving = signal(false);

  /** Respuesta de la última simulación (null si no hay) */
  readonly simulation = signal<ExtraPaymentSimulation | null>(null);

  /** Indica si hay una simulación en curso */
  readonly simulationLoading = signal(false);

  /** Mensaje de la sección de simulación cuando no hay resultado (null si no hay error) */
  readonly simulationError = signal<string | null>(null);

  /** True si los datos de la deuda son suficientes para simular (RF-10) */
  readonly simulationInputValid = computed(() => {
    const d = this.debtInput();
    return !!d && !!d.id && d.currentBalance > 0 && d.installmentAmount > 0 && d.remainingInstallments >= 1;
  });

  /** Formulario reactivo del pago */
  readonly form = this.fb.group({
    paymentType:            ['regular' as PaymentType, Validators.required],
    paymentDate:            [new Date().toISOString().substring(0, 10), Validators.required],
    totalAmount:            [null as number | null],
    extraPaymentStrategy:   [null as ExtraPaymentStrategy | null],
    notes:                  [''],
  });

  /** Estrategia elegida, como signal (para resaltar la columna) */
  readonly selectedStrategy = toSignal(
    this.form.get('extraPaymentStrategy')!.valueChanges,
    { initialValue: this.form.get('extraPaymentStrategy')!.value },
  );

  /** Resultado de la estrategia elegida. Si es not_viable, el botón de registro se deshabilita */
  readonly selectedStrategyResult = computed((): SimulationStrategyResult | null => {
    const sim = this.simulation();
    const strategy = this.selectedStrategy();
    return sim?.strategies.find(s => s.strategy === strategy) ?? null;
  });

  /** Tipo de pago activo */
  get paymentType(): PaymentType {
    return this.form.get('paymentType')!.value as PaymentType;
  }

  /** True si el pago es extraordinario */
  get isExtra(): boolean {
    return this.paymentType === 'extra';
  }

  ngOnInit(): void {
    console.log('[RegisterPaymentModalComponent] ngOnInit()', this.debtId);
    // Al cambiar el tipo de pago, actualizar validadores
    this.form.get('paymentType')!.valueChanges.subscribe(type => {
      const amountCtrl = this.form.get('totalAmount')!;
      const strategyCtrl = this.form.get('extraPaymentStrategy')!;
      if (type === 'extra') {
        amountCtrl.setValidators([Validators.required, Validators.min(1)]);
        strategyCtrl.setValidators([Validators.required]);
      } else {
        amountCtrl.clearValidators();
        strategyCtrl.clearValidators();
      }
      amountCtrl.updateValueAndValidity();
      strategyCtrl.updateValueAndValidity();
    });

    // Simulación: cambios de monto o de tipo, con espera de 300 ms.
    // switchMap cancela la petición anterior y descarta respuestas tardías (RF-04, RF-12).
    merge(
      this.form.get('totalAmount')!.valueChanges,
      this.form.get('paymentType')!.valueChanges,
    ).pipe(
      debounceTime(300),
      switchMap(() => this.simulateCurrentAmount()),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe();
  }

  /**
   * Pide la simulación con el monto actual, o limpia el estado si no aplica.
   * Sin monto válido o con pago regular no hay petición (CA-07, CA-08).
   * Sin datos suficientes de la deuda, muestra "no disponible" sin petición (CA-11).
   */
  private simulateCurrentAmount(): Observable<ExtraPaymentSimulation | null> {
    const amountCtrl = this.form.get('totalAmount')!;
    const amount = amountCtrl.value;

    if (!this.isExtra || amountCtrl.invalid || !amount) {
      console.log('[RegisterPaymentModalComponent] simulateCurrentAmount() sin petición');
      this.resetSimulation();
      return EMPTY;
    }

    if (!this.simulationInputValid()) {
      console.warn('[RegisterPaymentModalComponent] simulateCurrentAmount() datos de la deuda incompletos');
      this.resetSimulation();
      this.simulationError.set('Simulación no disponible');
      return EMPTY;
    }

    console.log('[RegisterPaymentModalComponent] simulateCurrentAmount()', amount);
    this.simulationLoading.set(true);
    this.simulationError.set(null);

    return this.simulateExtraPaymentUseCase.execute(this.debtInput()!.id, amount).pipe(
      tap(result => {
        console.log('[RegisterPaymentModalComponent] simulateCurrentAmount() ← éxito');
        this.simulation.set(result);
        this.simulationLoading.set(false);
      }),
      catchError(err => {
        console.warn('[RegisterPaymentModalComponent] simulateCurrentAmount() ← error', err);
        this.resetSimulation();
        this.simulationError.set(this.simulationErrorMessage(err));
        return EMPTY;
      }),
    );
  }

  /**
   * Limpia el resultado y el estado de carga de la simulación.
   */
  private resetSimulation(): void {
    this.simulation.set(null);
    this.simulationLoading.set(false);
    this.simulationError.set(null);
  }

  /**
   * Traduce el error de la simulación a un mensaje. El 409 (sin cuotas pendientes) tiene texto propio.
   */
  private simulationErrorMessage(err: unknown): string {
    const e = err as { status?: number };
    return e?.status === 409 ? 'Esta deuda no tiene cuotas pendientes' : 'Simulación no disponible';
  }

  /**
   * Formatea un número como moneda con 2 decimales (sección de simulación).
   */
  formatMoney2(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  /**
   * Formatea un número como moneda.
   */
  formatAmount(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  /**
   * Formatea una fecha 'YYYY-MM-DD' a formato legible.
   */
  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('es-CO', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  }

  /**
   * Envía el formulario si es válido.
   */
  onSubmit(): void {
    console.log('[RegisterPaymentModalComponent] onSubmit()');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;
    const isExtra = v.paymentType === 'extra';

    // Para regular: enviamos el monto de la próxima cuota (requerido por @NotNull del backend)
    const totalAmount = isExtra
      ? v.totalAmount!
      : (this.nextInstallment?.totalAmount ?? 0);

    const req: RegisterPaymentRequest = {
      paymentType:  v.paymentType as PaymentType,
      paymentDate:  v.paymentDate || undefined,
      totalAmount,
      notes:        v.notes || undefined,
    };

    if (isExtra && v.extraPaymentStrategy) {
      req.extraPaymentStrategy = v.extraPaymentStrategy as ExtraPaymentStrategy;
    }

    console.log('[RegisterPaymentModalComponent] onSubmit() — enviando pago', req.paymentType);
    this.saving.set(true);
    this.serverError.set(null);

    this.registerPaymentUseCase.execute(this.debtId, req).subscribe({
      next: () => {
        console.log('[RegisterPaymentModalComponent] onSubmit() ← éxito');
        this.saving.set(false);
        this.saved.emit();
      },
      error: (err) => {
        console.warn('[RegisterPaymentModalComponent] onSubmit() ← error', err);
        this.saving.set(false);
        const e = err as { status?: number; error?: { message?: string } };
        this.serverError.set(
          e?.status === 409 ? 'Esta deuda ya está saldada o no tiene cuotas pendientes' :
          e?.status === 422 ? 'Esta deuda no tiene cuotas pendientes' :
          e?.status === 400 ? (e?.error?.message ?? 'Datos inválidos') :
          e?.status === 404 ? 'Deuda no encontrada' :
          'Error inesperado, intenta de nuevo',
        );
      },
    });
  }

  /**
   * Cierra el modal sin guardar.
   */
  onClose(): void {
    console.log('[RegisterPaymentModalComponent] onClose()');
    this.closed.emit();
  }
}
