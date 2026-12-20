import type { NextConfig } from "next";

// Local "yyyy-mm-dd" of the build. Mock data is dated relative to today; the static HTML
// is rendered with this day and the browser switches to the real date after hydration.
const now = new Date();
const BUILD_DAY = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
// The master app serves this template under a sub-path (e.g. /azure/template-1) and passes it as
// NEXT_BASE_PATH. Standalone (after download) it is empty and the app runs at the site root.
const BASE_PATH = (process.env.NEXT_BASE_PATH ?? "").replace(/\/$/, "");
const nextConfig: NextConfig = {
  basePath: BASE_PATH,
  env: { NEXT_PUBLIC_BUILD_DAY: BUILD_DAY, NEXT_PUBLIC_BASE_PATH: BASE_PATH },
  /* config options here */
  output: "export", // static HTML in ./out for S3
  images: { unoptimized: true }, // no image server on S3
  trailingSlash: true, // /tasks -> tasks/index.html, works on plain S3 hosting
};

export default nextConfig;
