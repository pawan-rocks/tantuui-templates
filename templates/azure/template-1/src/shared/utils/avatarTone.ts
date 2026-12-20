/** Background + text token pairs for avatars. */
const tones = [
  "tui-bg-indigo-100 tui-text-indigo-700",
  "tui-bg-info-100 tui-text-info-700",
  "tui-bg-warning-100 tui-text-warning-700",
  "tui-bg-rose-100 tui-text-rose-700",
  "tui-bg-success-100 tui-text-success-700",
  "tui-bg-teal-100 tui-text-teal-700",
  "tui-bg-orange-100 tui-text-orange-700",
  "tui-bg-mint-100 tui-text-mint-700",
  "tui-bg-brand-pink-100 tui-text-brand-pink-700",
  "tui-bg-brand-blue-100 tui-text-brand-blue-700",
];

/**
 * Color for a person, keyed on their initials. It is a pure function of the initials,
 * so the server and the browser always pick the same color (a first-seen counter would
 * depend on render order and cause hydration mismatches). Different initials can share
 * a tone, since there are only a few tones.
 */
export function avatarTone(initials: string): string {
  const key = initials.toUpperCase();
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return tones[hash % tones.length];
}
