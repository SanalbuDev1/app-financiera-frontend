/** Tipos de producto de inversión soportados por el backend */
export type InvestmentProductType = 'ahorro' | 'inversion';

/** Frecuencia de capitalización para productos con interés compuesto */
export type InvestmentCompoundingFrequency = 'monthly' | 'quarterly' | 'yearly';

/** Estado de una inversión */
export type InvestmentStatus = 'active' | 'closed';

/** Tipo de aporte sobre una inversión */
export type InvestmentContributionType = 'regular' | 'extra';

/** Entidad principal de inversión */
export interface Investment {
  id: string;
  name: string;
  productType: InvestmentProductType;
  compoundingFrequency: InvestmentCompoundingFrequency;
  initialAmount: number;
  currentAmount: number;
  annualRate: number;
  startDate: string;
  targetDate: string;
  status: InvestmentStatus;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Aporte realizado sobre una inversión */
export interface InvestmentContribution {
  id: string;
  investmentId: string;
  contributionDate: string;
  amount: number;
  contributionType: InvestmentContributionType;
  notes?: string;
  createdAt?: string;
}

/** Resumen agregado del módulo de inversiones */
export interface InvestmentsSummary {
  totalInvestments: number;
  activeInvestments: number;
  closedInvestments: number;
  totalInitialAmount: number;
  totalCurrentAmount: number;
  totalContributions: number;
  totalProjectedGain: number;
}

/** Resultado de la proyección de una inversión */
export interface InvestmentProjection {
  investmentId: string;
  projectedAmount: number;
  projectedGain: number;
  projectedAtTargetDate: string;
  monthsToTarget: number;
  annualRate: number;
}

/** DTO de creación de inversión */
export interface CreateInvestmentRequest {
  name: string;
  productType: InvestmentProductType;
  compoundingFrequency: InvestmentCompoundingFrequency;
  initialAmount: number;
  annualRate: number;
  startDate: string;
  targetDate: string;
  notes?: string;
}

/** DTO de actualización de inversión */
export interface UpdateInvestmentRequest {
  name: string;
  compoundingFrequency: InvestmentCompoundingFrequency;
  annualRate: number;
  targetDate: string;
  status: InvestmentStatus;
  notes?: string;
}

/** DTO de registro de aporte */
export interface RegisterInvestmentContributionRequest {
  contributionDate: string;
  amount: number;
  contributionType: InvestmentContributionType;
  notes?: string;
}

/** Frecuencia de capitalización de la simulación (opcional; por defecto `monthly`) */
export type RequiredRateCompoundingFrequency = InvestmentCompoundingFrequency;

/** Solicitud para simular la tasa requerida de una inversión (sin persistencia) */
export interface RequiredRateRequest {
  /** Monto a invertir (> 0) */
  amount: number;
  /** Ganancia esperada, bruta (> 0) */
  expectedGain: number;
  /** Fecha de inicio, formato YYYY-MM-DD */
  startDate: string;
  /** Fecha objetivo, formato YYYY-MM-DD (posterior a startDate) */
  targetDate: string;
  /** Frecuencia de capitalización; si se omite, el backend usa `monthly` */
  compoundingFrequency?: RequiredRateCompoundingFrequency;
}

/** Resultado de la simulación de tasa requerida (respuesta del backend, sin cálculo en el cliente) */
export interface RequiredRateResult {
  amount: number;
  expectedGain: number;
  /** Monto objetivo: amount + expectedGain */
  expectedTotal: number;
  startDate: string;
  targetDate: string;
  /** Plazo en días entre startDate y targetDate */
  termDays: number;
  compoundingFrequency: RequiredRateCompoundingFrequency;
  /** Tasa anual nominal requerida, en porcentaje con 2 decimales */
  requiredAnnualRate: number;
}

/** Solicitud para guardar la simulación como inversión */
export interface SaveRequiredRateRequest extends RequiredRateRequest {
  /** Nombre de la inversión (obligatorio, máximo 120 caracteres) */
  name: string;
  /** Notas opcionales (máximo 500 caracteres) */
  notes?: string;
  /** La frecuencia se envía siempre al guardar */
  compoundingFrequency: RequiredRateCompoundingFrequency;
}
