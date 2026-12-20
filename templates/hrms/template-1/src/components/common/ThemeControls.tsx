import { useRef, useState } from "react";
import { Popover, Text } from "@tantuui/react";
import { Icon } from "./Icon";
import { Dialog } from "./Overlays";
import { useMediaQuery } from "../../lib/hooks";
import { THEMES } from "../../app/themes";
import { useTheme, type ThemeMode } from "../../app/providers/Theme";
import type { IconName } from "../../types";

const MODES: { value: ThemeMode; label: string; icon: IconName }[] = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
  { value: "system", label: "System", icon: "monitor" },
];

/** Mode selector (light / dark / system). Reused by the header menu and Settings. */
export function ModePicker() {
  const { mode, setMode } = useTheme();
  return (
    <div className="seg" role="radiogroup" aria-label="Theme">
      {MODES.map((m) => (
        <button key={m.value} type="button" role="radio" aria-checked={mode === m.value} className={`seg__btn ${mode === m.value ? "seg__btn--active" : ""}`} onClick={() => setMode(m.value)}>
          <Icon name={m.icon} size={14} /> {m.label}
        </button>
      ))}
    </div>
  );
}

/** Colour-theme selector. Each option previews its four TantuUI scales (primary, secondary, tertiary, accent). */
export function PalettePicker() {
  const { palette, setPalette } = useTheme();
  return (
    <div className="palettes" role="radiogroup" aria-label="Colour theme">
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          role="radio"
          aria-checked={palette === t.id}
          className={`palette ${palette === t.id ? "palette--active" : ""}`}
          onClick={() => setPalette(t.id)}
        >
          <span className="palette__dots" aria-hidden="true">
            {(["c1", "c2", "c3", "c4"] as const).map((r) => (
              <span key={r} className="palette__dot" style={{ background: `var(--atlas-swatch-${t.id}-${r})` }} />
            ))}
          </span>
          <span className="palette__label">{t.label}</span>
          {palette === t.id && <Icon name="check" size={14} />}
        </button>
      ))}
    </div>
  );
}

/** Appearance picker: a popover on desktop, a bottom sheet on mobile (a popover would be cramped and can run off-screen). */
export function ThemeMenu() {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const { resolved } = useTheme();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const body = (
    <>
      <div className="menu-panel__section">
        <Text as="p" size="xs" color="secondary" weight="medium">Theme</Text>
        <ModePicker />
      </div>
      <div className="menu-panel__section">
        <Text as="p" size="xs" color="secondary" weight="medium">Colour theme</Text>
        <PalettePicker />
      </div>
    </>
  );
  return (
    <>
      <button ref={ref} type="button" className="icon-btn" aria-label="Appearance" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={resolved === "dark" ? "moon" : "sun"} />
      </button>
      {isMobile ? (
        <Dialog isOpen={open} onClose={() => setOpen(false)} title="Appearance" size="sm">
          <div className="appearance-sheet">{body}</div>
        </Dialog>
      ) : (
        <Popover triggerRef={ref} isOpen={open} onClose={() => setOpen(false)} placement="bottom-end">
          <div className="menu-panel menu-panel--wide">{body}</div>
        </Popover>
      )}
    </>
  );
}
