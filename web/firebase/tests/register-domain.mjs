import { register } from 'node:module';
// Optional read-only bridge while Agent 1 lives in a separate worktree.
if (process.env.LIFEQUEST_DOMAIN_ROOT) register('./domain-loader.mjs', import.meta.url);
