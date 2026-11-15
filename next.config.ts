import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The desktop preview reaches this Windows dev server over the local network.
  // Keep this limited to the current private development host.
  allowedDevOrigins: ["192.168.1.4"],
};

export default nextConfig;
