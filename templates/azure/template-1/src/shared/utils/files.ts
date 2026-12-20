export type FileKind = "folder" | "pdf" | "doc" | "sheet" | "slides" | "image" | "design" | "archive" | "video" | "text" | "other";

const byExt: Record<string, FileKind> = {
  pdf: "pdf",
  doc: "doc", docx: "doc", rtf: "doc", odt: "doc",
  xls: "sheet", xlsx: "sheet", csv: "sheet", ods: "sheet",
  ppt: "slides", pptx: "slides", key: "slides", odp: "slides",
  png: "image", jpg: "image", jpeg: "image", gif: "image", webp: "image", svg: "image",
  fig: "design", sketch: "design", xd: "design", psd: "design",
  zip: "archive", rar: "archive", "7z": "archive", gz: "archive",
  mp4: "video", mov: "video", webm: "video",
  txt: "text", md: "text", json: "text",
};

export function fileKind(name: string): FileKind {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return byExt[ext] ?? "other";
}

/** Material Symbols icon, token text color, tile background and a readable type name. */
export const fileStyle: Record<FileKind, { icon: string; color: string; tile: string; label: string }> = {
  folder: { icon: "folder", color: "tui-text-warning-500", tile: "tui-bg-warning-50", label: "Folder" },
  pdf: { icon: "picture_as_pdf", color: "tui-text-danger-600", tile: "tui-bg-danger-50", label: "PDF document" },
  doc: { icon: "description", color: "tui-text-info-600", tile: "tui-bg-info-50", label: "Word document" },
  sheet: { icon: "table_chart", color: "tui-text-success-600", tile: "tui-bg-success-50", label: "Spreadsheet" },
  slides: { icon: "slideshow", color: "tui-text-orange-600", tile: "tui-bg-orange-50", label: "Presentation" },
  image: { icon: "image", color: "tui-text-rose-600", tile: "tui-bg-rose-50", label: "Image" },
  design: { icon: "design_services", color: "tui-text-indigo-600", tile: "tui-bg-indigo-50", label: "Design file" },
  archive: { icon: "folder_zip", color: "tui-text-coal-600", tile: "tui-bg-coal-100", label: "Archive" },
  video: { icon: "movie", color: "tui-text-teal-600", tile: "tui-bg-teal-50", label: "Video" },
  text: { icon: "article", color: "tui-text-coal-600", tile: "tui-bg-coal-100", label: "Text file" },
  other: { icon: "draft", color: "tui-text-coal-500", tile: "tui-bg-coal-100", label: "File" },
};

/** 4.2 MB, 956 KB */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
}
