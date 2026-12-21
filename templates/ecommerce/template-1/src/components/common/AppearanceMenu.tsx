import { useEffect, useRef, useState } from "react";
import { Button, Switch } from "@tantuui/react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useTheme } from "../../hooks/useTheme";
import { PALETTES } from "../../theme/palettes";
import { Icon } from "./Icon";
import { Modal } from "./Overlays";

/** Everything appearance related in one place: mode, color theme and layout. */
export function AppearancePanel({ showLayout = true }: { showLayout?: boolean }) {
  const { mode, setMode, palette, setPalette, sideNav, setSideNav } = useTheme();
  return (
    <div className="appearance">
      <section aria-labelledby="ap-mode">
        <h3 id="ap-mode" className="appearance__title">Mode</h3>
        <div className="segmented" role="radiogroup" aria-label="Light or dark mode">
          <button type="button" role="radio" aria-checked={mode === "light"} className={mode === "light" ? "is-active" : undefined} onClick={() => setMode("light")}><Icon name="sun" size={16} /> Light</button>
          <button type="button" role="radio" aria-checked={mode === "dark"} className={mode === "dark" ? "is-active" : undefined} onClick={() => setMode("dark")}><Icon name="moon" size={16} /> Dark</button>
        </div>
      </section>
      <section aria-labelledby="ap-color">
        <h3 id="ap-color" className="appearance__title">Color theme</h3>
        <div className="swatches" role="radiogroup" aria-label="Color theme">
          {PALETTES.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={palette === p.id} className={`swatch${palette === p.id ? " is-active" : ""}`} onClick={() => setPalette(p.id)}>
              <span className="swatch__dots" aria-hidden="true">
                {p.scales.map((sc) => <i key={sc} className="swatch__dot" data-scale={sc} />)}
              </span>
              <span>{p.label}</span>
              {palette === p.id && <Icon name="check" size={14} />}
            </button>
          ))}
        </div>
      </section>
      {showLayout && (
        <section aria-labelledby="ap-layout">
          <h3 id="ap-layout" className="appearance__title">Layout</h3>
          <Switch size="sm" label="Side navigation (large screens)" checked={sideNav} onChange={setSideNav} />
        </section>
      )}
    </div>
  );
}

/** Bottom sheet on phones, centered dialog on tablets (the Modal switches placement itself). */
export function AppearanceModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Appearance & layout" subtitle="Mode, color theme and navigation">
      <AppearancePanel />
    </Modal>
  );
}

/** Single header button: popover on desktop, bottom sheet on phones. */
export function AppearanceMenu({ showLayout = true }: { showLayout?: boolean }) {
  const [open, setOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || isMobile) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open, isMobile]);

  return (
    <div className="palette" ref={ref}>
      <Button variant="plain" size="sm" iconOnly aria-label="Appearance and layout" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)} leadingIcon={<Icon name="palette" size={20} />} />
      {open && isMobile && <AppearanceModal isOpen onClose={() => setOpen(false)} />}
      {open && !isMobile && (
        <div className="palette__panel" role="dialog" aria-label="Appearance and layout">
          <AppearancePanel showLayout={showLayout} />
        </div>
      )}
    </div>
  );
}
