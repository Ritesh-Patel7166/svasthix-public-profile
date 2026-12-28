import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/clinic/:slug",
        destination: "/healthcare/:slug",
        permanent: true,
      },
      {
        source: "/book/:slug",
        destination: "/care/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
