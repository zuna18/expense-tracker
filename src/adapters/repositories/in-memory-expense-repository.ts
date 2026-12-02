import { ExpenseRepository } from "../../application";
import { Budget, Category, Expense, monthOf } from "../../domain";

export class InMemoryExpenseRepository implements ExpenseRepository {
  private readonly expenses: Expense[] = [];
  private readonly budgets = new Map<Category, Budget>();

  async saveExpense(expense: Expense): Promise<void> {
    this.expenses.push(expense);
  }

  async findExpensesByMonth(month: string, category?: Category): Promise<Expense[]> {
    return this.expenses.filter(
      (e) => monthOf(e.date) === month && (category === undefined || e.category === category),
    );
  }

  async saveBudget(budget: Budget): Promise<void> {
    this.budgets.set(budget.category, budget);
  }

  async findBudget(category: Category): Promise<Budget | undefined> {
    return this.budgets.get(category);
  }

  async findAllBudgets(): Promise<Budget[]> {
    return [...this.budgets.values()];
  }
}
