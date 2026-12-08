import type { NextConfig } from "next";

/**
 * Static export: `npm run build` writes a plain HTML/JS/CSS site to ./out,
 * which can be hosted anywhere (GitHub Pages, Netlify, S3, any web server).
 * The builder runs fully in the browser, so no Node server is needed.
 *
 * If you later host with `next start` instead and want to limit who may embed
 * /embed in an <iframe>, remove `output: "export"` and add a `headers()` function
 * that sets `Content-Security-Policy: frame-ancestors https://your-site.com`.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
