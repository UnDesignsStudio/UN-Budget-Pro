import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Icon, Icons } from "../Icons";
import { Card, Tap } from "../primitives";
import { useLocalStorage } from "../storage";
import type { Theme } from "../theme";
import type { ChartStyle, Currency, Profile } from "../data";
import { fmtAmt, initialsOf } from "../data";
import { SectionHeader } from "./Dashboard";

type ListItem = { id: number; name: string; amount: string };

type DetailKey =
  | "accounts"
  | "goals"
  | "budgets"
  | "cards"
  | "notifications"
  | "privacy"
  | "help"
  | null;

export function Settings({
  theme,
  currency,
  onCurrencyChange,
  dark,
  onToggleDark,
  balanceHidden,
  toggleHidden,
  chartStyle,
  onChartStyleChange,
  profile,
  onProfileChange,
}: {
  theme: Theme;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  dark: boolean;
  onToggleDark: () => void;
  balanceHidden: boolean;
  toggleHidden: () => void;
  chartStyle: ChartStyle;
  onChartStyleChange: (s: ChartStyle) => void;
  profile: Profile;
  onProfileChange: (p: Profile) => void;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [detail, setDetail] = useState<DetailKey>(null);

  const [accounts, setAccounts] = useLocalStorage<ListItem[]>("unbp:accounts", [
    { id: 1, name: "Checking", amount: "45000" },
  ]);
  const [goals, setGoals] = useLocalStorage<ListItem[]>("unbp:goals", [
    { id: 1, name: "Emergency fund", amount: "300000" },
  ]);
  const [budgets, setBudgets] = useLocalStorage<ListItem[]>("unbp:budgets", [
    { id: 1, name: "Groceries", amount: "30000" },
  ]);
  const [cards, setCards] = useLocalStorage<ListItem[]>("unbp:cards", [
    { id: 1, name: "Visa •• 4421", amount: "" },
  ]);

  const [notifEnabled, setNotifEnabled] = useLocalStorage<boolean>("unbp:notif", true);
  const [lockApp, setLockApp] = useLocalStorage<boolean>("unbp:lockapp", false);

  return (
    <div style={{ padding: "0 20px 100px", color: theme.text }}>
      <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.8, marginBottom: 18 }}>Profile</div>

      <div
        onClick={() => setEditOpen(true)}
        style={{
          background: theme.primaryGrad,
          borderRadius: 24,
          padding: "22px 20px",
          color: "#fff",
          marginBottom: 20,
          position: "relative",
          overflow: "hidden",
          cursor: "pointer",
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
        <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 29,
              background: "rgba(255,255,255,0.25)",
              backdropFilter: "blur(10px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 600,
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.3)",
            }}
          >
            {initialsOf(profile.name)}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 2 }}>{profile.name}</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)" }}>{profile.email}</div>
          </div>
          <Icon path={Icons.pencil} size={18} />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 18, position: "relative" }}>
          {[
            { label: "Plan", value: profile.plan },
            { label: "Since", value: profile.since },
            { label: "Accounts", value: profile.accounts },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(10px)",
                borderRadius: 14,
                padding: "10px 12px",
              }}
            >
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      <SectionHeader title="Preferences" theme={theme} />
      <Card theme={theme} pad={0} style={{ marginBottom: 16 }}>
        <SettingRow theme={theme} icon={dark ? "moon" : "sun"} iconBg="#8b5cf6" label="Appearance">
          <Toggle on={dark} onChange={onToggleDark} theme={theme} />
        </SettingRow>
        <SettingRow
          theme={theme}
          icon={balanceHidden ? "eyeOff" : "eye"}
          iconBg="#ec4899"
          label="Hide balance"
        >
          <Toggle on={balanceHidden} onChange={toggleHidden} theme={theme} />
        </SettingRow>
        <SettingRow theme={theme} icon="globe" iconBg="#3b82f6" label="Currency" value={currency}>
          <CurrencyPicker current={currency} onChange={onCurrencyChange} theme={theme} />
        </SettingRow>
        <SettingRow theme={theme} icon="stats" iconBg="#22c55e" label="Chart style" last>
          <ChartStylePicker current={chartStyle} onChange={onChartStyleChange} theme={theme} />
        </SettingRow>
      </Card>

      <SectionHeader title="Financial" theme={theme} />
      <Card theme={theme} pad={0} style={{ marginBottom: 16 }}>
        <SettingRow
          theme={theme}
          icon="bank"
          iconBg="#a78bfa"
          label="Accounts"
          value={String(accounts.length)}
          chevron
          onClick={() => setDetail("accounts")}
        />
        <SettingRow
          theme={theme}
          icon="target"
          iconBg="#22c55e"
          label="Savings goals"
          value={String(goals.length)}
          chevron
          onClick={() => setDetail("goals")}
        />
        <SettingRow
          theme={theme}
          icon="piggy"
          iconBg="#f59e0b"
          label="Budgets"
          value={String(budgets.length)}
          chevron
          onClick={() => setDetail("budgets")}
        />
        <SettingRow
          theme={theme}
          icon="card"
          iconBg="#ef4444"
          label="Cards"
          value={String(cards.length)}
          chevron
          last
          onClick={() => setDetail("cards")}
        />
      </Card>

      <SectionHeader title="General" theme={theme} />
      <Card theme={theme} pad={0} style={{ marginBottom: 16 }}>
        <SettingRow
          theme={theme}
          icon="bell"
          iconBg="#64748b"
          label="Notifications"
          value={notifEnabled ? "On" : "Off"}
          chevron
          onClick={() => setDetail("notifications")}
        />
        <SettingRow
          theme={theme}
          icon="shield"
          iconBg="#0ea5e9"
          label="Privacy & security"
          chevron
          onClick={() => setDetail("privacy")}
        />
        <SettingRow
          theme={theme}
          icon="help"
          iconBg="#8b5cf6"
          label="Help & support"
          chevron
          last
          onClick={() => setDetail("help")}
        />
      </Card>

      <div style={{ textAlign: "center", padding: "20px 0 8px", fontSize: 11, color: theme.textSub }}>
        UN Budget Pro — v2.4.1
      </div>

      <ProfileEditSheet
        theme={theme}
        open={editOpen}
        profile={profile}
        onClose={() => setEditOpen(false)}
        onSave={(p) => {
          onProfileChange(p);
          setEditOpen(false);
        }}
      />

      <ListSheet
        theme={theme}
        open={detail === "accounts"}
        title="Accounts"
        itemLabel="Account name"
        showAmount
        currency={currency}
        items={accounts}
        onChange={setAccounts}
        onClose={() => setDetail(null)}
      />
      <ListSheet
        theme={theme}
        open={detail === "goals"}
        title="Savings goals"
        itemLabel="Goal name"
        showAmount
        currency={currency}
        items={goals}
        onChange={setGoals}
        onClose={() => setDetail(null)}
      />
      <ListSheet
        theme={theme}
        open={detail === "budgets"}
        title="Budgets"
        itemLabel="Category"
        showAmount
        currency={currency}
        items={budgets}
        onChange={setBudgets}
        onClose={() => setDetail(null)}
      />
      <ListSheet
        theme={theme}
        open={detail === "cards"}
        title="Cards"
        itemLabel="Card label"
        showAmount={false}
        currency={currency}
        items={cards}
        onChange={setCards}
        onClose={() => setDetail(null)}
      />

      <InfoSheet theme={theme} open={detail === "notifications"} title="Notifications" onClose={() => setDetail(null)}>
        <SheetRow theme={theme} label="Enable notifications">
          <Toggle on={notifEnabled} onChange={setNotifEnabled} theme={theme} />
        </SheetRow>
        <div style={{ fontSize: 12, color: theme.textSub, padding: "12px 4px 0", lineHeight: 1.5 }}>
          When on, you'll see a toast after each transaction and a weekly spending summary.
        </div>
      </InfoSheet>

      <InfoSheet theme={theme} open={detail === "privacy"} title="Privacy & security" onClose={() => setDetail(null)}>
        <SheetRow theme={theme} label="Hide balance on open">
          <Toggle on={balanceHidden} onChange={toggleHidden} theme={theme} />
        </SheetRow>
        <SheetRow theme={theme} label="Require unlock">
          <Toggle on={lockApp} onChange={setLockApp} theme={theme} />
        </SheetRow>
        <div style={{ fontSize: 12, color: theme.textSub, padding: "12px 4px 0", lineHeight: 1.5 }}>
          Your data stays on this device — nothing is sent to a server. Clearing browser storage will reset the app.
        </div>
      </InfoSheet>

      <InfoSheet theme={theme} open={detail === "help"} title="Help & support" onClose={() => setDetail(null)}>
        <SheetRow theme={theme} label="Email support">
          <a
            href="mailto:support@unbudget.pro"
            style={{ color: theme.primary, fontSize: 14, fontWeight: 600, textDecoration: "none" }}
          >
            support@unbudget.pro
          </a>
        </SheetRow>
        <SheetRow theme={theme} label="Version">
          <span style={{ color: theme.textDim, fontSize: 14 }}>v2.4.1</span>
        </SheetRow>
        <div style={{ fontSize: 12, color: theme.textSub, padding: "12px 4px 0", lineHeight: 1.5 }}>
          Tap any transaction to edit or delete it. Tap the profile card to edit your details.
        </div>
      </InfoSheet>
    </div>
  );
}

