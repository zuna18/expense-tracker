import { Budget, Category, Expense } from "../../domain";

/** Data access contract defined by the core; implemented by outer layers. */
export interface ExpenseRepository {
  saveExpense(expense: Expense): Promise<void>;
  findExpensesByMonth(month: string, category?: Category): Promise<Expense[]>;
  saveBudget(budget: Budget): Promise<void>;
  findBudget(category: Category): Promise<Budget | undefined>;
  findAllBudgets(): Promise<Budget[]>;
}
