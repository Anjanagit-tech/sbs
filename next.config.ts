import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  trailingSlash: false,

  async rewrites() {
    if (process.env.NODE_ENV !== 'development') {
      return []
    }

    return [
      {
        source: '/api/:path*',
        destination: 'https://sbsdev-api.tricta.com/api/:path*',
      },
    ]
  },
}

export default nextConfig
