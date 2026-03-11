import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/student', '/teacher', '/parent']
    },
    sitemap: 'https://www.fourierschool.com/sitemap.xml'
  };
}
