import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryExpenseRepository } from "../../src/adapters/repositories/in-memory-expense-repository";
import { ListExpenses, MonthlySummary, RegisterExpense, SetBudget } from "../../src/application";
import {
  ALERT_THRESHOLD_PERCENT,
  AUTHOR_NAME,
  DomainError,
  MAX_EXPENSE_AMOUNT,
} from "../../src/domain";
import { fixedClock, sequentialIds } from "../helpers";

describe("Use cases with the in-memory repository", () => {
  let repo: InMemoryExpenseRepository;
  let setBudget: SetBudget;
  let register: RegisterExpense;

  // Budget of 1000 Bs so that each step stays under the personalized max amount.
  const BUDGET = 1000;
  const nearAmount = (BUDGET * ALERT_THRESHOLD_PERCENT) / 100;

  const add = (amount: number, date = "2026-11-10", category = "ALIMENTACION") =>
    register.execute({ amount, category, date, description: "test" });

  const addInChunks = async (total: number) => {
    let left = total;
    while (left > 0) {
      const chunk = Math.min(left, MAX_EXPENSE_AMOUNT);
      await add(chunk);
      left -= chunk;
    }
  };

  beforeEach(() => {
    repo = new InMemoryExpenseRepository();
    setBudget = new SetBudget(repo);
    register = new RegisterExpense(repo, fixedClock, sequentialIds());
  });

  it("defines and then modifies a category budget", async () => {
    await setBudget.execute({ category: "alimentacion", amount: 500 });
    await setBudget.execute({ category: "ALIMENTACION", amount: BUDGET });
    expect((await repo.findBudget("ALIMENTACION"))?.monthlyAmount).toBe(BUDGET);
  });

  it("registers without alert when the category has no budget", async () => {
    const out = await add(50);
    expect(out.alert).toBeNull();
    expect(out.budget).toBeNull();
  });

  it("raises CERCA DEL LÍMITE when the monthly total reaches the threshold", async () => {
    await setBudget.execute({ category: "ALIMENTACION", amount: BUDGET });
    await addInChunks(nearAmount - 10);
    const out = await add(10);
    expect(out.monthTotal).toBe(nearAmount);
    expect(out.alert).toBe("CERCA DEL LÍMITE");
  });

  it("raises EXCEDIDO but still stores the expense when over 100 %", async () => {
    await setBudget.execute({ category: "ALIMENTACION", amount: BUDGET });
    await addInChunks(BUDGET);
    const out = await add(1);
    expect(out.alert).toBe("EXCEDIDO");
    const stored = await repo.findExpensesByMonth("2026-11", "ALIMENTACION");
    expect(stored.some((e) => e.id === out.expense.id)).toBe(true);
  });

  it("only accumulates expenses of the same month", async () => {
    await setBudget.execute({ category: "ALIMENTACION", amount: BUDGET });
    await add(MAX_EXPENSE_AMOUNT, "2026-10-05");
    const out = await add(10, "2026-11-05");
    expect(out.monthTotal).toBe(10);
    expect(out.alert).toBeNull();
  });

  it("does not store an expense that breaks a business rule", async () => {
    await expect(add(0)).rejects.toThrow(DomainError);
    expect(await repo.findExpensesByMonth("2026-11")).toHaveLength(0);
  });

  it("lists the expenses of a month with an optional category filter", async () => {
    await add(20, "2026-11-03", "TRANSPORTE");
    await add(30, "2026-11-01", "ALIMENTACION");
    await add(40, "2026-10-01", "ALIMENTACION");
    const all = await new ListExpenses(repo).execute({ month: "2026-11" });
    expect(all.expenses.map((e) => e.date)).toEqual(["2026-11-01", "2026-11-03"]);
    expect(all.total).toBe(50);
    const filtered = await new ListExpenses(repo).execute({
      month: "2026-11",
      category: "transporte",
    });
    expect(filtered.expenses).toHaveLength(1);
  });

  it("builds the monthly summary with every status", async () => {
    await setBudget.execute({ category: "ALIMENTACION", amount: 100 });
    await setBudget.execute({ category: "TRANSPORTE", amount: 100 });
    await setBudget.execute({ category: "EDUCACION", amount: 100 });
    await add(10, "2026-11-02", "ALIMENTACION");
    await add(ALERT_THRESHOLD_PERCENT, "2026-11-02", "TRANSPORTE");
    await add(100, "2026-11-02", "EDUCACION");
    await add(50, "2026-11-03", "EDUCACION");
    const out = await new MonthlySummary(repo).execute({ month: "2026-11" });
    const status = Object.fromEntries(out.categories.map((c) => [c.category, c.status]));
    expect(out.author).toBe(AUTHOR_NAME);
    expect(out.categories).toHaveLength(5);
    expect(status).toMatchObject({
      ALIMENTACION: "OK",
      TRANSPORTE: "CERCA DEL LÍMITE",
      EDUCACION: "EXCEDIDO",
      SERVICIOS: "SIN PRESUPUESTO",
    });
    expect(out.categories.find((c) => c.category === "ALIMENTACION")?.remaining).toBe(90);
  });
});
