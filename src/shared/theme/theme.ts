import type { AppTheme, AppThemeColors } from "./types";

export const LIGHT_COLORS: AppThemeColors = {
  primary: "#F5F5F7",
  background: "#FFFFFF",
  secondary: "#ECECEF",
  text: "#111111",
  tint: "#111111",
  hlight: "#111111",
  blueText: "",

  surface: "rgba(17, 17, 17, 0.05)",
  surfaceStrong: "rgba(17, 17, 17, 0.09)",
  surfaceElevated: "#FAFAFB",
  ink: "#111111",
  textMuted: "rgba(17, 17, 17, 0.64)",
  textFaint: "rgba(17, 17, 17, 0.42)",
  accent: "#111111",
  onAccent: "#FFFFFF",
  border: "rgba(17, 17, 17, 0.12)",
  divider: "rgba(17, 17, 17, 0.08)",
  ripple: "rgba(17, 17, 17, 0.08)",
  shadow: "#000000",
  backdrop: "rgba(0, 0, 0, 0.35)",
  error: "#C62828",
  highlightBg: "rgba(17, 17, 17, 0.10)",
  highlightFg: "#111111",
};

export const DARK_COLORS: AppThemeColors = {
  primary: "#141417",
  background: "#0B0B0D",
  secondary: "#1C1C20",
  text: "#F5F5F7",
  tint: "#F5F5F7",
  hlight: "#E4E4E7",
  blueText: "",

  surface: "rgba(255, 255, 255, 0.065)",
  surfaceStrong: "rgba(255, 255, 255, 0.12)",
  surfaceElevated: "#161619",
  ink: "#FFFFFF",
  textMuted: "rgba(245, 245, 247, 0.68)",
  textFaint: "rgba(245, 245, 247, 0.44)",
  accent: "#F5F5F7",
  onAccent: "#0B0B0D",
  border: "rgba(255, 255, 255, 0.14)",
  divider: "rgba(255, 255, 255, 0.09)",
  ripple: "rgba(255, 255, 255, 0.10)",
  shadow: "#000000",
  backdrop: "rgba(0, 0, 0, 0.65)",
  error: "#F28B82",
  highlightBg: "rgba(255, 255, 255, 0.16)",
  highlightFg: "#FFFFFF",
};

export const LIGHT_THEME: AppTheme = {
  dark: false,
  colors: LIGHT_COLORS,
};

export const DARK_THEME: AppTheme = {
  dark: true,
  colors: DARK_COLORS,
};

export const getAppTheme = (dark: boolean): AppTheme =>
  dark ? DARK_THEME : LIGHT_THEME;
