import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { InvestmentListComponent } from './investment-list.component';
import { AuthStateService } from '../../../core/auth/application/services/auth-state.service';
import { ListInvestmentsUseCase } from '../../../core/investments/application/use-cases/list-investments.use-case';
import { GetInvestmentUseCase } from '../../../core/investments/application/use-cases/get-investment.use-case';
import { CreateInvestmentUseCase } from '../../../core/investments/application/use-cases/create-investment.use-case';
import { UpdateInvestmentUseCase } from '../../../core/investments/application/use-cases/update-investment.use-case';
import { DeleteInvestmentUseCase } from '../../../core/investments/application/use-cases/delete-investment.use-case';
import { RegisterInvestmentContributionUseCase } from '../../../core/investments/application/use-cases/register-investment-contribution.use-case';
import { ListInvestmentContributionsUseCase } from '../../../core/investments/application/use-cases/list-investment-contributions.use-case';
import { GetInvestmentProjectionUseCase } from '../../../core/investments/application/use-cases/get-investment-projection.use-case';
import { GetInvestmentsSummaryUseCase } from '../../../core/investments/application/use-cases/get-investments-summary.use-case';

describe('InvestmentListComponent — entrada a la simulación de tasa (CA-01)', () => {
  let fixture: ComponentFixture<InvestmentListComponent>;
  let router: { navigate: ReturnType<typeof vi.fn> };

  /** Caso de uso mock con `execute` que devuelve una lista vacía */
  const emptyUseCase = (): { execute: ReturnType<typeof vi.fn> } => ({
    execute: vi.fn(() => of({ content: [], totalElements: 0, totalPages: 1, page: 0, size: 50 })),
  });

  beforeEach(() => {
    router = { navigate: vi.fn(() => Promise.resolve(true)) };

    TestBed.configureTestingModule({
      imports: [InvestmentListComponent],
      providers: [
        provideRouter([]),
        { provide: Router, useValue: router },
        { provide: AuthStateService, useValue: { currentUser: () => 'Usuario' } },
        { provide: ListInvestmentsUseCase, useValue: emptyUseCase() },
        { provide: GetInvestmentUseCase, useValue: emptyUseCase() },
        { provide: CreateInvestmentUseCase, useValue: emptyUseCase() },
        { provide: UpdateInvestmentUseCase, useValue: emptyUseCase() },
        { provide: DeleteInvestmentUseCase, useValue: emptyUseCase() },
        { provide: RegisterInvestmentContributionUseCase, useValue: emptyUseCase() },
        { provide: ListInvestmentContributionsUseCase, useValue: emptyUseCase() },
        { provide: GetInvestmentProjectionUseCase, useValue: emptyUseCase() },
        { provide: GetInvestmentsSummaryUseCase, useValue: emptyUseCase() },
      ],
    });

    fixture = TestBed.createComponent(InvestmentListComponent);
    fixture.detectChanges();
  });

  it('should navigate to the required-rate route when the simulate button is clicked', () => {
    const button = fixture.nativeElement.querySelector('[data-testid="open-required-rate"]') as HTMLButtonElement;

    button.click();

    expect(router.navigate).toHaveBeenCalledWith(['/investments', 'required-rate']);
  });
});
