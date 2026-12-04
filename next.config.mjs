/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ["mongodb", "bcryptjs", "pdf-lib", "@pdf-lib/fontkit", "sanitize-html"],
  },
};

export default nextConfig;
