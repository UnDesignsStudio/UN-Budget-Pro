import type { ReactNode } from "react";
import { Icon, Icons } from "../Icons";
import { AnimatedNumber, Card, CatIcon, Tap } from "../primitives";
import type { Theme } from "../theme";
import type { ChartStyle, Currency, Profile, Tx } from "../data";
import { CAT_MAP, fmtAmt, firstName, initialsOf } from "../data";

type Settings = { currency: Currency };

export function Dashboard({
  theme,
  dark,
  txs,
  settings,
  onSeeAll,
  chartStyle,
  balanceHidden,
  toggleHidden,
  profile,
  onSelectTx,
  onOpenProfile,
}: {
  theme: Theme;
  dark: boolean;
  txs: Tx[];
  settings: Settings;
  onAdd: () => void;
  onSeeAll: () => void;
  chartStyle: ChartStyle;
  balanceHidden: boolean;
  toggleHidden: () => void;
  profile: Profile;
  onSelectTx: (tx: Tx) => void;
  onOpenProfile: () => void;
}) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const spent = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - spent;
  const pctSpent = income > 0 ? Math.min(1, spent / income) : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const dailySpend = days.map((d) => {
    const dayStr = d.toDateString();
    return txs
      .filter((t) => t.type === "expense" && new Date(t.date).toDateString() === dayStr)
      .reduce((s, t) => s + t.amount, 0);
  });
  const maxSpend = Math.max(...dailySpend, 1);

  const byCategory: Record<string, number> = {};
  for (const t of txs.filter((x) => x.type === "expense")) {
    byCategory[t.cat] = (byCategory[t.cat] || 0) + t.amount;
  }
  const topCats = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, amt]) => ({ cat: CAT_MAP[id], amt, pct: spent > 0 ? amt / spent : 0 }));

  const recent = txs.slice(0, 3);

  return (
    <div style={{ padding: "0 20px 100px", color: theme.text }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
          marginTop: 4,
        }}
      >
        <div>
          <div style={{ fontSize: 13, color: theme.textDim, letterSpacing: 0.2, marginBottom: 2 }}>
            {greeting}, {firstName(profile.name)}
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: -0.3 }}>{profile.name}</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <IconBtn theme={theme} onClick={onOpenProfile}>
            <Icon path={Icons.bell} size={20} />
          </IconBtn>
          <div
            onClick={onOpenProfile}
            style={{
              cursor: "pointer",
              width: 40,
              height: 40,
              borderRadius: 20,
              background: theme.primaryGrad,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 600,
              color: "#fff",
            }}
          >
            {initialsOf(profile.name)}
          </div>
        </div>
      </div>

      <div
        style={{
          background: theme.primaryGrad,
          borderRadius: 28,
          padding: "22px 24px 24px",
          position: "relative",
          overflow: "hidden",
          marginBottom: 16,
          boxShadow: dark
            ? "0 20px 60px -20px rgba(139,92,246,0.5), 0 8px 24px -8px rgba(217,70,239,0.3)"
            : "0 16px 48px -20px rgba(124,58,237,0.4)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: "radial-gradient(ellipse 80% 60% at 100% 0%, rgba(255,255,255,0.2), transparent 60%)",
          }}
        />
        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "rgba(255,255,255,0.85)",
                letterSpacing: 0.8,
                textTransform: "uppercase",
                fontWeight: 500,
              }}
            >
              Total Balance
            </div>
            <Tap
              onClick={toggleHidden}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                background: "rgba(255,255,255,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
            >
              <Icon path={balanceHidden ? Icons.eyeOff : Icons.eye} size={16} />
            </Tap>
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 600,
              color: "#fff",
              letterSpacing: -1,
              lineHeight: 1.05,
              marginBottom: 14,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <AnimatedNumber value={balance} format={(v) => fmtAmt(v, settings.currency, balanceHidden)} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <MiniStat
              icon="arrowDown"
              label="Income"
              value={fmtAmt(income, settings.currency, balanceHidden)}
              color="#4ade80"
            />
            <MiniStat
              icon="arrowUp"
              label="Spent"
              value={fmtAmt(spent, settings.currency, balanceHidden)}
              color="#fda4af"
            />
          </div>
        </div>
      </div>

      <Card theme={theme} pad={16} style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontSize: 14, color: theme.textDim }}>Spent this month</div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{Math.round(pctSpent * 100)}%</div>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: theme.surfaceHi, overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${pctSpent * 100}%`,
              background: theme.primaryGrad,
              borderRadius: 4,
              transition: "width 600ms ease",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            color: theme.textSub,
            marginTop: 8,
          }}
        >
          <span>{fmtAmt(spent, settings.currency, balanceHidden)} spent</span>
          <span>{fmtAmt(Math.max(0, income - spent), settings.currency, balanceHidden)} left</span>
        </div>
      </Card>

      <Card theme={theme} pad={18} style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 14, color: theme.textDim, marginBottom: 2 }}>Last 7 days</div>
            <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>
              {fmtAmt(dailySpend.reduce((s, x) => s + x, 0), settings.currency, balanceHidden)}
            </div>
          </div>
          <Pill theme={theme}>
            <Icon path={Icons.trending} size={12} style={{ marginRight: 4, color: theme.success }} />
            <span style={{ color: theme.success }}>−12%</span>
          </Pill>
        </div>
        <Chart values={dailySpend} days={days} max={maxSpend} theme={theme} style={chartStyle} />
      </Card>

      {topCats.length > 0 && (
        <>
          <SectionHeader title="Top categories" theme={theme} />
          <Card theme={theme} pad={0} style={{ marginBottom: 16 }}>
            {topCats.map((row, i) => (
              <div
                key={row.cat.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "14px 16px",
                  borderBottom: i < topCats.length - 1 ? `1px solid ${theme.border}` : "none",
                }}
              >
                <CatIcon cat={row.cat} size={36} radius={10} />
                <div style={{ flex: 1, marginLeft: 12, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6 }}>{row.cat.label}</div>
                  <div style={{ height: 4, borderRadius: 2, background: theme.surfaceHi, overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${row.pct * 100}%`,
                        background: row.cat.color,
                        borderRadius: 2,
                      }}
                    />
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    marginLeft: 12,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {fmtAmt(row.amt, settings.currency, balanceHidden)}
                </div>
              </div>
            ))}
          </Card>
        </>
      )}

      <SectionHeader title="Recent activity" action="See all" onAction={onSeeAll} theme={theme} />
      <Card theme={theme} pad={0}>
        {recent.length === 0 ? (
          <div style={{ padding: "24px 16px", textAlign: "center", color: theme.textSub, fontSize: 13 }}>
            No activity yet
          </div>
        ) : (
          recent.map((t, i) => (
            <TxRow
              key={t.id}
              tx={t}
              theme={theme}
              settings={settings}
              hidden={balanceHidden}
              isLast={i === recent.length - 1}
              onClick={() => onSelectTx(t)}
            />
          ))
        )}
      </Card>
    </div>
  );
}

