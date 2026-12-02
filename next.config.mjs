/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: '/buen-fin', destination: '/promos', permanent: false }];
  },
};

export default nextConfig;
