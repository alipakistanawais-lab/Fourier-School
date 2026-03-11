import { MetadataRoute } from 'next';

const baseUrl = 'https://www.fourierschool.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const routes = [
    '/',
    '/overview',
    '/academic-programs',
    '/curriculum',
    '/mission-vision',
    '/facilities',
    '/faculty',
    '/student-life',
    '/fees',
    '/fees-structure',
    '/admissions',
    '/track-application',
    '/contact',
    '/privacy',
    '/terms',
    '/sitemap',
    '/accessibility'
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified
  }));
}
