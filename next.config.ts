import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    dangerouslyAllowSVG: true,
  },
  turbopack: {
    rules: {
      "*yaml": {
        loaders: [
          {
            loader: "yaml-loader",
            options: {},
          },
        ],
      },
    },
  },
};

export default nextConfig;
