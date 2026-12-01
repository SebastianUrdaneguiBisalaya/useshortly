import type { MetadataRoute } from 'next';
import { SITE } from '~/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
	return [{ changeFrequency: 'weekly', lastModified: new Date(), priority: 1, url: SITE.url }];
}
