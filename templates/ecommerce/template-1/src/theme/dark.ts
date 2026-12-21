import type { ThemeTokens } from "./tokens";

/** Dark theme. Same token names as light, different values. */
export const dark: ThemeTokens = {
  primary: "var(--tui-color-brand-primary-400)", // #A78BFA
  primaryHover: "var(--tui-color-brand-primary-300)",
  primarySoft: "color-mix(in srgb, var(--tui-color-brand-primary-400) 16%, transparent)",
  onPrimary: "var(--tui-color-brand-primary-950)",
  background: "#151521",
  surface: "#242432",
  surfaceAlt: "#2F2F42",
  text: "#F4F4F5",
  textMuted: "#A1A1AA",
  border: "#393947",
  success: "var(--tui-color-success-400)", // #4ADE80
  successSoft: "rgb(74 222 128 / 0.14)",
  danger: "var(--tui-color-danger-400)", // #F87171
  dangerSoft: "rgb(248 113 113 / 0.14)",
  warning: "var(--tui-color-warning-400)",
  warningSoft: "rgb(251 191 36 / 0.14)",
  secondary: "var(--ts-c2-400)",
  secondarySoft: "color-mix(in srgb, var(--ts-c2-400) 16%, transparent)",
  tertiary: "var(--ts-c3-400)",
  tertiarySoft: "color-mix(in srgb, var(--ts-c3-400) 16%, transparent)",
  accent: "var(--ts-c4-400)",
  accentSoft: "color-mix(in srgb, var(--ts-c4-400) 16%, transparent)",
  overlay: "rgb(0 0 0 / 0.65)",
  heroFrom: "var(--tui-color-brand-primary-950)",
  heroTo: "var(--ts-c2-900)",
};
