/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Externalize Apollo Server dependencies to avoid bundling issues
      const originalExternals = config.externals || []
      config.externals = [
        ...(Array.isArray(originalExternals) ? originalExternals : [originalExternals]),
        // Add function to handle external dependencies
        ({ request }, callback) => {
          // Externalize Apollo Server and related packages
          if (
            request.startsWith('@apollo/') ||
            request.startsWith('@as-integrations/') ||
            request.startsWith('@yaacovcr/')
          ) {
            return callback(null, `commonjs ${request}`)
          }
          callback()
        },
      ]
    }
    return config
  },
}

export default nextConfig
