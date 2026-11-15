import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://carnet-immo.fr',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.endsWith('/privacy-policy/') &&
        !page.endsWith('/terms/') &&
        !page.endsWith('/delete-data/'),
    }),
  ],
});
