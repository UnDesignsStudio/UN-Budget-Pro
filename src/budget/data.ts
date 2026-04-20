export type CategoryId = string;

export type Category = {
  id: CategoryId;
  label: string;
  icon: string;
  color: string;
};

export type Tx = {
  id: number;
  type: "expense" | "income";
  cat: CategoryId;
  merchant: string;
  note: string;
  amount: number;
  date: string;
};

export const CATEGORIES: Category[] = [
  { id: "groceries", label: "Groceries", icon: "cart", color: "#22c55e" },
  { id: "food", label: "Food & Drink", icon: "food", color: "#f59e0b" },
  { id: "transport", label: "Transport", icon: "car", color: "#3b82f6" },
  { id: "bills", label: "Bills & Utilities", icon: "bolt", color: "#ef4444" },
  { id: "coffee", label: "Coffee", icon: "cup", color: "#a16207" },
  { id: "entertainment", label: "Entertainment", icon: "film", color: "#ec4899" },
  { id: "health", label: "Health", icon: "heart", color: "#f43f5e" },
  { id: "subscriptions", label: "Subscriptions", icon: "repeat", color: "#8b5cf6" },
  { id: "shopping", label: "Shopping", icon: "gift", color: "#d946ef" },
  { id: "other", label: "Other", icon: "dots", color: "#64748b" },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: "salary", label: "Salary", icon: "briefcase", color: "#a78bfa" },
  { id: "freelance", label: "Freelance", icon: "sparkle", color: "#c084fc" },
  { id: "investments", label: "Investments", icon: "trending", color: "#34d399" },
  { id: "gift", label: "Gift", icon: "gift", color: "#fb7185" },
  { id: "other", label: "Other", icon: "dots", color: "#64748b" },
];

export const CAT_MAP: Record<string, Category> = Object.fromEntries(
  [...CATEGORIES, ...INCOME_CATEGORIES].map((c) => [c.id, c]),
);

export function genSeed(): Tx[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const tx: Tx[] = [];
  let id = 1;

  tx.push({
    id: id++,
    type: "income",
    cat: "salary",
    merchant: "Monthly Salary",
    note: "Employer — this month",
    amount: 185000,
    date: new Date(year, month, 1, 9, 15).toISOString(),
  });
  tx.push({
    id: id++,
    type: "income",
    cat: "freelance",
    merchant: "Upwork Client",
    note: "Design consultation",
    amount: 42500,
    date: new Date(year, month, Math.min(8, day), 14, 22).toISOString(),
  });

  const expenseSpec: Array<[string, string, string, number, number, number]> = [
    ["bills", "EPS Struja", "Electricity bill", 4850, 2, 10],
    ["bills", "Telekom", "Internet + phone", 3200, 3, 9],
    ["subscriptions", "Spotify", "Family plan", 1490, 3, 8],
    ["groceries", "Maxi", "Weekly shop", 6420, 4, 18],
    ["coffee", "Kafeterija", "Morning espresso", 280, 5, 8],
    ["transport", "Bolt", "Ride to Savamala", 720, 5, 19],
    ["food", "Salaš", "Dinner with Mila", 4650, 6, 20],
    ["groceries", "IDEA", "Fruits & veg", 2150, 8, 17],
    ["coffee", "Przionica", "Latte", 340, 9, 10],
    ["entertainment", "Cineplexx", "Movie night", 1800, 10, 21],
    ["subscriptions", "Netflix", "Standard plan", 1299, 11, 6],
    ["transport", "NIS Benzin", "Fuel", 5200, 12, 13],
    ["groceries", "Lidl", "Groceries", 3890, 13, 12],
    ["food", "Mamma Mia", "Pizza delivery", 2450, 14, 20],
    ["coffee", "Aviator", "Coffee break", 290, 15, 11],
    ["shopping", "H&M", "New jacket", 7990, 16, 16],
    ["bills", "Infostan", "Utilities", 8500, 17, 10],
    ["health", "Apoteka DM", "Vitamins", 1420, 18, 11],
    ["coffee", "Kafeterija", "Matcha", 380, 19, 9],
  ];
  for (const [cat, m, note, amt, d, h] of expenseSpec) {
    if (d > day) continue;
    tx.push({
      id: id++,
      type: "expense",
      cat,
      merchant: m,
      note,
      amount: amt,
      date: new Date(year, month, d, h, Math.floor(Math.random() * 60)).toISOString(),
    });
  }
  return tx.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function fmtAmt(n: number, sym = "RSD", hidden = false): string {
  if (hidden) return "• • • • •";
  const abs = Math.abs(n);
  const parts = abs.toLocaleString("en-US", { maximumFractionDigits: 0 }).replace(/,/g, ".");
  if (sym === "RSD") return `${parts} RSD`;
  if (sym === "€") return `€${parts}`;
  if (sym === "$") return `$${parts}`;
  if (sym === "£") return `£${parts}`;
  return `${parts} ${sym}`;
}

export type DayGroup = { date: Date; items: Tx[]; total: number };

export function groupByDay(txs: Tx[]): DayGroup[] {
  const groups: Record<string, Tx[]> = {};
  for (const t of txs) {
    const d = new Date(t.date);
    const key = d.toDateString();
    (groups[key] ||= []).push(t);
  }
  return Object.entries(groups).map(([k, items]) => ({
    date: new Date(k),
    items,
    total: items.reduce((s, t) => s + (t.type === "expense" ? -t.amount : t.amount), 0),
  }));
}

export function prettyDay(d: Date): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const y = new Date(today);
  y.setDate(y.getDate() - 1);
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  if (x.getTime() === today.getTime()) return "Today";
  if (x.getTime() === y.getTime()) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

export type Currency = "RSD" | "€" | "$" | "£";
export type ChartStyle = "bars" | "line" | "area";

export type Tweaks = {
  dark: boolean;
  currency: Currency;
  hidden: boolean;
  chartStyle: ChartStyle;
};

export const DEFAULT_TWEAKS: Tweaks = {
  dark: true,
  currency: "RSD",
  hidden: false,
  chartStyle: "bars",
};

export type Profile = {
  name: string;
  email: string;
  plan: string;
  since: string;
  accounts: string;
};

export const DEFAULT_PROFILE: Profile = {
  name: "Your Name",
  email: "you@example.com",
  plan: "Pro",
  since: "Jan 2024",
  accounts: "1",
};

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there";
}
