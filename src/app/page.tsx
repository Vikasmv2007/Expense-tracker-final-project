"use client";
import { useEffect, useState, FormEvent } from "react";
import { format, addMonths, parseISO, getDaysInMonth } from "date-fns";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChartNoAxesColumnIncreasing,
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  Upload,
  LogOut,
  LockKeyhole,
  X,
  Pencil,
  Trash2,
  ShoppingBag,
  Coffee,
  House,
  Car,
  Receipt,
  Wallet,
  Film,
  Target,
  CalendarDays,
  ArrowRight,
  Search,
  Landmark,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Book,
  Entry,
  Plan,
  categories,
  methods,
  demo,
  blank,
  sum,
  exportRows,
  readRows,
} from "@/lib/ledger";

const colors = [
  "#5046eb",
  "#ffab74",
  "#32bda6",
  "#93a6ff",
  "#f7cf55",
  "#d681bf",
  "#6e849a",
];
const icons = [Coffee, House, ShoppingBag, Car, Film, Receipt];
const tabs = ["Overview", "Transactions", "Budgets", "Goals", "Bills"];
const day = (date: Date) => format(date, "yyyy-MM-dd");
const month = (date: Date) => format(date, "yyyy-MM");
function Options({ items }: { items: string[] }) {
  return (
    <>
      {Array.from(new Set(items)).map((x) => (
        <option key={x}>{x}</option>
      ))}
    </>
  );
}
export default function Home() {
  const { user, login, register, logout, update } = useAuth();
  const [sample, setSample] = useState<Book>(blank);
  const [period, setPeriod] = useState("");
  const [tab, setTab] = useState("Overview"),
    [modal, setModal] = useState("");
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All categories"),
    [kind, setKind] = useState("All types"),
    [method, setMethod] = useState("All methods");
  const [entry, setEntry] = useState<Entry>(),
    [plan, setPlan] = useState<Plan>();
  const [income, setIncome] = useState(false);
  useEffect(() => {
    setSample(demo(new Date()));
    setPeriod(month(new Date()));
    if (location.pathname === "/summary") setTab("Overview");
  }, []);
  useEffect(() => {
    if (modal) {
      const dialog = document.querySelector("dialog");
      dialog?.showModal();
      return () => dialog?.close();
    }
  }, [modal]);
  if (!period) return <main>Loading Smart Expense Tracker…</main>;
  const book = user || sample;
  const { expenses, plans, currency } = book;
  const money = (n: number) =>
    new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n);
  const current = parseISO(period + "-01");
  const move = (offset: number) => addMonths(current, offset);
  const totals = (m: string) => {
    const list = expenses.filter((x) => x.date.startsWith(m));
    return {
      list,
      earned: sum(list.filter((x) => x.income)),
      spent: sum(list.filter((x) => !x.income)),
    };
  };
  const { list, earned, spent } = totals(period);
  const history = Array.from({ length: 6 }, (_, i) => ({
    ...totals(month(move(i - 5))),
    date: move(i - 5),
  }));
  const ceiling = Math.max(100, ...history.flatMap((x) => [x.earned, x.spent]));
  const groups = Array.from(
    new Set(list.filter((x) => !x.income).map((x) => x.category)),
  )
    .map((name) => ({
      name,
      value: sum(list.filter((x) => !x.income && x.category === name)),
    }))
    .sort((a, b) => b.value - a.value);
  let angle = 0;
  const stops = groups.map(({ value }, i) => {
    const from = angle;
    angle += (360 * value) / spent;
    return colors[i % colors.length] + " " + from + "deg " + angle + "deg";
  });
  const overview = tab === tabs[0];
  const rows = list
    .filter(
      (x) =>
        overview ||
        ((kind === "All types" || !!x.income === (kind === "Income")) &&
          (filter === "All categories" || x.category === filter) &&
          (method === "All methods" || method === x.payment) &&
          [x.notes, x.category, x.payment]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase())),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const planType = tab.slice(0, -1) as Plan["kind"];
  const reset = () => {
    setQuery("");
    setFilter("All categories");
    setKind("All types");
    setMethod("All methods");
  };
  function open(name: string, e?: Entry, p?: Plan) {
    setEntry(e);
    setIncome(!!e?.income);
    setPlan(p);
    setError("");
    setModal(name);
  }
  function home() {
    reset();
    setTab(tabs[0]);
    setPeriod(month(new Date()));
    setModal("");
    setSample(demo(new Date()));
  }
  async function save(changes: Partial<Book>) {
    const next = { expenses, plans, currency, ...changes };
    if (user) await update(next);
    else setSample(next);
    setModal("");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const val = (key: string) => String(data.get(key) || "").trim();
    const amount = Number(val("amount")),
      name = val("name");
    setBusy(true);
    setError("");
    try {
      if (modal === "Sign in" || modal === "Create profile") {
        const email = val("email"),
          password = String(data.get("password"));
        const ok =
          modal === "Sign in"
            ? await login(email, password)
            : await register(name, email, password);
        if (!ok)
          throw Error(
            modal === "Sign in"
              ? "Check your password and email on this browser."
              : "Enter a name and an unused email on this browser.",
          );
        home();
        return;
      }
      if (modal === "Import CSV") {
        const file = data.get("file") as File;
        if (file.size > 1000000) throw Error("Choose a CSV under 1 MB.");
        const { added, skipped } = readRows(await file.text(), expenses);
        if (!added.length) throw Error("All transactions already exist.");
        if (
          confirm(
            "Import " +
              added.length +
              " transactions? " +
              skipped +
              " duplicates skipped.",
          )
        ) {
          await save({ expenses: [...added, ...expenses] });
          setPeriod(added[0].date.slice(0, 7));
          reset();
        }
        return;
      }
      if (modal === "Transaction") {
        if (!val("category") || !val("payment"))
          throw Error("Enter a category and payment method.");
        const item = {
          id: entry?.id || crypto.randomUUID(),
          date: val("date"),
          notes: val("notes"),
          category: val("category"),
          payment: val("payment"),
          amount,
          income,
          bill: entry?.bill,
        };
        await save({
          expenses: [item, ...expenses.filter((x) => x.id !== item.id)],
        });
        setPeriod(item.date.slice(0, 7));
        reset();
        if (!overview) setTab("Transactions");
        return;
      }
      if (!name) throw Error("Enter a name.");
      if (
        plans.some(
          (x) =>
            x.kind === planType &&
            x.id !== plan?.id &&
            x.name.toLowerCase() === name.toLowerCase(),
        )
      )
        throw Error("This name already exists.");
      const item = {
        id: plan?.id || crypto.randomUUID(),
        kind: planType,
        name,
        amount,
        saved: Number(val("saved")),
        day: Number(val("day")),
      };
      await save({ plans: [item, ...plans.filter((x) => x.id !== item.id)] });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const auth = modal === "Create profile" || modal === "Sign in";
  const cats = Array.from(
    new Set([
      ...categories,
      ...expenses.filter((x) => !x.income).map((x) => x.category),
      ...plans.filter((x) => x.kind === "Budget").map((x) => x.name),
    ]),
  );
  const add = (
    <button className="primary" onClick={() => open("Transaction")}>
      <Plus />
      Add transaction
    </button>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <strong className="logo">
            <i>
              <ChartNoAxesColumnIncreasing />
            </i>
            Smart Expense
          </strong>
          <nav>
            {tabs.map((t) => (
              <button
                key={t}
                aria-current={t === tab ? "page" : undefined}
                onClick={() => {
                  reset();
                  setTab(t);
                }}
              >
                {t}
              </button>
            ))}
          </nav>
          {user ? (
            <button
              title="Lock profile"
              onClick={() => {
                logout();
                home();
              }}
            >
              <LockKeyhole />
              {user.name.slice(0, 12)}
              <LogOut />
            </button>
          ) : (
            <button className="outline" onClick={() => open("Sign in")}>
              <LockKeyhole />
              Sign in
            </button>
          )}
        </div>
      </header>
      <main className="wrap">
        {!user && (
          <aside>
            <span>
              <b>Demo workspace</b> · Sample data resets on refresh.
            </span>
            <button onClick={() => open("Create profile")}>
              Create profile <ArrowRight />
            </button>
          </aside>
        )}
        <section className="row heading">
          <h1>{tab}</h1>
          <div className="actions">
            <div className="switch">
              <button
                aria-label="Previous month"
                onClick={() => setPeriod(month(move(-1)))}
              >
                <ChevronLeft />
              </button>
              <button
                title="Return to current month"
                onClick={() => setPeriod(month(new Date()))}
              >
                {format(current, "MMM yyyy")}
              </button>
              <button
                aria-label="Next month"
                onClick={() => setPeriod(month(move(1)))}
              >
                <ChevronRight />
              </button>
            </div>
            {add}
          </div>
        </section>
        {overview && (
          <>
            <section className="metrics">
              {[earned - spent, earned, spent].map((value, i) => {
                const Icon = [Wallet, ArrowDownLeft, ArrowUpRight][i];
                return (
                  <article key={i}>
                    <div>
                      <span>
                        {["Net cash flow", "Total income", "Total expenses"][i]}
                      </span>
                      <h2>{money(value)}</h2>
                      <small>
                        {i === 0
                          ? earned
                            ? Math.round((100 * value) / earned) +
                              "% of income retained"
                            : "Income minus expenses"
                          : money(
                              i === 1 ? history[4].earned : history[4].spent,
                            ) + " last month"}
                      </small>
                    </div>
                    <i>
                      <Icon />
                    </i>
                  </article>
                );
              })}
            </section>
            <section className="charts">
              <article>
                <div className="row">
                  <h3>Cash flow</h3>
                  <small>
                    <em />
                    Income　
                    <em className="lav" />
                    Expenses
                  </small>
                </div>
                <div className="graph">
                  {history.map(({ date, earned, spent }) => (
                    <button
                      key={month(date)}
                      aria-label={
                        format(date, "MMMM yyyy") +
                        " income " +
                        money(earned) +
                        " expenses " +
                        money(spent)
                      }
                      onClick={() => setPeriod(month(date))}
                    >
                      <span>
                        {money(earned)} in
                        <br />
                        {money(spent)} out
                      </span>
                      <div style={{ height: (earned * 100) / ceiling + "%" }} />
                      <div
                        className="lav"
                        style={{ height: (spent * 100) / ceiling + "%" }}
                      />
                      <small>{format(date, "MMM")}</small>
                    </button>
                  ))}
                </div>
                <small>
                  {spent === history[4].spent
                    ? "Spending matches last month."
                    : money(Math.abs(spent - history[4].spent)) +
                      (spent > history[4].spent ? " more" : " less") +
                      " spent than last month."}
                </small>
              </article>
              <article>
                <h3>Spending by category</h3>
                {spent ? (
                  <div className="breakdown">
                    <div
                      className="ring"
                      style={{
                        background: "conic-gradient(" + stops.join(",") + ")",
                      }}
                    >
                      <strong>
                        {groups.length}
                        <small>Categories</small>
                      </strong>
                    </div>
                    <div className="legend">
                      {groups.map((g, i) => (
                        <button
                          key={g.name}
                          onClick={() => {
                            reset();
                            setFilter(g.name);
                            setTab("Transactions");
                          }}
                        >
                          <em
                            style={{ background: colors[i % colors.length] }}
                          />
                          {g.name}
                          <b>{money(g.value)}</b>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p>Record your first expense to see where your money goes.</p>
                )}
              </article>
            </section>
          </>
        )}
        {overview || tab === "Transactions" ? (
          <article>
            <div className="row">
              <h3>
                {overview
                  ? "Recent transactions"
                  : rows.length + " transactions"}
              </h3>
              {overview ? (
                <button className="link" onClick={() => setTab("Transactions")}>
                  View all <ArrowRight />
                </button>
              ) : (
                <div className="actions">
                  <button onClick={() => open("Import CSV")}>
                    <Upload />
                    Import
                  </button>
                  <button
                    disabled={!rows.length}
                    onClick={() => exportRows(rows)}
                  >
                    <Download />
                    Export CSV
                  </button>
                </div>
              )}
            </div>
            {!overview && (
              <div className="filters">
                <input
                  placeholder="Search transactions"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {[
                  [kind, setKind, ["All types", "Income", "Expense"]],
                  [
                    filter,
                    setFilter,
                    ["All categories", ...expenses.map((x) => x.category)],
                  ],
                  [
                    method,
                    setMethod,
                    ["All methods", ...expenses.map((x) => x.payment)],
                  ],
                ].map(([v, set, items], i) => (
                  <select
                    key={i}
                    aria-label={(items as string[])[0]}
                    value={v as string}
                    onChange={(e) => (set as Function)(e.target.value)}
                  >
                    <Options items={items as string[]} />
                  </select>
                ))}
                <button onClick={reset}>Reset</button>
              </div>
            )}
            {!rows.length && <p>No transactions found for this month.</p>}
            {rows.slice(0, overview ? 5 : rows.length).map((x) => {
              const Icon = x.income
                ? Landmark
                : icons[categories.indexOf(x.category)] || Receipt;
              return (
                <button
                  key={x.id}
                  className="tx"
                  onClick={() => open("Transaction", x)}
                >
                  <i>
                    <Icon />
                  </i>
                  <strong>
                    {x.notes || x.category}
                    <small>
                      {x.category} · {x.payment}
                    </small>
                  </strong>
                  <small>{format(parseISO(x.date), "dd MMM")}</small>
                  <b className={x.income ? "green" : ""}>
                    {x.income ? "+" : "−"}
                    {money(x.amount)}
                  </b>
                  <Pencil />
                </button>
              );
            })}
          </article>
        ) : (
          <article>
            <div className="row">
              <h3>
                {tab === "Goals"
                  ? "Savings targets"
                  : tab === "Bills"
                    ? "Monthly reminders"
                    : "Monthly category limits"}
              </h3>
              <button className="link" onClick={() => open(planType)}>
                <Plus />
                Add {planType.toLowerCase()}
              </button>
            </div>
            <p>
              {tab === "Goals"
                ? "Edit saved amounts as you make progress. Goals do not change your cash flow."
                : tab === "Bills"
                  ? "Mark a bill paid to record it as an expense for this month."
                  : "Limits repeat each month. Select a category to edit its limit."}
            </p>
            {plans
              .filter((x) => x.kind === planType)
              .sort((a, b) => a.day - b.day)
              .map((x) => {
                const value =
                  x.kind === "Budget"
                    ? groups.find((g) => g.name === x.name)?.value || 0
                    : x.saved;
                const date =
                  period +
                  "-" +
                  String(Math.min(x.day, getDaysInMonth(current))).padStart(
                    2,
                    "0",
                  );
                const paid = list.some((e) => e.bill === x.id);
                return (
                  <div className="plan" key={x.id}>
                    <button onClick={() => open(x.kind, undefined, x)}>
                      <Pencil />
                      {x.name}
                    </button>
                    {x.kind === "Bill" ? (
                      <>
                        <span>
                          {money(x.amount)} ·{" "}
                          {paid
                            ? "Paid"
                            : date < day(new Date())
                              ? "Overdue"
                              : "Due"}{" "}
                          {format(parseISO(date), "dd MMM")}
                        </span>
                        <button
                          className="link"
                          disabled={paid || busy}
                          onClick={async () => {
                            setBusy(true);
                            try {
                              await save({
                                expenses: [
                                  {
                                    id: crypto.randomUUID(),
                                    notes: x.name,
                                    bill: x.id,
                                    amount: x.amount,
                                    date,
                                    category: "Bills & Utilities",
                                    payment: "Bank",
                                  },
                                  ...expenses,
                                ],
                              });
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          {paid ? "Recorded" : "Mark paid"}
                        </button>
                      </>
                    ) : (
                      <>
                        <progress max={x.amount} value={value} />
                        <span>
                          {money(value)} / {money(x.amount)} ·{" "}
                          {value > x.amount && x.kind === "Budget"
                            ? "Over budget"
                            : Math.round((value / x.amount) * 100) + "%"}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
          </article>
        )}
        <footer>
          <LockKeyhole />{" "}
          {user
            ? "Encrypted on this browser · Refresh to lock"
            : "Demo mode · Sign in for private records"}{" "}
          · {currency}
        </footer>
      </main>
      {modal && (
        <dialog aria-label={modal} onCancel={() => setModal("")}>
          <form onSubmit={submit}>
            <div className="row">
              <h3>
                {entry
                  ? "Edit transaction"
                  : modal === "Transaction"
                    ? "Add transaction"
                    : modal}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setModal("")}
              >
                <X />
              </button>
            </div>
            {auth ? (
              <>
                <p>
                  Profiles live only in this browser. Your email identifies your
                  profile locally. Clearing site data removes it. There is no
                  password recovery or cloud sync.
                </p>
                {modal === "Create profile" && (
                  <label>
                    Name
                    <input required name="name" maxLength={50} />
                  </label>
                )}
                <label>
                  Email
                  <input type="email" name="email" required />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    minLength={modal === "Create profile" ? 8 : 1}
                    placeholder={
                      modal === "Create profile" ? "At least 8 characters" : ""
                    }
                    required
                    name="password"
                  />
                </label>
              </>
            ) : modal === "Import CSV" ? (
              <>
                <p>
                  Use Date (YYYY-MM-DD), Category, Amount and optional Notes,
                  Type (Income or Expense), Payment and ID headers. Use positive
                  amounts in {currency}. Existing IDs or identical rows without
                  IDs are skipped.
                </p>
                <input type="file" required name="file" accept=".csv" />
              </>
            ) : (
              <>
                {modal === "Transaction" ? (
                  <>
                    <div className="toggle">
                      {["Expense", "Income"].map((x, i) => (
                        <button
                          type="button"
                          disabled={!!entry?.bill}
                          key={x}
                          className={income === !!i ? "primary" : ""}
                          onClick={() => setIncome(!!i)}
                        >
                          {x}
                        </button>
                      ))}
                    </div>
                    <label>
                      Description
                      <input
                        name="notes"
                        defaultValue={entry?.notes}
                        placeholder="Merchant or note"
                        maxLength={160}
                      />
                    </label>
                    <label>
                      Category
                      <input
                        key={String(income)}
                        list="cats"
                        required
                        name="category"
                        defaultValue={
                          !!entry?.income === income ? entry?.category : ""
                        }
                        placeholder="Choose or type a category"
                        maxLength={50}
                      />
                    </label>
                    <datalist id="cats">
                      <Options
                        items={
                          income
                            ? ["Salary", "Freelance", "Investment", "Other"]
                            : cats
                        }
                      />
                    </datalist>
                    <div className="actions">
                      <label>
                        Date
                        <input
                          type="date"
                          required
                          name="date"
                          min="1900-01-01"
                          max="9999-12-31"
                          defaultValue={
                            entry?.date ||
                            (period === month(new Date())
                              ? day(new Date())
                              : period + "-01")
                          }
                        />
                      </label>
                      <label>
                        Payment
                        <select name="payment" defaultValue={entry?.payment}>
                          <Options
                            items={
                              entry ? [entry.payment, ...methods] : methods
                            }
                          />
                        </select>
                      </label>
                    </div>
                  </>
                ) : (
                  <>
                    <label>
                      {modal === "Budget" ? "Expense category" : "Name"}
                      <input
                        required
                        name="name"
                        maxLength={50}
                        defaultValue={plan?.name}
                        list={modal === "Budget" ? "cats" : undefined}
                      />
                    </label>
                    <datalist id="cats">
                      <Options items={cats} />
                    </datalist>
                    {modal === "Goal" && (
                      <label>
                        Saved so far
                        <input
                          type="number"
                          name="saved"
                          min="0"
                          max="10000000000"
                          step="0.01"
                          defaultValue={plan?.saved || 0}
                        />
                      </label>
                    )}
                    {modal === "Bill" && (
                      <label>
                        Day of month
                        <input
                          type="number"
                          min={1}
                          max={31}
                          required
                          name="day"
                          defaultValue={plan?.day || 1}
                        />
                      </label>
                    )}
                  </>
                )}
                <label>
                  Amount ({currency})
                  <input
                    required
                    name="amount"
                    type="number"
                    min="0.01"
                    max="10000000000"
                    step="0.01"
                    defaultValue={entry?.amount || plan?.amount}
                    placeholder="0.00"
                  />
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button disabled={busy} className="primary">
              {busy
                ? "Working…"
                : auth
                  ? modal
                  : modal === "Import CSV"
                    ? "Review import"
                    : "Save"}
            </button>
            {auth && (
              <button
                type="button"
                className="link"
                onClick={() =>
                  open(modal === "Sign in" ? "Create profile" : "Sign in")
                }
              >
                {modal === "Sign in" ? "Create profile" : "Sign in"}
              </button>
            )}
            {(entry || plan) && (
              <button
                className="danger"
                type="button"
                disabled={busy}
                onClick={() => {
                  if (confirm("Delete this item?"))
                    void save(
                      entry
                        ? {
                            expenses: expenses.filter((x) => x.id !== entry.id),
                          }
                        : { plans: plans.filter((x) => x.id !== plan?.id) },
                    );
                }}
              >
                <Trash2 />
                Delete
              </button>
            )}
          </form>
        </dialog>
      )}
    </>
  );
}
