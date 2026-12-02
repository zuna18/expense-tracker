#!/usr/bin/env node
import { Command } from "commander";
import { buildContainer } from "./container";

const { controller, presenterFor } = buildContainer();
const program = new Command();

program
  .name("expense-tracker")
  .description("Control de gastos personales — Clean Architecture")
  .option("-f, --format <format>", "formato de salida: text | json");

const presenter = () => presenterFor(program.opts().format);

async function print(result: Promise<{ ok: boolean; output: string }>) {
  const { ok, output } = await result;
  console.log(output);
  if (!ok) process.exitCode = 1;
}

program
  .command("welcome")
  .description("Muestra el autor y la configuración del sistema")
  .action(() => console.log(controller.welcome(presenter())));

program
  .command("budget")
  .description("Caso 1: define el presupuesto mensual de una categoría")
  .argument("<category>", "categoría")
  .argument("<amount>", "monto mensual en Bs")
  .action((category: string, amount: string) =>
    print(controller.setBudget(presenter(), category, amount)),
  );

program
  .command("add")
  .description("Caso 2: registra un gasto")
  .argument("<amount>", "monto en Bs")
  .argument("<category>", "categoría")
  .argument("<date>", "fecha AAAA-MM-DD")
  .argument("<description...>", "descripción")
  .action((amount: string, category: string, date: string, description: string[]) =>
    print(controller.registerExpense(presenter(), amount, category, date, description.join(" "))),
  );

program
  .command("list")
  .description("Caso 3: lista los gastos de un mes")
  .argument("<month>", "mes AAAA-MM")
  .option("-c, --category <category>", "filtra por categoría")
  .action((month: string, opts: { category?: string }) =>
    print(controller.listExpenses(presenter(), month, opts.category)),
  );

program
  .command("summary")
  .description("Caso 4: resumen mensual por categoría")
  .argument("<month>", "mes AAAA-MM")
  .action((month: string) => print(controller.monthlySummary(presenter(), month)));

program.parseAsync(process.argv);
