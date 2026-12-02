import { describe, expect, it } from "vitest";
import { DomainError, Expense, MAX_EXPENSE_AMOUNT } from "../../src/domain";
const TODAY = "2026-12-01";

const base = {
  id: "1",
  amount: 50,
  category: "ALIMENTACION",
  date: "2026-11-20",
  description: "Almuerzo",
};

describe("Expense entity — business rules", () => {
  it("creates a valid expense", () => {
    const e = Expense.create(base, TODAY);
    expect(e.amount).toBe(50);
    expect(e.category).toBe("ALIMENTACION");
  });

  it("rejects an amount of zero or less", () => {
    expect(() => Expense.create({ ...base, amount: 0 }, TODAY)).toThrow(DomainError);
    expect(() => Expense.create({ ...base, amount: -10 }, TODAY)).toThrow("mayor que cero");
  });

  it(`rejects an amount above the personalized maximum (${MAX_EXPENSE_AMOUNT} Bs)`, () => {
    expect(() => Expense.create({ ...base, amount: MAX_EXPENSE_AMOUNT + 0.01 }, TODAY)).toThrow(
      `máximo permitido de ${MAX_EXPENSE_AMOUNT} Bs`,
    );
  });

  it("accepts exactly the maximum amount", () => {
    expect(Expense.create({ ...base, amount: MAX_EXPENSE_AMOUNT }, TODAY).amount).toBe(
      MAX_EXPENSE_AMOUNT,
    );
  });

  it("rejects a category that is not one of the 5 categories", () => {
    expect(() => Expense.create({ ...base, category: "VIAJES" }, TODAY)).toThrow("no existe");
  });

  it("normalizes the category to uppercase", () => {
    expect(Expense.create({ ...base, category: "transporte" }, TODAY).category).toBe("TRANSPORTE");
  });

  it("rejects a future date", () => {
    expect(() => Expense.create({ ...base, date: "2026-12-02" }, TODAY)).toThrow(
      "no puede ser futura",
    );
  });

  it("accepts today's date", () => {
    expect(Expense.create({ ...base, date: TODAY }, TODAY).date).toBe(TODAY);
  });

  it("rejects an invalid calendar date", () => {
    expect(() => Expense.create({ ...base, date: "2026-02-30" }, TODAY)).toThrow(DomainError);
  });
});
