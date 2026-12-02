import { parseCategory, parseMonth } from "../../domain";
import { ListExpensesInput, ListExpensesOutput } from "../dto";
import { ExpenseRepository } from "../ports/expense-repository";
import { sum, toExpenseOutput } from "./mappers";

export class ListExpenses {
  constructor(private readonly repo: ExpenseRepository) {}

  async execute(input: ListExpensesInput): Promise<ListExpensesOutput> {
    const month = parseMonth(input.month);
    const category = input.category ? parseCategory(input.category) : undefined;
    const expenses = await this.repo.findExpensesByMonth(month, category);
    const sorted = [...expenses].sort((a, b) => a.date.localeCompare(b.date));
    return {
      month,
      category: category ?? null,
      expenses: sorted.map(toExpenseOutput),
      total: sum(sorted.map((e) => e.amount)),
    };
  }
}
