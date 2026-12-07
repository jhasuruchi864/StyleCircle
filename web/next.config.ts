import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@stylecircle/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