function SettingRow({
  theme,
  icon,
  iconBg,
  label,
  value,
  children,
  chevron,
  last,
  onClick,
}: {
  theme: Theme;
  icon: string;
  iconBg: string;
  label: string;
  value?: string;
  children?: ReactNode;
  chevron?: boolean;
  last?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        padding: "12px 16px",
        borderBottom: last ? "none" : `1px solid ${theme.border}`,
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          flexShrink: 0,
          background: iconBg,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon path={Icons[icon]} size={16} />
      </div>
      <div style={{ flex: 1, marginLeft: 12, fontSize: 15, fontWeight: 500 }}>{label}</div>
      {value && !children && (
        <div style={{ fontSize: 14, color: theme.textDim, marginRight: chevron ? 6 : 0 }}>{value}</div>
      )}
      {children}
      {chevron && (
        <Icon path={Icons.chevRight} size={14} style={{ color: theme.textSub, marginLeft: 6 }} />
      )}
    </div>
  );
}

function Toggle({
  on,
  onChange,
  theme,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  theme: Theme;
}) {
  return (
    <Tap onClick={() => onChange(!on)}>
      <div
        style={{
          width: 44,
          height: 26,
          borderRadius: 13,
          padding: 2,
          background: on ? theme.primaryBg : theme.surfaceHi,
          transition: "background 180ms ease",
          position: "relative",
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            background: "#fff",
            position: "absolute",
            top: 2,
            left: on ? 20 : 2,
            transition: "left 180ms cubic-bezier(0.3, 1.5, 0.5, 1)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
          }}
        />
      </div>
    </Tap>
  );
}

