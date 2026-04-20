import { Icon, Icons } from "../Icons";
import type { Currency } from "../data";
import { CAT_MAP, fmtAmt } from "../data";

export type ToastData = { type: "expense" | "income"; amount: number; cat: string };

export function Toast({ toast, settings }: { toast: ToastData; settings: { currency: Currency } }) {
  const cat = CAT_MAP[toast.cat];
  const isIncome = toast.type === "income";
  return (
    <div
      style={{
        position: "absolute",
        top: 80,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 200,
        animation: "unbp-scaleIn 300ms cubic-bezier(0.2,0.9,0.3,1.3)",
        minWidth: 240,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 14px 10px 10px",
          background: "rgba(28, 26, 40, 0.95)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 20,
          boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          color: "#fff",
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            background: isIncome ? "rgba(74,222,128,0.2)" : `${cat.color}30`,
            color: isIncome ? "#4ade80" : cat.color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon path={Icons.check} size={16} stroke={2.5} />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>
            {isIncome ? "Income added" : "Expense added"}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>
            {isIncome ? "+" : "−"}
            {fmtAmt(toast.amount, settings.currency)} · {cat.label}
          </div>
        </div>
      </div>
    </div>
  );
}