export function IconBtn({
  children,
  onClick,
  theme,
}: {
  children: ReactNode;
  onClick?: () => void;
  theme: Theme;
}) {
  return (
    <Tap
      onClick={onClick}
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: theme.text,
      }}
    >
      {children}
    </Tap>
  );
}

export function Pill({ children, theme }: { children: ReactNode; theme: Theme }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 10px",
        borderRadius: 12,
        background: theme.surfaceHi,
        fontSize: 12,
        fontWeight: 500,
      }}
    >
      {children}
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        background: "rgba(255,255,255,0.15)",
        borderRadius: 16,
        padding: "10px 12px",
        backdropFilter: "blur(8px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            background: color,
            color: "#0a0a0f",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon path={Icons[icon]} size={11} stroke={2.5} />
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", fontWeight: 500 }}>{label}</div>
      </div>
      <div
        style={{
          fontSize: 15,
          fontWeight: 600,
          color: "#fff",
          fontVariantNumeric: "tabular-nums",
          letterSpacing: -0.2,
        }}
      >
        {value}
      </div>
    </div>
  );
}

export function SectionHeader({
  title,
  action,
  onAction,
  theme,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  theme: Theme;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        padding: "4px 4px 10px",
      }}
    >
      <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: -0.2 }}>{title}</div>
      {action && (
        <Tap onClick={onAction}>
          <div style={{ fontSize: 13, color: theme.primary, fontWeight: 500 }}>{action}</div>
        </Tap>
      )}
    </div>
  );
}

