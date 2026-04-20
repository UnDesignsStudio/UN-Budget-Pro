import { Icon, Icons } from "../Icons";
import { Tap } from "../primitives";
import type { Theme } from "../theme";

export type Tab = "home" | "txs" | "stats" | "profile";

export function BottomNav({
  tab,
  setTab,
  onAdd,
  theme,
  dark,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  onAdd: () => void;
  theme: Theme;
  dark: boolean;
}) {
  const items: Array<{ id: Tab | "add"; icon: string; label: string }> = [
    { id: "home", icon: "home", label: "Home" },
    { id: "txs", icon: "list", label: "Activity" },
    { id: "add", icon: "plus", label: "Add" },
    { id: "stats", icon: "stats", label: "Insights" },
    { id: "profile", icon: "user", label: "Profile" },
  ];
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: "10px 14px 28px",
        background: dark
          ? "linear-gradient(to top, rgba(10,10,15,0.95) 40%, rgba(10,10,15,0) 100%)"
          : "linear-gradient(to top, rgba(243,240,250,0.95) 40%, rgba(243,240,250,0) 100%)",
        zIndex: 20,
      }}
    >
      <div
        style={{
          background: dark ? "rgba(28, 26, 40, 0.85)" : "rgba(255,255,255,0.85)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          border: `1px solid ${theme.border}`,
          borderRadius: 28,
          padding: "6px 6px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          boxShadow: dark ? "0 10px 30px rgba(0,0,0,0.4)" : "0 10px 30px rgba(124,58,237,0.15)",
        }}
      >
        {items.map((it) => {
          if (it.id === "add") {
            return (
              <Tap key="add" onClick={onAdd}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    background: theme.primaryGrad,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    boxShadow: `0 8px 20px -4px ${theme.primaryBg}80`,
                    margin: "0 2px",
                  }}
                >
                  <Icon path={Icons.plus} size={22} stroke={2.5} />
                </div>
              </Tap>
            );
          }
          const active = tab === it.id;
          return (
            <Tap key={it.id} onClick={() => setTab(it.id as Tab)} style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  padding: "8px 4px",
                  color: active ? theme.primary : theme.textSub,
                  transition: "color 160ms ease",
                }}
              >
                <Icon path={Icons[it.icon]} size={20} stroke={active ? 2.2 : 1.8} />
                <div style={{ fontSize: 10, fontWeight: active ? 600 : 500 }}>{it.label}</div>
              </div>
            </Tap>
          );
        })}
      </div>
    </div>
  );
}