function CurrencyPicker({
  current,
  onChange,
  theme,
}: {
  current: Currency;
  onChange: (c: Currency) => void;
  theme: Theme;
}) {
  const [open, setOpen] = useState(false);
  const options: Currency[] = ["RSD", "€", "$", "£"];
  return (
    <div style={{ position: "relative" }}>
      <Tap onClick={() => setOpen((o) => !o)}>
        <div
          style={{
            padding: "4px 10px",
            borderRadius: 10,
            background: theme.surfaceHi,
            fontSize: 13,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: 4,
            color: theme.text,
          }}
        >
          {current}
          <Icon path={Icons.chevDown} size={12} />
        </div>
      </Tap>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 50 }} />
          <div
            style={{
              position: "absolute",
              top: "100%",
              right: 0,
              marginTop: 6,
              zIndex: 51,
              background: theme.surfaceElev,
              border: `1px solid ${theme.border}`,
              borderRadius: 12,
              padding: 4,
              minWidth: 90,
              boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
            }}
          >
            {options.map((o) => (
              <Tap
                key={o}
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
              >
                <div
                  style={{
                    padding: "8px 12px",
                    borderRadius: 8,
                    fontSize: 14,
                    background: o === current ? theme.primarySoft : "transparent",
                    color: o === current ? theme.primary : theme.text,
                    fontWeight: o === current ? 600 : 400,
                  }}
                >
                  {o}
                </div>
              </Tap>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ChartStylePicker({
  current,
  onChange,
  theme,
}: {
  current: ChartStyle;
  onChange: (s: ChartStyle) => void;
  theme: Theme;
}) {
  const options: ChartStyle[] = ["bars", "line", "area"];
  return (
    <div
      style={{
        display: "flex",
        gap: 2,
        background: theme.surfaceHi,
        borderRadius: 10,
        padding: 2,
      }}
    >
      {options.map((o) => (
        <Tap key={o} onClick={() => onChange(o)}>
          <div
            style={{
              padding: "4px 10px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 500,
              textTransform: "capitalize",
              color: current === o ? "#fff" : theme.textDim,
              background: current === o ? theme.primaryGrad : "transparent",
            }}
          >
            {o}
          </div>
        </Tap>
      ))}
    </div>
  );
}

function SheetShell({
  theme,
  open,
  onClose,
  title,
  children,
  headerAction,
}: {
  theme: Theme;
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  headerAction?: ReactNode;
}) {
  if (!open) return null;
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(4px)",
          zIndex: 100,
          animation: "unbp-fadeUp 200ms ease",
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          maxWidth: 480,
          background: theme.surface,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          zIndex: 101,
          maxHeight: "94%",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          animation: "unbp-slideUp 320ms cubic-bezier(0.2,0.9,0.3,1)",
          border: `1px solid ${theme.border}`,
          borderBottom: "none",
        }}
      >
        <div style={{ padding: "10px 0 6px", display: "flex", justifyContent: "center" }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: theme.borderHi }} />
        </div>
        <div
          style={{
            padding: "4px 20px 14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Tap onClick={onClose}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                background: theme.surfaceHi,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: theme.textDim,
              }}
            >
              <Icon path={Icons.close} size={16} />
            </div>
          </Tap>
          <div style={{ fontSize: 17, fontWeight: 600, color: theme.text }}>{title}</div>
          <div style={{ minWidth: 32 }}>{headerAction}</div>
        </div>
        <div
          style={{
            padding: "0 20px 32px",
            overflowY: "auto",
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
}

function InfoSheet({
  theme,
  open,
  title,
  onClose,
  children,
}: {
  theme: Theme;
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <SheetShell theme={theme} open={open} onClose={onClose} title={title}>
      <Card theme={theme} pad={0}>
        {children}
      </Card>
    </SheetShell>
  );
}

function SheetRow({
  theme,
  label,
  children,
}: {
  theme: Theme;
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 16px",
        borderBottom: `1px solid ${theme.border}`,
      }}
    >
      <div style={{ fontSize: 14, color: theme.text, fontWeight: 500 }}>{label}</div>
      {children}
    </div>
  );
}

