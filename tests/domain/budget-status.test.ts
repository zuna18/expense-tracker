import { describe, expect, it } from "vitest";
import { ALERT_THRESHOLD_PERCENT, Budget, DomainError, evaluateBudget } from "../../src/domain";

describe("Budget and budget status", () => {
  it("rejects a budget of zero or less", () => {
    expect(() => Budget.create("SERVICIOS", 0)).toThrow(DomainError);
  });

  it("returns SIN PRESUPUESTO when there is no budget", () => {
    expect(evaluateBudget(100, undefined)).toBe("SIN PRESUPUESTO");
  });

  it("returns OK below the alert threshold", () => {
    expect(evaluateBudget(ALERT_THRESHOLD_PERCENT - 1, 100)).toBe("OK");
  });

  it(`returns CERCA DEL LÍMITE exactly at the threshold (${ALERT_THRESHOLD_PERCENT} %)`, () => {
    expect(evaluateBudget(ALERT_THRESHOLD_PERCENT, 100)).toBe("CERCA DEL LÍMITE");
  });

  it("returns CERCA DEL LÍMITE at exactly 100 %", () => {
    expect(evaluateBudget(100, 100)).toBe("CERCA DEL LÍMITE");
  });

  it("returns EXCEDIDO above 100 %", () => {
    expect(evaluateBudget(100.01, 100)).toBe("EXCEDIDO");
  });
});
