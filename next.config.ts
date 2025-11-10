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
  experimental: {
    // Exclude the .genkit directory from Next.js's file watcher to prevent
    // a restart loop when running the genkit watcher.
    watcherExclusions: ['**/.genkit/**'],
  },
  // Note: `env` is not needed here.
  // Next.js automatically handles variables prefixed with NEXT_PUBLIC_ from .env.local
};

export default nextConfig;
