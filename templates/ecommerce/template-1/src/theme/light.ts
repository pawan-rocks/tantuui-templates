import type { ThemeTokens } from "./tokens";

/** Light theme. Brand, success and danger come from TantuUI scales; neutrals are the design spec values. */
export const light: ThemeTokens = {
  primary: "var(--tui-color-brand-primary-700)", // #6D28D9
  primaryHover: "var(--tui-color-brand-primary-800)",
  primarySoft: "var(--tui-color-brand-primary-50)",
  onPrimary: "var(--tui-color-white)",
  background: "#FFFFFF",
  surface: "#F8F7FC",
  surfaceAlt: "var(--tui-color-brand-primary-100)",
  text: "#18181B",
  textMuted: "#52525B",
  border: "#E4E4E7",
  success: "var(--tui-color-success-600)", // #16A34A
  successSoft: "var(--tui-color-success-50)",
  danger: "var(--tui-color-danger-600)", // #DC2626
  dangerSoft: "var(--tui-color-danger-50)",
  warning: "var(--tui-color-warning-600)",
  warningSoft: "var(--tui-color-warning-50)",
  secondary: "var(--ts-c2-600)",
  secondarySoft: "var(--ts-c2-50)",
  tertiary: "var(--ts-c3-600)",
  tertiarySoft: "var(--ts-c3-50)",
  accent: "var(--ts-c4-600)",
  accentSoft: "var(--ts-c4-50)",
  overlay: "rgb(24 24 27 / 0.5)",
  heroFrom: "var(--tui-color-brand-primary-100)",
  heroTo: "var(--ts-c2-100)",
};
