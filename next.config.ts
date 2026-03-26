import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [390, 768, 1200, 1920],
    imageSizes: [200, 400],
    minimumCacheTTL: 31536000,
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
}

export default nextConfig
