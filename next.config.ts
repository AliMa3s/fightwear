import type { NextConfig } from 'next';

/**
 * GitHub Pages serves the site from https://<user>.github.io/<repo>/,
 * so the build needs a base path. The deploy workflow sets
 * NEXT_PUBLIC_BASE_PATH (e.g. "/fight-gear"); locally it is empty.
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  // Pin the workspace root (ignore stray lockfiles in parent folders).
  turbopack: { root: process.cwd() },
};

export default nextConfig;
