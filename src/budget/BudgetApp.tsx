import { useEffect, useState } from "react";
import { useTheme } from "./theme";
import { useLocalStorage } from "./storage";
import { DEFAULT_PROFILE, DEFAULT_TWEAKS, genSeed } from "./data";
import type { Currency, Profile, Tweaks, Tx } from "./data";
import { Dashboard } from "./screens/Dashboard";
import { Transactions } from "./screens/Transactions";
import { Stats } from "./screens/Stats";
import { Settings } from "./screens/Settings";
import { AddSheet } from "./screens/AddSheet";
import { BottomNav } from "./components/BottomNav";
import type { Tab } from "./components/BottomNav";
import { Toast } from "./components/Toast";
import type { ToastData } from "./components/Toast";

export default function BudgetApp() {
  const [tw, setTw] = useLocalStorage<Tweaks>("unbp:tweaks", DEFAULT_TWEAKS);
  const [txs, setTxs] = useLocalStorage<Tx[]>("unbp:txs", genSeed);
  const [profile, setProfile] = useLocalStorage<Profile>("unbp:profile", DEFAULT_PROFILE);
  const [tab, setTab] = useState<Tab>("home");
  const [addOpen, setAddOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Tx | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);

  const theme = useTheme(tw.dark);
  const settings = { currency: tw.currency };
  const balanceHidden = tw.hidden;

  useEffect(() => {
    document.documentElement.style.background = tw.dark ? "#0a0a0f" : "#f3f0fa";
    document.body.style.background = tw.dark ? "#0a0a0f" : "#f3f0fa";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", tw.dark ? "#0a0a0f" : "#f3f0fa");
  }, [tw.dark]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSave = (tx: Omit<Tx, "id">, editingId: number | null) => {
    if (editingId != null) {
      setTxs((prev) =>
        prev
          .map((t) => (t.id === editingId ? { ...tx, id: editingId } : t))
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      );
      setEditingTx(null);
      setAddOpen(false);
      setToast({ type: tx.type, amount: tx.amount, cat: tx.cat });
      return;
    }
    const newTx: Tx = { ...tx, id: Date.now() };
    setTxs((prev) => [newTx, ...prev]);
    setAddOpen(false);
    setToast({ type: tx.type, amount: tx.amount, cat: tx.cat });
  };

  const handleDelete = (id: number) => {
    setTxs((prev) => prev.filter((t) => t.id !== id));
    setEditingTx(null);
    setAddOpen(false);
  };

  const openNew = () => {
    setEditingTx(null);
    setAddOpen(true);
  };
  const openEdit = (tx: Tx) => {
    setEditingTx(tx);
    setAddOpen(true);
  };
  const closeSheet = () => {
    setAddOpen(false);
    setEditingTx(null);
  };

  const toggleHidden = () => setTw((s) => ({ ...s, hidden: !s.hidden }));
  const onToggleDark = () => setTw((s) => ({ ...s, dark: !s.dark }));
  const onCurrencyChange = (c: Currency) => setTw((s) => ({ ...s, currency: c }));
  const onChartStyleChange = (cs: Tweaks["chartStyle"]) =>
    setTw((s) => ({ ...s, chartStyle: cs }));

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: theme.bgGrad,
        color: theme.text,
        display: "flex",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 480,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: theme.bgGrad,
        }}
      >
        <div style={{ height: "env(safe-area-inset-top, 0px)", flexShrink: 0 }} />

        <div
          key={tab}
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            animation: "unbp-fadeUp 260ms ease",
            paddingTop: 18,
          }}
        >
          {tab === "home" && (
            <Dashboard
              theme={theme}
              dark={tw.dark}
              txs={txs}
              settings={settings}
              onAdd={openNew}
              onSeeAll={() => setTab("txs")}
              chartStyle={tw.chartStyle}
              balanceHidden={balanceHidden}
              toggleHidden={toggleHidden}
              profile={profile}
              onSelectTx={openEdit}
              onOpenProfile={() => setTab("profile")}
            />
          )}
          {tab === "txs" && (
            <Transactions
              theme={theme}
              txs={txs}
              settings={settings}
              balanceHidden={balanceHidden}
              onSelectTx={openEdit}
            />
          )}
          {tab === "stats" && (
            <Stats
              theme={theme}
              txs={txs}
              settings={settings}
              balanceHidden={balanceHidden}
              chartStyle={tw.chartStyle}
            />
          )}
          {tab === "profile" && (
            <Settings
              theme={theme}
              currency={tw.currency}
              onCurrencyChange={onCurrencyChange}
              dark={tw.dark}
              onToggleDark={onToggleDark}
              balanceHidden={balanceHidden}
              toggleHidden={toggleHidden}
              chartStyle={tw.chartStyle}
              onChartStyleChange={onChartStyleChange}
              profile={profile}
              onProfileChange={setProfile}
            />
          )}
        </div>

        <BottomNav
          tab={tab}
          setTab={setTab}
          onAdd={openNew}
          theme={theme}
          dark={tw.dark}
        />

        {toast && <Toast toast={toast} settings={settings} />}

        <AddSheet
          theme={theme}
          open={addOpen}
          onClose={closeSheet}
          onSave={handleSave}
          onDelete={handleDelete}
          editing={editingTx}
          settings={settings}
        />
      </div>
    </div>
  );
}
