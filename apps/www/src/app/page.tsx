import { DesktopDock } from '~/features/landing/desktop/desktop-dock';
import { Developers } from '~/features/landing/developers';
import { Features } from '~/features/landing/features';
import { FinalCta } from '~/features/landing/final-cta';
import { Footer } from '~/features/landing/footer';
import { Hero } from '~/features/landing/hero';
import { Navbar } from '~/features/landing/navbar';
import { SelfHosted } from '~/features/landing/self-hosted';
import { REPO_URL, SITE } from '~/lib/site';

/** Structured data so search engines understand shortly is free, open source software (schema.org). */
const JSON_LD = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@id': `${SITE.url}/#website`,
			'@type': 'WebSite',
			description: SITE.description,
			inLanguage: 'en',
			name: SITE.name,
			url: SITE.url,
		},
		{
			'@id': `${SITE.url}/#software`,
			'@type': 'SoftwareApplication',
			applicationCategory: 'BusinessApplication',
			author: { '@type': 'Person', name: SITE.author, url: 'https://github.com/SebastianUrdaneguiBisalaya' },
			codeRepository: REPO_URL,
			description: SITE.description,
			featureList: ['Short links with custom aliases', 'QR codes', 'Click analytics', 'Campaigns and UTM tagging', 'Password-protected links', 'Link expiration', 'Custom domains', 'REST API and MCP server'],
			image: `${SITE.url}/opengraph-image`,
			isAccessibleForFree: true,
			license: `${REPO_URL}/blob/main/LICENSE`,
			name: SITE.name,
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
			operatingSystem: 'Linux, macOS, Windows, Docker',
			url: SITE.url,
		},
	],
};

export default function LandingPage() {
	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD built from constants; `<` is escaped.
				dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }}
				type='application/ld+json'
			/>
			<Navbar />
			<main>
				<Hero />
				<Features />
				<Developers />
				<SelfHosted />
				<DesktopDock />
				<FinalCta />
			</main>
			<Footer />
		</>
	);
}
