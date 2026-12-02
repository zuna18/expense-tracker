import { DomainError } from "./errors";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function parseDate(value: string): string {
  if (!DATE_RE.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new DomainError(`La fecha "${value}" no es válida. Usa el formato AAAA-MM-DD.`);
  }
  const [y, m, d] = value.split("-").map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    throw new DomainError(`La fecha "${value}" no existe en el calendario.`);
  }
  return value;
}

export function parseMonth(value: string): string {
  if (!MONTH_RE.test(value)) {
    throw new DomainError(`El mes "${value}" no es válido. Usa el formato AAAA-MM.`);
  }
  return value;
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}
