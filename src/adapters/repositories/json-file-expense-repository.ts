import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { ExpenseRepository } from "../../application";
import { Budget, Category, Expense, monthOf } from "../../domain";

/** Plain records stored on disk (persistence model, never leaves this adapter). */
interface ExpenseRecord {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}
interface BudgetRecord {
  category: string;
  amount: number;
}
interface FileShape {
  expenses: ExpenseRecord[];
  budgets: BudgetRecord[];
}

export class JsonFileExpenseRepository implements ExpenseRepository {
  constructor(private readonly filePath: string) {}

  private async load(): Promise<FileShape> {
    if (!existsSync(this.filePath)) return { expenses: [], budgets: [] };
    const raw = await readFile(this.filePath, "utf-8");
    const data = JSON.parse(raw) as Partial<FileShape>;
    return { expenses: data.expenses ?? [], budgets: data.budgets ?? [] };
  }

  private async persist(data: FileShape): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(data, null, 2), "utf-8");
  }

  async saveExpense(expense: Expense): Promise<void> {
    const data = await this.load();
    data.expenses.push({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
    });
    await this.persist(data);
  }

  async findExpensesByMonth(month: string, category?: Category): Promise<Expense[]> {
    const data = await this.load();
    return data.expenses
      .filter((r) => monthOf(r.date) === month && (!category || r.category === category))
      .map((r) => Expense.restore(r));
  }

  async saveBudget(budget: Budget): Promise<void> {
    const data = await this.load();
    data.budgets = data.budgets.filter((b) => b.category !== budget.category);
    data.budgets.push({ category: budget.category, amount: budget.monthlyAmount });
    await this.persist(data);
  }

  async findBudget(category: Category): Promise<Budget | undefined> {
    const data = await this.load();
    const r = data.budgets.find((b) => b.category === category);
    return r ? Budget.create(r.category, r.amount) : undefined;
  }

  async findAllBudgets(): Promise<Budget[]> {
    const data = await this.load();
    return data.budgets.map((r) => Budget.create(r.category, r.amount));
  }
}
