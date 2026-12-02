# Expense Tracker — Clean Architecture

Console application to record personal expenses and keep an eye on a monthly budget per
category. It is built with **Clean Architecture** (entities, use cases, interface adapters and
frameworks/infrastructure) using Node.js and TypeScript.

**Author:** Jhosue Florentino Cruz Zuna — Systems Engineering, Universidad Autónoma Tomás Frías
(Potosí, Bolivia) — GitHub: [@zuna18](https://github.com/zuna18)

## Features

| #   | Use case         | Command                                              |
| --- | ---------------- | ---------------------------------------------------- |
| 1   | Set budget       | `npm start -- budget <category> <amount>`            |
| 2   | Register expense | `npm start -- add <amount> <category> <date> <text>` |
| 3   | List expenses    | `npm start -- list <YYYY-MM> [-c <category>]`        |
| 4   | Monthly summary  | `npm start -- summary <YYYY-MM>`                     |

Business rules (they live in `src/domain`):

- The amount must be greater than zero and not exceed the **maximum amount per expense**.
- The category must be one of: `ALIMENTACION`, `TRANSPORTE`, `EDUCACION`, `ENTRETENIMIENTO`,
  `SERVICIOS`.
- The expense date cannot be in the future.
- When an expense is registered, the month total of its category is compared with the budget:
  over 100 % → `EXCEDIDO`; at or over the **alert threshold** → `CERCA DEL LÍMITE`. The expense is
  stored anyway. With no budget there is no alert.
- The monthly summary shows `OK`, `CERCA DEL LÍMITE`, `EXCEDIDO` or `SIN PRESUPUESTO`.

The personalized values (alert threshold = 70 + D1, maximum amount = (D2 + 1) × 100 Bs, where D1
and D2 are the last two digits of the author's ID card) are defined once in `src/domain/rules.ts`.

## Required tools (exact versions)

| Tool               | Version |
| ------------------ | ------- |
| Node.js            | 22.x    |
| npm                | 10.x    |
| Git                | 2.x     |
| TypeScript         | 6.0.3   |
| tsx                | 4.23.15 |
| Commander          | 12.1.0  |
| Vitest             | 5.1.2   |
| ESLint             | 10.16.0 |
| typescript-eslint  | 8.74.0  |
| Prettier           | 3.10.1  |
| dependency-cruiser | 18.9.0  |

Only Node.js, npm and Git have to be installed by hand; the rest are installed by `npm ci`.

## Installation

```bash
git clone https://github.com/zuna18/expense-tracker.git
cd expense-tracker
npm ci
```

## Configuration

No configuration is required: the defaults work out of the box. Optional environment variables
(see `.env.example`):

| Variable        | Default              | Description                                     |
| --------------- | -------------------- | ----------------------------------------------- |
| `STORAGE`       | `file`               | `file` (persistent JSON) or `memory` (volatile) |
| `EXPENSES_FILE` | `data/expenses.json` | Path of the JSON file used to persist data      |
| `OUTPUT_FORMAT` | `text`               | `text` or `json`                                |

The output format can also be chosen per command with `--format json` (or `-f json`).

## Usage

```bash
npm start -- welcome
npm start -- budget ALIMENTACION 800
npm start -- add 85.50 ALIMENTACION 2026-11-28 Weekly groceries
npm start -- list 2026-11
npm start -- list 2026-11 -c ALIMENTACION
npm start -- summary 2026-11
npm start -- --format json summary 2026-11
```

Data is saved in `data/expenses.json`, so it is still there after closing and reopening the app.

## Quality commands

| Command                | What it does                                             |
| ---------------------- | -------------------------------------------------------- |
| `npm test`             | Runs every automated test (Vitest)                       |
| `npm run format`       | Formats the code (Prettier)                              |
| `npm run format:check` | Checks the format without changing files                 |
| `npm run lint`         | Runs ESLint                                              |
| `npm run typecheck`    | Type-checks with the TypeScript compiler                 |
| `npm run deps:check`   | Verifies the dependency rule between layers              |
| `npm run build`        | Compiles to `dist/` (`node dist/infrastructure/main.js`) |

GitHub Actions (`.github/workflows/ci.yml`) runs formatting, lint, type check, dependency check
and tests on every push to `main`.

## Project structure

```
expense-tracker/
├── src/
│   ├── domain/            # 1. Entities and business rules (no imports from other layers)
│   ├── application/       # 2. Use cases, DTOs and ports (repository interface)
│   ├── adapters/          # 3. Repositories, presenters and the CLI controller
│   └── infrastructure/    # 4. Commander CLI, system clock and composition root
├── tests/                 # Unit and integration tests
├── docs/                  # Layer diagram
├── .github/workflows/     # CI pipeline
├── .dependency-cruiser.cjs
├── eslint.config.mjs
└── README.md
```

```mermaid
flowchart LR
  INFRA["infrastructure"] --> ADAPT["adapters"] --> APP["application"] --> DOM["domain"]
```

See [docs/architecture.md](docs/architecture.md) for the detailed diagram.

## Sources

- Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_,
  Prentice Hall, 2017.
- TypeScript documentation — https://www.typescriptlang.org/docs/
- Node.js documentation — https://nodejs.org/docs/latest-v22.x/api/
- Vitest documentation — https://vitest.dev/
- ESLint and typescript-eslint documentation — https://eslint.org/ , https://typescript-eslint.io/
- dependency-cruiser documentation — https://github.com/sverweij/dependency-cruiser
- Commander.js documentation — https://github.com/tj/commander.js
- Conventional Commits — https://www.conventionalcommits.org/
