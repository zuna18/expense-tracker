import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { JsonFileExpenseRepository } from "../../src/adapters/repositories/json-file-expense-repository";
import { Budget, Expense } from "../../src/domain";
import { TODAY } from "../helpers";

describe("JsonFileExpenseRepository (integration)", () => {
  const dir = mkdtempSync(join(tmpdir(), "expenses-"));
  const file = join(dir, "data", "expenses.json");

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("keeps expenses and budgets after creating a new instance (restart)", async () => {
    const first = new JsonFileExpenseRepository(file);
    await first.saveBudget(Budget.create("SERVICIOS", 300));
    await first.saveBudget(Budget.create("SERVICIOS", 350));
    await first.saveExpense(
      Expense.create(
        {
          id: "a1",
          amount: 80,
          category: "SERVICIOS",
          date: "2026-11-15",
          description: "Internet",
        },
        TODAY,
      ),
    );

    const second = new JsonFileExpenseRepository(file);
    const expenses = await second.findExpensesByMonth("2026-11", "SERVICIOS");
    expect(expenses).toHaveLength(1);
    expect(expenses[0].description).toBe("Internet");
    expect((await second.findBudget("SERVICIOS"))?.monthlyAmount).toBe(350);
    expect(await second.findAllBudgets()).toHaveLength(1);
  });
});
