import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    sitemap: 'https://veto.neubofy.in/sitemap.xml',
    host: 'https://veto.neubofy.in',
  };
}
