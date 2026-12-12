/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    agentUpgrade: false,
    agentRules: false
  },
  allowedDevOrigins: ['192.168.1.184'],
};

export default nextConfig;
