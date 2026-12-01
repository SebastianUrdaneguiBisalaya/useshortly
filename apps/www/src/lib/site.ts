/** Where every "Download" and "Star on GitHub" button points: people build shortly themselves from the repository. */
export const REPO_URL = 'https://github.com/SebastianUrdaneguiBisalaya/useshortly';

/**
 * The public origin of the landing, used to build absolute URLs for Open Graph images, the canonical link, the sitemap
 * and robots.txt (link previews on WhatsApp, LinkedIn or Facebook need absolute image URLs). Set `NEXT_PUBLIC_SITE_URL`
 * in production; on Vercel the production domain is used when it is missing.
 */
function resolveSiteUrl(): string {
	const explicit = process.env.NEXT_PUBLIC_SITE_URL;
	if (explicit) return explicit.replace(/\/+$/, '');
	const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
	if (vercel) return `https://${vercel}`;
	return 'http://localhost:3000';
}

export const SITE = {
	author: 'Sebastian Urdanegui Bisalaya',
	description: 'Open source, self-hosted URL shortener. Short links, QR codes, campaigns and click analytics on your own servers, in a SQLite file you own.',
	keywords: [
		'url shortener',
		'link shortener',
		'open source url shortener',
		'self-hosted url shortener',
		'bitly alternative',
		'open source bitly alternative',
		'short links',
		'custom short links',
		'custom domains',
		'branded links',
		'qr code generator',
		'link analytics',
		'click analytics',
		'utm builder',
		'campaign tracking',
		'password protected links',
		'link expiration',
		'link management',
		'url shortener api',
		'mcp server',
		'sqlite',
		'turso',
		'go',
		'self-hosted',
		'privacy',
	],
	locale: 'en_US',
	name: 'shortly',
	tagline: 'Short links you own. Every click, measured.',
	title: 'shortly · Open source, self-hosted URL shortener',
	url: resolveSiteUrl(),
} as const;
