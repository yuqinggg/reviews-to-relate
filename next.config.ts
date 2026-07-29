import type { NextConfig } from "next";

// GitHub Pages serves this repo at /reviews-to-relate/, not the domain root, and only serves
// static files — so the production build (triggered by the deploy workflow with
// GITHUB_PAGES=true) is a static export with the repo name as its base path. Local dev and
// `npm run build` without that env var are unaffected.
const isGithubPagesBuild = process.env.GITHUB_PAGES === "true";
const repoName = "reviews-to-relate";

const nextConfig: NextConfig = {
  output: "export",
  ...(isGithubPagesBuild && {
    basePath: `/${repoName}`,
    assetPrefix: `/${repoName}/`,
  }),
};

export default nextConfig;
