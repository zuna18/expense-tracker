import { Category, parseCategory } from "./category";
import { DomainError } from "./errors";
import { parseDate } from "./month";
import { MAX_EXPENSE_AMOUNT } from "./rules";

export interface ExpenseProps {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export class Expense {
  private constructor(
    readonly id: string,
    readonly amount: number,
    readonly category: Category,
    readonly date: string,
    readonly description: string,
  ) {}

  /** Creates a new expense enforcing every business rule. `today` is YYYY-MM-DD. */
  static create(props: ExpenseProps, today: string): Expense {
    if (!Number.isFinite(props.amount) || props.amount <= 0) {
      throw new DomainError("El monto del gasto debe ser mayor que cero.");
    }
    if (props.amount > MAX_EXPENSE_AMOUNT) {
      throw new DomainError(
        `El monto del gasto (${props.amount} Bs) supera el máximo permitido de ${MAX_EXPENSE_AMOUNT} Bs.`,
      );
    }
    const category = parseCategory(props.category);
    const date = parseDate(props.date);
    if (date > today) {
      throw new DomainError(`La fecha del gasto (${date}) no puede ser futura (hoy es ${today}).`);
    }
    const description = props.description.trim();
    if (description.length === 0) {
      throw new DomainError("La descripción del gasto no puede estar vacía.");
    }
    return new Expense(props.id, round2(props.amount), category, date, description);
  }

  /** Rebuilds an already stored expense without re-checking the date against today. */
  static restore(props: ExpenseProps): Expense {
    return new Expense(
      props.id,
      props.amount,
      parseCategory(props.category),
      props.date,
      props.description,
    );
  }
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
