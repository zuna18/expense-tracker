import { ListExpenses, MonthlySummary, RegisterExpense, SetBudget } from "../../application";
import {
  AUTHOR_NAME,
  ALERT_THRESHOLD_PERCENT,
  CATEGORIES,
  DomainError,
  MAX_EXPENSE_AMOUNT,
} from "../../domain";
import { Presenter } from "../presenters/presenter";

export interface UseCases {
  setBudget: SetBudget;
  registerExpense: RegisterExpense;
  listExpenses: ListExpenses;
  monthlySummary: MonthlySummary;
}

/** Translates raw console input into DTOs and formats the result with a presenter. */
export class ExpenseController {
  constructor(private readonly useCases: UseCases) {}

  welcome(p: Presenter): string {
    return p.welcome(AUTHOR_NAME, ALERT_THRESHOLD_PERCENT, MAX_EXPENSE_AMOUNT, CATEGORIES);
  }

  setBudget(p: Presenter, category: string, amount: string) {
    return this.run(p, async () =>
      p.budgetSet(await this.useCases.setBudget.execute({ category, amount: Number(amount) })),
    );
  }

  registerExpense(
    p: Presenter,
    amount: string,
    category: string,
    date: string,
    description: string,
  ) {
    return this.run(p, async () =>
      p.expenseRegistered(
        await this.useCases.registerExpense.execute({
          amount: Number(amount),
          category,
          date,
          description,
        }),
      ),
    );
  }

  listExpenses(p: Presenter, month: string, category?: string) {
    return this.run(p, async () =>
      p.expenseList(await this.useCases.listExpenses.execute({ month, category })),
    );
  }

  monthlySummary(p: Presenter, month: string) {
    return this.run(p, async () =>
      p.monthlySummary(await this.useCases.monthlySummary.execute({ month })),
    );
  }

  private async run(
    p: Presenter,
    fn: () => Promise<string>,
  ): Promise<{ ok: boolean; output: string }> {
    try {
      return { ok: true, output: await fn() };
    } catch (err) {
      if (err instanceof DomainError) return { ok: false, output: p.error(err.message) };
      throw err;
    }
  }
}
