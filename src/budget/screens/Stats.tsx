import { Card, CatIcon } from "../primitives";
import type { Theme } from "../theme";
import type { ChartStyle, Currency, Tx } from "../data";
import { CAT_MAP, fmtAmt } from "../data";
import { Chart } from "./Dashboard";

type Settings = { currency: Currency };

export function Stats({
  theme,
  txs,
  settings,
  balanceHidden,
  chartStyle,
}: {
  theme: Theme;
  txs: Tx[];
  settings: Settings;
  balanceHidden: boolean;
  chartStyle: ChartStyle;
}) {
  const spent = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const dailySpend = days.map((d) =>
    txs
      .filter((t) => t.type === "expense" && new Date(t.date).toDateString() === d.toDateString())
      .reduce((s, t) => s + t.amount, 0),
  );
  const maxSpend = Math.max(...dailySpend, 1);

  const byCategory: Record<string, number> = {};
  for (const t of txs.filter((x) => x.type === "expense")) {
    byCategory[t.cat] = (byCategory[t.cat] || 0) + t.amount;
  }
  const allCats = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([id, amt]) => ({ cat: CAT_MAP[id], amt, pct: spent > 0 ? amt / spent : 0 }));

  const R = 62;
  const STROKE = 16;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div style={{ padding: "0 20px 100px", color: theme.text }}>
      <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.8, marginBottom: 18 }}>Insights</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        <Card theme={theme} pad={14}>
          <div style={{ fontSize: 12, color: theme.textSub, marginBottom: 4 }}>Income</div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: theme.success,
              letterSpacing: -0.3,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {fmtAmt(income, settings.currency, balanceHidden)}
          </div>
        </Card>
        <Card theme={theme} pad={14}>
          <div style={{ fontSize: 12, color: theme.textSub, marginBottom: 4 }}>Spent</div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: theme.text,
              letterSpacing: -0.3,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {fmtAmt(spent, settings.currency, balanceHidden)}
          </div>
        </Card>
      </div>

      <Card theme={theme} pad={18} style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 14, color: theme.textDim, marginBottom: 4 }}>This week</div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: -0.4,
            marginBottom: 16,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {fmtAmt(dailySpend.reduce((s, x) => s + x, 0), settings.currency, balanceHidden)}
        </div>
        <Chart values={dailySpend} days={days} max={maxSpend} theme={theme} style={chartStyle} />
      </Card>

      {allCats.length > 0 && (
        <Card theme={theme} pad={20} style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Categories</div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 18 }}>
            <svg width="160" height="160" viewBox="0 0 160 160" style={{ flexShrink: 0 }}>
              <circle cx="80" cy="80" r={R} fill="none" stroke={theme.surfaceHi} strokeWidth={STROKE} />
              {allCats.slice(0, 6).map((row, i) => {
                const len = row.pct * C;
                const seg = (
                  <circle
                    key={i}
                    cx="80"
                    cy="80"
                    r={R}
                    fill="none"
                    stroke={row.cat.color}
                    strokeWidth={STROKE}
                    strokeDasharray={`${len} ${C - len}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="round"
                    transform="rotate(-90 80 80)"
                  />
                );
                offset += len + 2;
                return seg;
              })}
              <text x="80" y="74" textAnchor="middle" fontSize="11" fill={theme.textSub} fontWeight="500">
                Total
              </text>
              <text
                x="80"
                y="92"
                textAnchor="middle"
                fontSize="16"
                fill={theme.text}
                fontWeight="600"
                fontFamily="Geist Mono, ui-monospace, monospace"
              >
                {balanceHidden ? "• • •" : spent > 999 ? `${Math.round(spent / 1000)}k` : String(spent)}
              </text>
            </svg>
            <div style={{ flex: 1, minWidth: 0 }}>
              {allCats.slice(0, 4).map((row) => (
                <div
                  key={row.cat.id}
                  style={{ display: "flex", alignItems: "center", marginBottom: 8 }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      background: row.cat.color,
                      marginRight: 8,
                      flexShrink: 0,
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      fontSize: 12,
                      color: theme.textDim,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {row.cat.label}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginLeft: 8 }}>
                    {Math.round(row.pct * 100)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            {allCats.map((row, i) => (
              <div
                key={row.cat.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 0",
                  borderTop: i === 0 ? `1px solid ${theme.border}` : "none",
                  borderBottom: `1px solid ${theme.border}`,
                }}
              >
                <CatIcon cat={row.cat} size={32} radius={10} />
                <div style={{ flex: 1, marginLeft: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{row.cat.label}</div>
                  <div style={{ fontSize: 11, color: theme.textSub }}>
                    {Math.round(row.pct * 100)}% of spending
                  </div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                  {fmtAmt(row.amt, settings.currency, balanceHidden)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
