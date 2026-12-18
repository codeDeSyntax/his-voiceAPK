export interface AppThemeColors {
  primary: string;
  background: string;
  secondary: string;
  text: string;
  tint?: string;
  hlight: string;
  blueText: string;

  // Semantic theme tokens
  surface: string;
  surfaceStrong: string;
  surfaceElevated: string;
  ink: string;
  textMuted: string;
  textFaint: string;
  accent: string;
  onAccent: string;
  border: string;
  divider: string;
  ripple: string;
  shadow: string;
  backdrop: string;
  error: string;
  highlightBg: string;
  highlightFg: string;
}

export interface AppTheme {
  dark: boolean;
  colors: AppThemeColors;
}

export interface ThemeProps {
  theme: AppTheme;
}
