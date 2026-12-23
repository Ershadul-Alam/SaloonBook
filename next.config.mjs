/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  env: {
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  },
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
