/**
 * Personalized business values, defined only once in the core.
 * Derived from the author's ID card (carnet): digits only.
 */
export const CARNET = "13662457";

const d1 = Number(CARNET[CARNET.length - 1]); // last digit
const d2 = Number(CARNET[CARNET.length - 2]); // second to last digit

/** Alert threshold as a percentage of the budget: 70 + D1 */
export const ALERT_THRESHOLD_PERCENT = 70 + d1;

/** Maximum amount per expense in Bs: (D2 + 1) * 100 */
export const MAX_EXPENSE_AMOUNT = (d2 + 1) * 100;

export const AUTHOR_NAME = "Jhosue Florentino Cruz Zuna";
