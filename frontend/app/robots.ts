import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/opportunities', '/companies', '/readiness', '/roadmaps'],
        disallow: ['/api/', '/settings', '/resumes/', '/print/'],
      },
    ],
  };
}
