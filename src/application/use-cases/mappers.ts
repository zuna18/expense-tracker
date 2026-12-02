import { Expense } from "../../domain";
import { ExpenseOutput } from "../dto";

export function toExpenseOutput(e: Expense): ExpenseOutput {
  return {
    id: e.id,
    amount: e.amount,
    category: e.category,
    date: e.date,
    description: e.description,
  };
}

export function sum(values: number[]): number {
  return Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100;
}
