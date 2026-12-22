import { serve } from 'bun';
import homepage from './index.html';

const server = serve({
  port: 3000,
  routes: {
    '/*': homepage,
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
