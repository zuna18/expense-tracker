import { BudgetStatus } from "../domain";

export interface SetBudgetInput {
  category: string;
  amount: number;
}
export interface SetBudgetOutput {
  category: string;
  amount: number;
}

export interface RegisterExpenseInput {
  amount: number;
  category: string;
  date: string;
  description: string;
}
export type ExpenseAlert = "CERCA DEL LÍMITE" | "EXCEDIDO" | null;
export interface ExpenseOutput {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}
export interface RegisterExpenseOutput {
  expense: ExpenseOutput;
  monthTotal: number;
  budget: number | null;
  alert: ExpenseAlert;
  alertThresholdPercent: number;
}

export interface ListExpensesInput {
  month: string;
  category?: string;
}
export interface ListExpensesOutput {
  month: string;
  category: string | null;
  expenses: ExpenseOutput[];
  total: number;
}

export interface MonthlySummaryInput {
  month: string;
}
export interface CategorySummary {
  category: string;
  spent: number;
  budget: number | null;
  remaining: number | null;
  status: BudgetStatus;
}
export interface MonthlySummaryOutput {
  month: string;
  author: string;
  alertThresholdPercent: number;
  categories: CategorySummary[];
}
