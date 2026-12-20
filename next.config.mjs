/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep images unoptimized so local uploads and SVG illustrations work without extra setup.
  images: {
    unoptimized: true,
  },
  // Prevent Next.js from trying to bundle Prisma's native engine or bcryptjs into edge bundles.
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
