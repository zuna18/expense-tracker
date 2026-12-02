import {
  ALERT_THRESHOLD_PERCENT,
  AUTHOR_NAME,
  CATEGORIES,
  evaluateBudget,
  parseMonth,
} from "../../domain";
import { CategorySummary, MonthlySummaryInput, MonthlySummaryOutput } from "../dto";
import { ExpenseRepository } from "../ports/expense-repository";
import { sum } from "./mappers";

export class MonthlySummary {
  constructor(private readonly repo: ExpenseRepository) {}

  async execute(input: MonthlySummaryInput): Promise<MonthlySummaryOutput> {
    const month = parseMonth(input.month);
    const expenses = await this.repo.findExpensesByMonth(month);
    const budgets = await this.repo.findAllBudgets();

    const categories: CategorySummary[] = CATEGORIES.map((category) => {
      const spent = sum(expenses.filter((e) => e.category === category).map((e) => e.amount));
      const budget = budgets.find((b) => b.category === category)?.monthlyAmount;
      return {
        category,
        spent,
        budget: budget ?? null,
        remaining: budget === undefined ? null : sum([budget, -spent]),
        status: evaluateBudget(spent, budget),
      };
    });

    return {
      month,
      author: AUTHOR_NAME,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
      categories,
    };
  }
}
