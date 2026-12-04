/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
    outputFileTracingIncludes: { "/api/proposal/pdf": ["./public/fonts/**", "./public/brand/**"] },
  },
};

export default nextConfig;
