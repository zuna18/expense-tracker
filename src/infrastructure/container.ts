import { resolve } from "node:path";
import {
  ExpenseRepository,
  ListExpenses,
  MonthlySummary,
  RegisterExpense,
  SetBudget,
} from "../application";
import { ExpenseController } from "../adapters/cli/expense-controller";
import { JsonPresenter } from "../adapters/presenters/json-presenter";
import { Presenter } from "../adapters/presenters/presenter";
import { TextPresenter } from "../adapters/presenters/text-presenter";
import { InMemoryExpenseRepository } from "../adapters/repositories/in-memory-expense-repository";
import { JsonFileExpenseRepository } from "../adapters/repositories/json-file-expense-repository";
import { RandomIdGenerator } from "./random-id-generator";
import { SystemClock } from "./system-clock";

export type OutputFormat = "text" | "json";

/** Single composition root: every dependency is wired here and only here. */
export function buildContainer(env: NodeJS.ProcessEnv = process.env) {
  const repo: ExpenseRepository =
    env.STORAGE === "memory"
      ? new InMemoryExpenseRepository()
      : new JsonFileExpenseRepository(resolve(env.EXPENSES_FILE ?? "data/expenses.json"));

  const clock = new SystemClock();
  const ids = new RandomIdGenerator();

  const controller = new ExpenseController({
    setBudget: new SetBudget(repo),
    registerExpense: new RegisterExpense(repo, clock, ids),
    listExpenses: new ListExpenses(repo),
    monthlySummary: new MonthlySummary(repo),
  });

  const presenterFor = (format?: string): Presenter => {
    const chosen = (format ?? env.OUTPUT_FORMAT ?? "text").toLowerCase();
    return chosen === "json" ? new JsonPresenter() : new TextPresenter();
  };

  return { controller, presenterFor };
}
