import {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from "../../application";

export interface Presenter {
  welcome(
    author: string,
    threshold: number,
    maxAmount: number,
    categories: readonly string[],
  ): string;
  budgetSet(out: SetBudgetOutput): string;
  expenseRegistered(out: RegisterExpenseOutput): string;
  expenseList(out: ListExpensesOutput): string;
  monthlySummary(out: MonthlySummaryOutput): string;
  error(message: string): string;
}