export function Chart({
  values,
  days,
  max,
  theme,
  style = "bars",
}: {
  values: number[];
  days: Date[];
  max: number;
  theme: Theme;
  style?: ChartStyle;
}) {
  const W = 320;
  const H = 110;
  const pad = 8;
  const bw = (W - pad * 2) / values.length;

  if (style === "bars") {
    return (
      <div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 110, padding: "0 4px" }}>
          {values.map((v, i) => {
            const h = max > 0 ? (v / max) * 88 + 4 : 4;
            const isToday = i === 6;
            return (
              <div
                key={i}
                style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}
              >
                <div
                  style={{
                    width: "100%",
                    height: h,
                    background: isToday ? theme.primaryGrad : theme.surfaceHi,
                    borderRadius: 6,
                    transition: "height 500ms cubic-bezier(0.2,0.8,0.2,1)",
                  }}
                />
              </div>
            );
          })}
        </div>
        <DayLabels days={days} theme={theme} />
      </div>
    );
  }

  const pts = values.map((v, i) => {
    const x = pad + bw * i + bw / 2;
    const y = max > 0 ? H - pad - (v / max) * (H - pad * 2 - 4) : H - pad;
    return [x, y] as const;
  });
  const linePath = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const areaPath = `${linePath} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`;

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity="0.4" />
            <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
          </linearGradient>
        </defs>
        {style === "area" && <path d={areaPath} fill="url(#chartGrad)" />}
        <path
          d={linePath}
          fill="none"
          stroke={theme.primary}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === 6 ? 4 : 2.5}
            fill={i === 6 ? theme.primary : theme.surface}
            stroke={theme.primary}
            strokeWidth="2"
          />
        ))}
      </svg>
      <DayLabels days={days} theme={theme} />
    </div>
  );
}

function DayLabels({ days, theme }: { days: Date[]; theme: Theme }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-around",
        marginTop: 8,
        fontSize: 11,
        color: theme.textSub,
        fontWeight: 500,
      }}
    >
      {days.map((d, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            textAlign: "center",
            color: i === 6 ? theme.primary : theme.textSub,
            fontWeight: i === 6 ? 600 : 500,
          }}
        >
          {d.toLocaleDateString("en-US", { weekday: "narrow" })}
        </div>
      ))}
    </div>
  );
}

export function TxRow({
  tx,
  theme,
  settings,
  hidden,
  isLast,
  onClick,
}: {
  tx: Tx;
  theme: Theme;
  settings: Settings;
  hidden: boolean;
  isLast: boolean;
  onClick?: () => void;
}) {
  const cat = CAT_MAP[tx.cat];
  const isIncome = tx.type === "income";
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        padding: "12px 16px",
        borderBottom: isLast ? "none" : `1px solid ${theme.border}`,
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <CatIcon cat={cat} size={40} radius={12} />
      <div style={{ flex: 1, marginLeft: 12, minWidth: 0 }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 500,
            marginBottom: 2,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {tx.merchant}
        </div>
        <div
          style={{
            fontSize: 12,
            color: theme.textSub,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {tx.note || cat?.label}
        </div>
      </div>
      <div style={{ textAlign: "right", marginLeft: 8 }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: isIncome ? theme.success : theme.text,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: -0.2,
          }}
        >
          {isIncome ? "+" : "−"}
          {fmtAmt(tx.amount, settings.currency, hidden)}
        </div>
        <div style={{ fontSize: 11, color: theme.textSub, marginTop: 1 }}>
          {new Date(tx.date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}
