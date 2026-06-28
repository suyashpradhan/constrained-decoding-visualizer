/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static, client-side export — deploys to Vercel (or any static host) with zero config.
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
