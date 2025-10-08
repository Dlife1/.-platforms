/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'avatar.vercel.sh',
      }
    ],
  },
  // Note: `env` is not needed here.
  // Next.js automatically handles variables prefixed with NEXT_PUBLIC_ from .env.local
};

export default nextConfig;
