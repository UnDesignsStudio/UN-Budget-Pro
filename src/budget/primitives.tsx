import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Icon, Icons } from "./Icons";
import type { Theme } from "./theme";
import type { Category } from "./data";

export function Card({
  children,
  theme,
  style,
  onClick,
  pad = 16,
  radius = 20,
}: {
  children: ReactNode;
  theme: Theme;
  style?: CSSProperties;
  onClick?: () => void;
  pad?: number;
  radius?: number;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        borderRadius: radius,
        padding: pad,
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function AnimatedNumber({
  value,
  duration = 700,
  format = (v: number) => String(v),
}: {
  value: number;
  duration?: number;
  format?: (v: number) => ReactNode;
}) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const startRef = useRef(0);
  const rafRef = useRef(0);
  const displayRef = useRef(value);
  displayRef.current = display;

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    fromRef.current = displayRef.current;
    startRef.current = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - startRef.current) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(fromRef.current + (value - fromRef.current) * eased);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);

  return <>{format(display)}</>;
}

export function CatIcon({ cat, size = 40, radius = 12 }: { cat?: Category; size?: number; radius?: number }) {
  if (!cat) return null;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        flexShrink: 0,
        background: `${cat.color}20`,
        color: cat.color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon path={Icons[cat.icon]} size={size * 0.5} />
    </div>
  );
}

export function Tap({
  children,
  onClick,
  style,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  style?: CSSProperties;
  disabled?: boolean;
}) {
  const [down, setDown] = useState(false);
  return (
    <div
      onPointerDown={() => !disabled && setDown(true)}
      onPointerUp={() => setDown(false)}
      onPointerLeave={() => setDown(false)}
      onClick={() => !disabled && onClick?.()}
      style={{
        cursor: disabled ? "default" : "pointer",
        transform: down ? "scale(0.97)" : "scale(1)",
        transition: "transform 120ms ease",
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
