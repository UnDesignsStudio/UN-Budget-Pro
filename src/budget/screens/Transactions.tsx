import { useState } from "react";
import { Icon, Icons } from "../Icons";
import { Card, Tap } from "../primitives";
import type { Theme } from "../theme";
import type { Currency, Tx } from "../data";
import { fmtAmt, groupByDay, prettyDay } from "../data";
import { TxRow } from "./Dashboard";

type Settings = { currency: Currency };
type Filter = "all" | "income" | "expense";

export function Transactions({
  theme,
  txs,
  settings,
  balanceHidden,
  onSelectTx,
}: {
  theme: Theme;
  txs: Tx[];
  settings: Settings;
  balanceHidden: boolean;
  onSelectTx: (tx: Tx) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = (filter === "all" ? txs : txs.filter((t) => t.type === filter)).filter((t) => {
    if (!q) return true;
    return (
      t.merchant.toLowerCase().includes(q) ||
      t.note.toLowerCase().includes(q) ||
      t.cat.toLowerCase().includes(q)
    );
  });
  const groups = groupByDay(filtered);

  return (
    <div style={{ padding: "0 20px 100px", color: theme.text }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 18,
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.8 }}>Transactions</div>
        <Tap
          onClick={() => {
            setSearchOpen((o) => !o);
            if (searchOpen) setQuery("");
          }}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            background: searchOpen ? theme.primaryGrad : theme.surface,
            border: `1px solid ${searchOpen ? "transparent" : theme.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: searchOpen ? "#fff" : theme.text,
          }}
        >
          <Icon path={searchOpen ? Icons.close : Icons.search} size={18} />
        </Tap>
      </div>

      {searchOpen && (
        <input
          autoFocus
          type="text"
          placeholder="Search merchant, note, or category"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: 14,
            background: theme.surface,
            border: `1px solid ${theme.border}`,
            color: theme.text,
            fontSize: 14,
            fontFamily: "inherit",
            outline: "none",
            marginBottom: 14,
          }}
        />
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {(
          [
            { id: "all", label: "All" },
            { id: "expense", label: "Expenses" },
            { id: "income", label: "Income" },
          ] as { id: Filter; label: string }[]
        ).map((f) => (
          <Tap key={f.id} onClick={() => setFilter(f.id)}>
            <div
              style={{
                padding: "8px 16px",
                borderRadius: 16,
                fontSize: 13,
                fontWeight: 500,
                background: filter === f.id ? theme.primaryGrad : theme.surface,
                border: `1px solid ${filter === f.id ? "transparent" : theme.border}`,
                color: filter === f.id ? "#fff" : theme.textDim,
                transition: "all 180ms ease",
              }}
            >
              {f.label}
            </div>
          </Tap>
        ))}
      </div>

      {groups.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: theme.textDim, fontSize: 14 }}>
          No transactions yet
        </div>
      )}

      {groups.map((g, gi) => (
        <div key={gi} style={{ marginBottom: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              padding: "0 4px 8px",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: theme.textDim }}>{prettyDay(g.date)}</div>
            <div
              style={{
                fontSize: 12,
                color: g.total >= 0 ? theme.success : theme.textSub,
                fontWeight: 500,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {g.total >= 0 ? "+" : "−"}
              {fmtAmt(Math.abs(g.total), settings.currency, balanceHidden)}
            </div>
          </div>
          <Card theme={theme} pad={0}>
            {g.items.map((t, i) => (
              <TxRow
                key={t.id}
                tx={t}
                theme={theme}
                settings={settings}
                hidden={balanceHidden}
                isLast={i === g.items.length - 1}
                onClick={() => onSelectTx(t)}
              />
            ))}
          </Card>
        </div>
      ))}
    </div>
  );
}
