import type { NextConfig } from 'next';
import { SITE_URL } from './src/lib/site-url';

const nextConfig: NextConfig = {
  experimental: { inlineCss: true },
  /** Vercel also serves production at its own addresses. One site, one address: they all lead to the real one. */
  async redirects() {
    if (process.env.VERCEL_ENV !== 'production') return [];
    return [{ source: '/:path*', has: [{ type: 'host', value: '.+\\.vercel\\.app' }], destination: `${SITE_URL}/:path*`, permanent: true }];
  },
};

export default nextConfig;
