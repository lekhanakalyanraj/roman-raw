/** The site is plain files after building (`out/`): no server, so nothing to pay for or attack. */
const nextConfig = {
  output: 'export',
  agentRules: false, // these two stop Next.js writing an AGENTS.md into the project
  experimental: { agentUpgrade: false },
};

export default nextConfig;
