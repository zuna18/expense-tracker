import { ALERT_THRESHOLD_PERCENT } from "./rules";

export type BudgetStatus = "OK" | "CERCA DEL LÍMITE" | "EXCEDIDO" | "SIN PRESUPUESTO";

/** Compares the spent total against the budget using the personalized threshold. */
export function evaluateBudget(spent: number, budget: number | undefined): BudgetStatus {
  if (budget === undefined) return "SIN PRESUPUESTO";
  const percent = (spent / budget) * 100;
  if (percent > 100) return "EXCEDIDO";
  if (percent >= ALERT_THRESHOLD_PERCENT) return "CERCA DEL LÍMITE";
  return "OK";
}
