import { Category, parseCategory } from "./category";
import { DomainError } from "./errors";
import { round2 } from "./expense";

export class Budget {
  private constructor(
    readonly category: Category,
    readonly monthlyAmount: number,
  ) {}

  static create(category: string, monthlyAmount: number): Budget {
    if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) {
      throw new DomainError("El presupuesto mensual debe ser mayor que cero.");
    }
    return new Budget(parseCategory(category), round2(monthlyAmount));
  }
}