function ListSheet({
  theme,
  open,
  title,
  itemLabel,
  showAmount,
  currency,
  items,
  onChange,
  onClose,
}: {
  theme: Theme;
  open: boolean;
  title: string;
  itemLabel: string;
  showAmount: boolean;
  currency: Currency;
  items: ListItem[];
  onChange: (items: ListItem[]) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (open) {
      setName("");
      setAmount("");
    }
  }, [open]);

  const inputStyle: CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    background: theme.surfaceHi,
    border: `1px solid ${theme.border}`,
    color: theme.text,
    fontSize: 14,
    fontFamily: "inherit",
    outline: "none",
  };

  const add = () => {
    const n = name.trim();
    if (!n) return;
    onChange([...items, { id: Date.now(), name: n, amount: showAmount ? amount.trim() : "" }]);
    setName("");
    setAmount("");
  };

  const remove = (id: number) => {
    onChange(items.filter((x) => x.id !== id));
  };

  return (
    <SheetShell theme={theme} open={open} onClose={onClose} title={title}>
      <Card theme={theme} pad={0} style={{ marginBottom: 14 }}>
        {items.length === 0 && (
          <div style={{ padding: "20px 16px", textAlign: "center", color: theme.textSub, fontSize: 13 }}>
            Nothing yet — add one below.
          </div>
        )}
        {items.map((it, i) => (
          <div
            key={it.id}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 16px",
              borderBottom: i < items.length - 1 ? `1px solid ${theme.border}` : "none",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 500,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {it.name}
              </div>
              {showAmount && it.amount && (
                <div style={{ fontSize: 12, color: theme.textSub, marginTop: 2 }}>
                  {fmtAmt(parseFloat(it.amount) || 0, currency)}
                </div>
              )}
            </div>
            <Tap onClick={() => remove(it.id)}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  background: "rgba(239,68,68,0.12)",
                  color: "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon path={Icons.trash} size={14} />
              </div>
            </Tap>
          </div>
        ))}
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <input
          type="text"
          placeholder={itemLabel}
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
        />
        {showAmount && (
          <input
            type="number"
            inputMode="decimal"
            placeholder={`Amount (${currency})`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={inputStyle}
          />
        )}
        <Tap onClick={add} disabled={!name.trim()}>
          <div
            style={{
              padding: "12px 16px",
              borderRadius: 14,
              background: name.trim() ? theme.primaryGrad : theme.surfaceHi,
              color: name.trim() ? "#fff" : theme.textSub,
              fontSize: 14,
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            Add
          </div>
        </Tap>
      </div>
    </SheetShell>
  );
}

function ProfileEditSheet({
  theme,
  open,
  profile,
  onClose,
  onSave,
}: {
  theme: Theme;
  open: boolean;
  profile: Profile;
  onClose: () => void;
  onSave: (p: Profile) => void;
}) {
  const [form, setForm] = useState<Profile>(profile);

  useEffect(() => {
    if (open) setForm(profile);
  }, [open, profile]);

  const inputStyle: CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    background: theme.surfaceHi,
    border: `1px solid ${theme.border}`,
    color: theme.text,
    fontSize: 14,
    fontFamily: "inherit",
    outline: "none",
  };

  const labelStyle: CSSProperties = {
    fontSize: 11,
    color: theme.textSub,
    letterSpacing: 0.6,
    marginBottom: 6,
    textTransform: "uppercase",
  };

  const set = <K extends keyof Profile>(key: K, val: Profile[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  return (
    <SheetShell
      theme={theme}
      open={open}
      onClose={onClose}
      title="Edit profile"
      headerAction={
        <Tap onClick={() => onSave(form)}>
          <div
            style={{
              padding: "7px 14px",
              borderRadius: 16,
              background: theme.primaryGrad,
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Save
          </div>
        </Tap>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <div style={labelStyle}>Name</div>
          <input
            type="text"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            style={inputStyle}
            placeholder="Your name"
          />
        </div>
        <div>
          <div style={labelStyle}>Email</div>
          <input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            style={inputStyle}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <div style={labelStyle}>Plan</div>
          <input
            type="text"
            value={form.plan}
            onChange={(e) => set("plan", e.target.value)}
            style={inputStyle}
            placeholder="Pro"
          />
        </div>
        <div>
          <div style={labelStyle}>Member since</div>
          <input
            type="text"
            value={form.since}
            onChange={(e) => set("since", e.target.value)}
            style={inputStyle}
            placeholder="Jan 2024"
          />
        </div>
        <div>
          <div style={labelStyle}>Accounts</div>
          <input
            type="text"
            value={form.accounts}
            onChange={(e) => set("accounts", e.target.value)}
            style={inputStyle}
            placeholder="1"
          />
        </div>
      </div>
    </SheetShell>
  );
}
