import {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from "../../application";
import { Presenter } from "./presenter";

const json = (value: unknown): string => JSON.stringify(value, null, 2);

export class JsonPresenter implements Presenter {
  welcome(author: string, threshold: number, maxAmount: number, categories: readonly string[]) {
    return json({
      system: "Expense Tracker",
      author,
      alertThresholdPercent: threshold,
      maxExpenseAmount: maxAmount,
      categories,
    });
  }
  budgetSet(out: SetBudgetOutput) {
    return json({ ok: true, budget: out });
  }
  expenseRegistered(out: RegisterExpenseOutput) {
    return json({ ok: true, ...out });
  }
  expenseList(out: ListExpensesOutput) {
    return json(out);
  }
  monthlySummary(out: MonthlySummaryOutput) {
    return json(out);
  }
  error(message: string) {
    return json({ ok: false, error: message });
  }
}
