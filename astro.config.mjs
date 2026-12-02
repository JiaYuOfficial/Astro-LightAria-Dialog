import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // 部署后替换为你的正式域名（用于 canonical / OG / sitemap）
  site: 'https://example.com',
  integrations: [sitemap()],
  build: {
    // 让浏览器在跨页浏览时复用带内容哈希的样式。
    inlineStylesheets: 'never',
  },
});
