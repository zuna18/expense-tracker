# Layer diagram

```mermaid
flowchart LR
  subgraph INFRA["4. Frameworks & infrastructure (src/infrastructure)"]
    MAIN["main.ts — Commander CLI"]
    CONT["container.ts — composition root"]
    CLOCK["SystemClock / RandomIdGenerator"]
  end
  subgraph ADAPT["3. Interface adapters (src/adapters)"]
    CTRL["ExpenseController"]
    PRES["TextPresenter / JsonPresenter"]
    REPO["InMemory / JsonFile repositories"]
  end
  subgraph APP["2. Use cases (src/application)"]
    UC["SetBudget · RegisterExpense · ListExpenses · MonthlySummary"]
    DTO["DTOs"]
    PORT["ExpenseRepository · Clock · IdGenerator (interfaces)"]
  end
  subgraph DOM["1. Entities (src/domain)"]
    ENT["Expense · Budget · Category · evaluateBudget · rules"]
  end
  INFRA --> ADAPT --> APP --> DOM
```

Dependencies only point inwards. The rule is verified automatically with
`npm run deps:check` (dependency-cruiser, see `.dependency-cruiser.cjs`).
