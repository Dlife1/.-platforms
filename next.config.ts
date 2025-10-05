import type {NextConfig} from 'next';
import {config} from 'dotenv';

config({path: '.env.local'});

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      }
    ],
  },
  webpack: (config) => {
    config.watchOptions.ignored = [
      ...config.watchOptions.ignored,
      '**/firebase.json',
      '**/firestore.rules',
      '**/storage.rules',
      '**/apphosting.yaml',
    ];
    return config;
  },
};

export default nextConfig;
