import { color } from "@tantuui/tokens";

export type Tone = keyof typeof color.primitive;

/** Highcharts draws SVG, so it needs resolved values rather than var(--tui-*). */
export const tone = (key: Tone): string => color.primitive[key];
