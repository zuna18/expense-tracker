import { DomainError } from "./errors";

export const CATEGORIES = [
  "ALIMENTACION",
  "TRANSPORTE",
  "EDUCACION",
  "ENTRETENIMIENTO",
  "SERVICIOS",
] as const;

export type Category = (typeof CATEGORIES)[number];

export function parseCategory(value: string): Category {
  const normalized = value.trim().toUpperCase();
  if (!(CATEGORIES as readonly string[]).includes(normalized)) {
    throw new DomainError(
      `La categoría "${value}" no existe. Categorías válidas: ${CATEGORIES.join(", ")}.`,
    );
  }
  return normalized as Category;
}
