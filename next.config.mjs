/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        unoptimized: true,
        remotePatterns: [
            {
                protocol: 'http',
                hostname: '**',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: '**',
                pathname: '/**',
            }
        ],
    }
};

export default nextConfig;
