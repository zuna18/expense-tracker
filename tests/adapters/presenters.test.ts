import { describe, expect, it } from "vitest";
import { JsonPresenter } from "../../src/adapters/presenters/json-presenter";
import { TextPresenter } from "../../src/adapters/presenters/text-presenter";

const out = {
  expense: {
    id: "x",
    amount: 90,
    category: "ALIMENTACION",
    date: "2026-11-02",
    description: "Mercado",
  },
  monthTotal: 90,
  budget: 100,
  alert: "EXCEDIDO" as const,
  alertThresholdPercent: 75,
};

describe("Presenters", () => {
  it("formats the same output as readable text and as valid JSON", () => {
    expect(new TextPresenter().expenseRegistered(out)).toContain("ALERTA: EXCEDIDO");
    const parsed = JSON.parse(new JsonPresenter().expenseRegistered(out));
    expect(parsed).toMatchObject({ ok: true, alert: "EXCEDIDO", monthTotal: 90 });
  });
});
