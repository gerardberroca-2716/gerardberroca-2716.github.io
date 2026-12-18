import type { NextConfig } from "next";

// Export estático → sirve para webapp/PWA en hosting estático y para Capacitor (Android/iOS).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
