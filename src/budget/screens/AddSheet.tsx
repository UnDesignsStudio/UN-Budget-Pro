import { useEffect, useState } from "react";
import { Icon, Icons } from "../Icons";
import { Tap } from "../primitives";
import type { Theme } from "../theme";
import type { Currency, Tx } from "../data";
import { CATEGORIES, CAT_MAP, INCOME_CATEGORIES } from "../data";

type Settings = { currency: Currency };
type TxType = "expense" | "income";

export function AddSheet({
  theme,
  open,
  onClose,
  onSave,
  onDelete,
  editing,
  settings,
}: {
  theme: Theme;
  open: boolean;
  onClose: () => void;
  onSave: (tx: Omit<Tx, "id">, editingId: number | null) => void;
  onDelete?: (id: number) => void;
  editing?: Tx | null;
  settings: Settings;
}) {
  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [cat, setCat] = useState<string>("groceries");
  const [merchant, setMerchant] = useState("");
  const [note, setNote] = useState("");
  const cats = type === "expense" ? CATEGORIES : INCOME_CATEGORIES;
  const isEdit = !!editing;

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setType(editing.type);
      setAmount(String(editing.amount));
      setCat(editing.cat);
      setMerchant(editing.merchant);
      setNote(editing.note);
    } else {
      setType("expense");
      setAmount("");
      setCat("groceries");
      setMerchant("");
      setNote("");
    }
  }, [open, editing]);

  useEffect(() => {
    if (isEdit) return;
    setCat(type === "expense" ? "groceries" : "salary");
  }, [type, isEdit]);

  const handleKey = (k: string) => {
    if (k === "back") return setAmount((a) => a.slice(0, -1));
    if (k === ".") return setAmount((a) => (a.includes(".") ? a : (a || "0") + "."));
    setAmount((a) => {
      if (a === "0") return k;
      if (a.length >= 10) return a;
      return a + k;
    });
  };

  const canSave = parseFloat(amount) > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave(
      {
        type,
        cat,
        amount: parseFloat(amount),
        merchant: merchant.trim() || CAT_MAP[cat].label,
        note: note.trim(),
        date: editing ? editing.date : new Date().toISOString(),
      },
      editing ? editing.id : null,
    );
  };

  const handleDelete = () => {
    if (!editing || !onDelete) return;
    onDelete(editing.id);
  };

  if (!open) return null;

  const inputStyle: React.CSSProperties = {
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
        <div style={{ padding: "10px 0 6px", display: "flex", justifyContent: "center", flexShrink: 0 }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: theme.borderHi }} />
        </div>

        <div style={{ padding: "4px 20px 12px", flexShrink: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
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
            <div style={{ fontSize: 17, fontWeight: 600, color: theme.text }}>
              {isEdit ? "Edit transaction" : "New transaction"}
            </div>
            <Tap onClick={handleSave} disabled={!canSave}>
              <div
                style={{
                  padding: "7px 14px",
                  borderRadius: 16,
                  background: canSave ? theme.primaryGrad : theme.surfaceHi,
                  color: canSave ? "#fff" : theme.textSub,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Save
              </div>
            </Tap>
          </div>

          <div
            style={{
              background: theme.surfaceHi,
              borderRadius: 14,
              padding: 4,
              display: "flex",
              gap: 4,
            }}
          >
            {(
              [
                { id: "expense", label: "Expense", icon: "arrowUp" },
                { id: "income", label: "Income", icon: "arrowDown" },
              ] as { id: TxType; label: string; icon: string }[]
            ).map((t) => (
              <Tap key={t.id} onClick={() => setType(t.id)} style={{ flex: 1 }}>
                <div
                  style={{
                    padding: "9px 10px",
                    borderRadius: 10,
                    textAlign: "center",
                    background:
                      type === t.id
                        ? t.id === "income"
                          ? theme.successBg
                          : theme.primarySoft
                        : "transparent",
                    color:
                      type === t.id
                        ? t.id === "income"
                          ? theme.success
                          : theme.primary
                        : theme.textDim,
                    fontSize: 14,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    transition: "all 180ms ease",
                  }}
                >
                  <Icon path={Icons[t.icon]} size={14} />
                  {t.label}
                </div>
              </Tap>
            ))}
          </div>
        </div>

        <div style={{ padding: "14px 20px 12px", textAlign: "center", flexShrink: 0 }}>
          <div style={{ fontSize: 11, color: theme.textSub, letterSpacing: 0.6, marginBottom: 4 }}>
            AMOUNT
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 600,
              letterSpacing: -1.5,
              color: theme.text,
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
            }}
          >
            <span style={{ color: amount ? theme.text : theme.textSub }}>{amount || "0"}</span>
            <span
              style={{
                fontSize: 22,
                color: theme.textDim,
                marginLeft: 6,
                fontWeight: 500,
              }}
            >
              {settings.currency}
            </span>
          </div>
        </div>

        <div style={{ padding: "0 20px 12px", flex: 1, overflowY: "auto" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
            <input
              type="text"
              placeholder="Merchant (e.g. Maxi)"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="Note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ fontSize: 11, color: theme.textSub, letterSpacing: 0.6, marginBottom: 10 }}>
            CATEGORY
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 10,
              marginBottom: 16,
            }}
          >
            {cats.map((c) => {
              const active = cat === c.id;
              return (
                <Tap key={c.id} onClick={() => setCat(c.id)}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 14,
                        background: active ? c.color : `${c.color}22`,
                        color: active ? "#fff" : c.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 180ms ease",
                        boxShadow: active ? `0 8px 20px -6px ${c.color}80` : "none",
                      }}
                    >
                      <Icon path={Icons[c.icon]} size={20} />
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: active ? theme.text : theme.textDim,
                        fontWeight: active ? 600 : 500,
                        textAlign: "center",
                        lineHeight: 1.2,
                        height: 24,
                      }}
                    >
                      {c.label}
                    </div>
                  </div>
                </Tap>
              );
            })}
          </div>

          {isEdit && onDelete && (
            <Tap onClick={handleDelete} style={{ display: "block", marginBottom: 12 }}>
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: 14,
                  background: "rgba(239,68,68,0.12)",
                  color: "#ef4444",
                  fontSize: 14,
                  fontWeight: 600,
                  textAlign: "center",
                  border: "1px solid rgba(239,68,68,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Icon path={Icons.trash} size={16} />
                Delete transaction
              </div>
            </Tap>
          )}
        </div>

        <div
          style={{
            padding: "4px 12px 24px",
            flexShrink: 0,
            borderTop: `1px solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 4,
              marginTop: 6,
            }}
          >
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"].map((k) => (
              <Tap key={k} onClick={() => handleKey(k)}>
                <div
                  style={{
                    height: 44,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    fontWeight: 500,
                    color: theme.text,
                  }}
                >
                  {k === "back" ? (
                    <Icon
                      path="M3 12l4-7h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7zM10 9l6 6M16 9l-6 6"
                      size={22}
                    />
                  ) : (
                    k
                  )}
                </div>
              </Tap>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
