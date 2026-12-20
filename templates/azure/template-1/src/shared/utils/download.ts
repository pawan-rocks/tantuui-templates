import { download } from "./csv";

/**
 * Download a file: the real bytes when we have an object URL (uploaded this session),
 * otherwise a small text placeholder so mock data still demonstrates the action.
 */
export function downloadFile(name: string, url?: string) {
  if (url) {
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    return;
  }
  download(`${name}.txt`, `${name}\n\nSample file from the demo workspace. Upload a real file to download its contents.\n`, "text/plain");
}
