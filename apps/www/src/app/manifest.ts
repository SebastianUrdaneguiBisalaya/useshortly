import type { MetadataRoute } from 'next';
import { SITE } from '~/lib/site';

export default function manifest(): MetadataRoute.Manifest {
	return {
		background_color: '#000000',
		categories: ['productivity', 'developer', 'utilities'],
		description: SITE.description,
		display: 'standalone',
		icons: [
			{ purpose: 'any', sizes: '192x192', src: '/icon-192.png', type: 'image/png' },
			{ purpose: 'any', sizes: '512x512', src: '/icon-512.png', type: 'image/png' },
		],
		name: SITE.title,
		short_name: SITE.name,
		start_url: '/',
		theme_color: '#000000',
	};
}
