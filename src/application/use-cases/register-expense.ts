import { ALERT_THRESHOLD_PERCENT, Expense, evaluateBudget, monthOf } from "../../domain";
import { ExpenseAlert, RegisterExpenseInput, RegisterExpenseOutput } from "../dto";
import { Clock } from "../ports/clock";
import { ExpenseRepository } from "../ports/expense-repository";
import { IdGenerator } from "../ports/id-generator";
import { sum, toExpenseOutput } from "./mappers";

export class RegisterExpense {
  constructor(
    private readonly repo: ExpenseRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async execute(input: RegisterExpenseInput): Promise<RegisterExpenseOutput> {
    const expense = Expense.create({ id: this.ids.next(), ...input }, this.clock.today());
    await this.repo.saveExpense(expense);

    const month = monthOf(expense.date);
    const sameMonth = await this.repo.findExpensesByMonth(month, expense.category);
    const monthTotal = sum(sameMonth.map((e) => e.amount));
    const budget = await this.repo.findBudget(expense.category);
    const status = evaluateBudget(monthTotal, budget?.monthlyAmount);
    const alert: ExpenseAlert =
      status === "EXCEDIDO" || status === "CERCA DEL LÍMITE" ? status : null;

    return {
      expense: toExpenseOutput(expense),
      monthTotal,
      budget: budget?.monthlyAmount ?? null,
      alert,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
    };
  }
}
