import { Budget } from "../../domain";
import { SetBudgetInput, SetBudgetOutput } from "../dto";
import { ExpenseRepository } from "../ports/expense-repository";

export class SetBudget {
  constructor(private readonly repo: ExpenseRepository) {}

  async execute(input: SetBudgetInput): Promise<SetBudgetOutput> {
    const budget = Budget.create(input.category, input.amount);
    await this.repo.saveBudget(budget);
    return { category: budget.category, amount: budget.monthlyAmount };
  }
}
