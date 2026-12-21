import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Button, Modal as TuiModal, ModalHeader } from "@tantuui/react";
import type { Product } from "../../types";
import { Icon } from "../common/Icon";
import { ProductArt } from "./ProductArt";

/** Four framings of the same photo: three crops plus the whole picture. */
const VIEWS = [
  { label: "Front", fit: "cover", pos: "center" },
  { label: "Left side", fit: "cover", pos: "left" },
  { label: "Right side", fit: "cover", pos: "right" },
  { label: "Full photo", fit: "contain", pos: "center" },
] as const;

const ZOOM_LEVELS = [1, 2, 3] as const;

export function ProductGallery({ product }: { product: Product }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const [zoom, setZoom] = useState<(typeof ZOOM_LEVELS)[number]>(1);
  const frame = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const view = VIEWS[i];
  const hasPhoto = !!product.image && !broken;

  // Keep the photo centered in the lightbox when the zoom level or view changes.
  useEffect(() => {
    const el = viewport.current;
    if (!open || !el) return;
    const id = window.requestAnimationFrame(() => {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    });
    return () => window.cancelAnimationFrame(id);
  }, [open, zoom, i]);

  // Move the zoom origin with the pointer. Set as CSS variables so the styles stay in SCSS.
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = frame.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="gallery">
      <div className="gallery__thumbs" role="tablist" aria-label="Product views" aria-orientation="vertical">
        {VIEWS.map((v, n) => (
          <button key={v.label} type="button" role="tab" aria-selected={i === n} aria-label={`${v.label} view`} className={`gallery__thumb${i === n ? " is-active" : ""}`} onClick={() => setI(n)}>
            <ProductArt emoji={product.emoji} tone={product.tone} src={product.image} size="sm" fit={v.fit} pos={v.pos} />
          </button>
        ))}
      </div>

      <div className="gallery__main">
        {hasPhoto ? (
          <div
            ref={frame}
            className={`zoomable${hover ? " is-zooming" : ""}`}
            data-tone={product.tone}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            onMouseMove={onMove}
          >
            <button type="button" className="zoomable__open" aria-label={`Enlarge ${product.name} photo`} onClick={() => { setZoom(1); setOpen(true); }}>
              <img className="zoomable__img" src={product.imageLarge} alt={`${product.name}, ${view.label}`} data-fit={view.fit} data-pos={view.pos} onError={(e) => { if (e.currentTarget.src !== product.image) e.currentTarget.src = product.image; else setBroken(true); }} />
            </button>
            <span className="zoomable__hint"><Icon name="search" size={14} /> Hover to zoom · Click to enlarge</span>
          </div>
        ) : (
          <ProductArt emoji={product.emoji} tone={product.tone} src={product.image} size="lg" label={product.name} />
        )}
      </div>

      <TuiModal
        isOpen={open}
        onClose={() => setOpen(false)}
        placement="fullscreen"
        header={<ModalHeader title={product.name} subtitle={`${view.label} · ${zoom}x`} showCloseIcon onClose={() => setOpen(false)} />}
      >
        <div className="lightbox">
          <div className="lightbox__bar" role="toolbar" aria-label="Zoom controls">
            <Button size="sm" variant="outline" iconOnly aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom((z) => (Math.max(1, z - 1) as typeof zoom))} leadingIcon={<Icon name="minus" size={16} />} />
            <span className="lightbox__level" aria-live="polite">{zoom}x</span>
            <Button size="sm" variant="outline" iconOnly aria-label="Zoom in" disabled={zoom === 3} onClick={() => setZoom((z) => (Math.min(3, z + 1) as typeof zoom))} leadingIcon={<Icon name="plus" size={16} />} />
            <Button size="sm" variant="plain" onClick={() => setZoom(1)}>Reset</Button>
            <span className="lightbox__sep" />
            <Button size="sm" variant="outline" iconOnly aria-label="Previous view" onClick={() => setI((i + VIEWS.length - 1) % VIEWS.length)} leadingIcon={<Icon name="chevronLeft" size={16} />} />
            <Button size="sm" variant="outline" iconOnly aria-label="Next view" onClick={() => setI((i + 1) % VIEWS.length)} leadingIcon={<Icon name="chevronRight" size={16} />} />
          </div>
          <div ref={viewport} className="lightbox__view" data-tone={product.tone} tabIndex={0} aria-label="Zoomed photo, scroll to pan">
            <img className={`lightbox__img zoom-${zoom}`} src={product.imageLarge} alt={`${product.name}, ${view.label}`} onClick={() => setZoom((z) => (z === 3 ? 1 : ((z + 1) as typeof zoom)))} />
          </div>
        </div>
      </TuiModal>
    </div>
  );
}
