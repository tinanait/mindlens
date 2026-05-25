/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@teen-content-guardian/shared'],
  experimental: {
    serverComponentsExternalPackages: [],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
    ],
  },
};

export default nextConfig;
