import { Icon } from "./Icon";
import { fileKind, fileStyle, type FileKind } from "@/shared/utils/files";

type Size = "sm" | "md" | "lg" | "xl";
const box: Record<Size, string> = { sm: "tui-w-7 tui-h-7", md: "tui-w-9 tui-h-9", lg: "tui-w-12 tui-h-12", xl: "tui-w-20 tui-h-20" };
const glyph: Record<Size, "md" | "lg" | "xl" | "2xl"> = { sm: "md", md: "lg", lg: "xl", xl: "2xl" };

/** Colored file-type icon on a soft tile. Pass a file name or an explicit kind. */
export function FileIcon({ name, kind, size = "md" }: { name?: string; kind?: FileKind; size?: Size }) {
  const s = fileStyle[kind ?? fileKind(name ?? "")];
  return (
    <span className={`tui-inline-flex tui-items-center tui-justify-center tui-shrink-0 tui-rounded-lg ${box[size]} ${s.tile} ${s.color}`} aria-hidden="true">
      <Icon name={s.icon} size={glyph[size]} />
    </span>
  );
}
