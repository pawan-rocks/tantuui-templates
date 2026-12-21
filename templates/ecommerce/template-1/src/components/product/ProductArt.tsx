import { useState } from "react";
import type { Tone } from "../../types";

interface Props {
  emoji: string;
  tone: Tone;
  /** Photo URL. When missing or broken, the emoji tile is shown instead. */
  src?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
  fit?: "cover" | "contain";
  pos?: "left" | "center" | "right";
}

/** Product visual: the photo on a tone tinted surface, with an emoji fallback. */
export function ProductArt({ emoji, tone, src, size = "md", label, fit = "cover", pos = "center" }: Props) {
  const [broken, setBroken] = useState(false);
  const showImg = !!src && !broken;
  return (
    <div className={`product-art product-art--${size}`} data-tone={tone} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {showImg ? (
        <img className="product-art__img" src={src} alt="" loading="lazy" decoding="async" data-fit={fit} data-pos={pos} onError={() => setBroken(true)} />
      ) : (
        <span className="product-art__glyph">{emoji}</span>
      )}
    </div>
  );
}
