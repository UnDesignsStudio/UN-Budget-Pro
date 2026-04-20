import { useMemo } from "react";

export type Theme = {
  bg: string;
  bgGrad: string;
  surface: string;
  surfaceElev: string;
  surfaceHi: string;
  border: string;
  borderHi: string;
  text: string;
  textDim: string;
  textSub: string;
  primary: string;
  primaryBg: string;
  primaryGrad: string;
  primarySoft: string;
  success: string;
  successBg: string;
  danger: string;
  dangerBg: string;
};

export function useTheme(dark: boolean): Theme {
  return useMemo<Theme>(
    () =>
      dark
        ? {
            bg: "#0a0a0f",
            bgGrad: "radial-gradient(ellipse 120% 80% at 50% 0%, #1a0b2e 0%, #0a0a0f 60%)",
            surface: "#14121d",
            surfaceElev: "#1c1a28",
            surfaceHi: "#242234",
            border: "rgba(255,255,255,0.07)",
            borderHi: "rgba(255,255,255,0.12)",
            text: "#fafafa",
            textDim: "#a0a0b0",
            textSub: "#70707e",
            primary: "#a78bfa",
            primaryBg: "#8b5cf6",
            primaryGrad: "linear-gradient(135deg, #a78bfa 0%, #d946ef 100%)",
            primarySoft: "rgba(139, 92, 246, 0.15)",
            success: "#4ade80",
            successBg: "rgba(74, 222, 128, 0.15)",
            danger: "#fb7185",
            dangerBg: "rgba(251, 113, 133, 0.15)",
          }
        : {
            bg: "#f3f0fa",
            bgGrad: "radial-gradient(ellipse 120% 80% at 50% 0%, #ede6f9 0%, #f3f0fa 60%)",
            surface: "#ffffff",
            surfaceElev: "#ffffff",
            surfaceHi: "#f6f3fc",
            border: "rgba(20,18,29,0.06)",
            borderHi: "rgba(20,18,29,0.12)",
            text: "#14121d",
            textDim: "#5b5968",
            textSub: "#8b8998",
            primary: "#7c3aed",
            primaryBg: "#7c3aed",
            primaryGrad: "linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)",
            primarySoft: "rgba(124, 58, 237, 0.10)",
            success: "#16a34a",
            successBg: "rgba(22, 163, 74, 0.10)",
            danger: "#e11d48",
            dangerBg: "rgba(225, 29, 72, 0.10)",
          },
    [dark],
  );
}
