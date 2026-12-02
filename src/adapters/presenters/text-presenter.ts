import {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from "../../application";
import { Presenter } from "./presenter";

const bs = (n: number | null): string => (n === null ? "-" : `${n.toFixed(2)} Bs`);
const line = "=".repeat(64);

export class TextPresenter implements Presenter {
  welcome(author: string, threshold: number, maxAmount: number, categories: readonly string[]) {
    return [
      line,
      "  CONTROL DE GASTOS PERSONALES",
      `  Autor: ${author}`,
      `  Umbral de alerta: ${threshold} %   |   Monto máximo por gasto: ${maxAmount} Bs`,
      `  Categorías: ${categories.join(", ")}`,
      line,
    ].join("\n");
  }

  budgetSet(out: SetBudgetOutput) {
    return `✔ Presupuesto de ${out.category} definido en ${bs(out.amount)} por mes.`;
  }

  expenseRegistered(out: RegisterExpenseOutput) {
    const e = out.expense;
    const lines = [
      `✔ Gasto registrado [${e.id}]: ${bs(e.amount)} en ${e.category} el ${e.date} (${e.description})`,
      `  Total de ${e.category} en ${e.date.slice(0, 7)}: ${bs(out.monthTotal)} de ${bs(out.budget)}` +
        (out.budget
          ? ` (${((out.monthTotal / out.budget) * 100).toFixed(1)} %)`
          : " (sin presupuesto)"),
    ];
    if (out.alert === "EXCEDIDO")
      lines.push("  ⚠ ALERTA: EXCEDIDO — se superó el 100 % del presupuesto.");
    if (out.alert === "CERCA DEL LÍMITE")
      lines.push(
        `  ⚠ ALERTA: CERCA DEL LÍMITE — se alcanzó el umbral de ${out.alertThresholdPercent} %.`,
      );
    return lines.join("\n");
  }

  expenseList(out: ListExpensesOutput) {
    const title = `Gastos de ${out.month}${out.category ? ` — ${out.category}` : ""}`;
    if (out.expenses.length === 0) return `${title}\n  (no hay gastos registrados)`;
    const rows = out.expenses.map(
      (e) => `  ${e.date}  ${e.category.padEnd(16)} ${bs(e.amount).padStart(12)}  ${e.description}`,
    );
    return [title, ...rows, `  ${"TOTAL".padEnd(28)} ${bs(out.total).padStart(12)}`].join("\n");
  }

  monthlySummary(out: MonthlySummaryOutput) {
    const header = `  ${"CATEGORÍA".padEnd(16)}${"GASTADO".padStart(13)}${"PRESUPUESTO".padStart(14)}${"RESTANTE".padStart(13)}  ESTADO`;
    const rows = out.categories.map(
      (c) =>
        `  ${c.category.padEnd(16)}${bs(c.spent).padStart(13)}${bs(c.budget).padStart(14)}${bs(c.remaining).padStart(13)}  ${c.status}`,
    );
    return [
      line,
      `  RESUMEN MENSUAL ${out.month} — ${out.author}`,
      `  Umbral de alerta: ${out.alertThresholdPercent} %`,
      line,
      header,
      ...rows,
      line,
    ].join("\n");
  }

  error(message: string) {
    return `✖ Error: ${message}`;
  }
}
