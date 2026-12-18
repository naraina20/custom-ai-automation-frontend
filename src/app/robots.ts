import type { MetadataRoute } from 'next';

const SITE_URL = 'https://customaitools.bodhixtech.in';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/tools', '/tools/', '/chat', '/gst-tax-chat', '/privacy-policy', '/terms-and-conditions'],
        disallow: ['/api/', '/sign-in/', '/sign-up/', '/tools/hitl-review', '/tools/oauth-reauth'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
