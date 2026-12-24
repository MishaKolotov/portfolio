import type { MetadataRoute } from 'next';
import { site, UPDATED } from '../content';
import { SITE_URL } from '../lib/site-url';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: UPDATED, images: [`${SITE_URL}${site.photo}`] }];
}
