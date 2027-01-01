import { format, subMonths, parseISO, isValid } from "date-fns";
import Papa from "papaparse";
export type Entry = {
  id: string;
  amount: number;
  date: string;
  category: string;
  notes: string;
  payment: string;
  income?: boolean;
  bill?: string;
};
export type Plan = {
  id: string;
  kind: "Budget" | "Goal" | "Bill";
  name: string;
  amount: number;
  saved: number;
  day: number;
};
export type Book = { expenses: Entry[]; plans: Plan[]; currency: string };
export const categories = [
  "Food & Dining",
  "Housing",
  "Shopping",
  "Transportation",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Travel",
  "Other",
];
export const methods = ["UPI", "Cash", "Card", "PhonePe", "Bank"];
export const blank: Book = { expenses: [], plans: [], currency: "INR" };
export const sum = (rows: Entry[]) =>
  rows.reduce((s, x) => s + Math.round(x.amount * 100), 0) / 100;
export function demo(now: Date): Book {
  const expenses: Entry[] = [];
  for (let i = 0; i < 6; i++) {
    const m = format(subMonths(now, i), "yyyy-MM");
    const add = (
      day: number,
      notes: string,
      category: string,
      amount: number,
      payment: string,
      income = false,
    ) =>
      expenses.push({
        id: String(expenses.length),
        notes,
        category,
        amount,
        payment,
        income,
        date:
          m +
          "-" +
          String(Math.min(day, i ? 28 : now.getDate())).padStart(2, "0"),
      });
    add(26, "Blue Tokai Coffee", "Food & Dining", 340, "UPI");
    add(24, "Uber ride", "Transportation", 285, "Card");
    add(21, "Amazon", "Shopping", 3240 + i * 202, "UPI");
    add(
      19,
      "Design project",
      "Freelance",
      [8500, 0, 12000, 6000, 9800, 0][i],
      "Bank",
      true,
    );
    add(15, "Fresh groceries", "Food & Dining", 5280 - i * 227, "UPI");
    add(12, "Movie night", "Entertainment", 1240, "Card");
    add(9, "Metro pass", "Transportation", 2000, "UPI");
    add(7, "Electricity", "Bills & Utilities", 2080, "PhonePe");
    add(
      5,
      "Monthly rent",
      "Housing",
      [14500, 17500, 14500, 13000, 15000, 14200][i],
      "Bank",
    );
    add(
      1,
      "Monthly salary",
      "Salary",
      [64000, 55500, 57000, 43000, 52000, 46000][i],
      "Bank",
      true,
    );
  }
  const plans: Plan[] = [];
  function plan(
    kind: Plan["kind"],
    name: string,
    amount: number,
    saved = 0,
    day = 1,
  ) {
    plans.push({ id: String(plans.length), kind, name, amount, saved, day });
  }
  plan("Budget", "Food & Dining", 8000);
  plan("Budget", "Shopping", 4000);
  plan("Budget", "Transportation", 3500);
  plan("Goal", "Emergency fund", 150000, 88500);
  plan("Bill", "Internet", 899, 16);
  plan("Bill", "Music subscription", 119, 25);
  return { expenses: expenses.filter((x) => x.amount), plans, currency: "INR" };
}
export function exportRows(rows: Entry[]) {
  const csv = Papa.unparse(
    rows.map((x) => ({
      Date: x.date,
      Category: x.category,
      Amount: x.amount,
      Notes: x.notes,
      Type: x.income ? "Income" : "Expense",
      Payment: x.payment,
      ID: x.id,
    })),
    { escapeFormulae: true },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "transactions.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function readRows(text: string, existing: Entry[]) {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (s) => s.trim().toLowerCase(),
  });
  if (parsed.errors.length || !parsed.data.length)
    throw Error("Check the CSV format and try again.");
  const key = (x: Entry) =>
    JSON.stringify([
      x.date,
      x.category,
      x.amount,
      x.notes,
      !!x.income,
      x.payment,
    ]);
  const ids = new Set(existing.map((x) => x.id)),
    seen = new Set(existing.map(key)),
    added: Entry[] = [];
  parsed.data.forEach((r, i) => {
    const amount = Number(r.amount);
    if (
      !r.category?.trim() ||
      !/^\d{4}-\d\d-\d\d$/.test(r.date) ||
      !isValid(parseISO(r.date)) ||
      !(amount > 0 && amount <= 1e10) ||
      !/^[0-9]+(\.\d{1,2})?$/.test(r.amount) ||
      !["income", "expense"].includes((r.type || "Expense").toLowerCase())
    )
      throw Error("Invalid data in row " + (i + 2));
    const row = {
      date: r.date,
      amount,
      category: r.category,
      notes: r.notes || "",
      income: r.type?.toLowerCase() === "income",
      payment: r.payment || "Cash",
      id: r.id || crypto.randomUUID(),
    };
    if (ids.has(row.id) || (!r.id && seen.has(key(row)))) return;
    ids.add(row.id);
    seen.add(key(row));
    added.push(row);
  });
  return { added, skipped: parsed.data.length - added.length };
}
