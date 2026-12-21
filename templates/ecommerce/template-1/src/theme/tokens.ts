/** One token system for both themes. Components read `var(--ts-*)` only and never hold colors. */
export const TOKEN_NAMES = [
  "primary", "primaryHover", "primarySoft", "onPrimary",
  "background", "surface", "surfaceAlt", "text", "textMuted", "border",
  "success", "successSoft", "danger", "dangerSoft", "warning", "warningSoft",
  "secondary", "secondarySoft", "tertiary", "tertiarySoft", "accent", "accentSoft",
  "overlay", "heroFrom", "heroTo",
] as const;

export type TokenName = (typeof TOKEN_NAMES)[number];
export type ThemeTokens = Record<TokenName, string>;
export type ThemeMode = "light" | "dark";

/** primaryHover -> --ts-primary-hover */
export const cssVar = (name: TokenName) => `--ts-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

export function applyTokens(tokens: ThemeTokens, el: HTMLElement = document.body) {
  for (const name of TOKEN_NAMES) el.style.setProperty(cssVar(name), tokens[name]);
}
