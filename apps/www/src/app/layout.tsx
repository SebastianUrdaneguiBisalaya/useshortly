import type { Metadata, Viewport } from 'next';
import { Fragment_Mono, Work_Sans } from 'next/font/google';
import { SITE } from '~/lib/site';
import './globals.css';

const workSans = Work_Sans({
	variable: '--font-work-sans',
	subsets: ['latin'],
	style: ['normal', 'italic'],
	display: 'swap',
});

const fragmentMono = Fragment_Mono({
	variable: '--font-fragment-mono',
	subsets: ['latin'],
	weight: '400',
	style: ['normal', 'italic'],
	display: 'swap',
});

/*
 * The favicon (`icon.png`), Apple touch icon (`apple-icon.png`) and the link preview image (`opengraph-image.tsx`,
 * `twitter-image.tsx`) live next to this file and are picked up by Next.js file conventions.
 */
export const metadata: Metadata = {
	alternates: { canonical: '/' },
	applicationName: SITE.name,
	authors: [{ name: SITE.author, url: 'https://github.com/SebastianUrdaneguiBisalaya' }],
	category: 'technology',
	creator: SITE.author,
	description: SITE.description,
	formatDetection: { address: false, email: false, telephone: false },
	keywords: [...SITE.keywords],
	metadataBase: new URL(SITE.url),
	openGraph: {
		description: SITE.description,
		locale: SITE.locale,
		siteName: SITE.name,
		title: SITE.title,
		type: 'website',
		url: '/',
	},
	publisher: SITE.author,
	robots: {
		follow: true,
		googleBot: { follow: true, index: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
		index: true,
	},
	title: { default: SITE.title, template: `%s · ${SITE.name}` },
	twitter: { card: 'summary_large_image', description: SITE.description, title: SITE.title },
};

export const viewport: Viewport = {
	colorScheme: 'dark',
	themeColor: '#000000',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html lang='en' className={`${workSans.variable} ${fragmentMono.variable} h-full antialiased`} style={{ colorScheme: 'dark' }}>
			<body className='flex min-h-full flex-col bg-void font-primary text-foreground'>
				<noscript>
					<style>{'[data-animate]{visibility:visible!important}'}</style>
				</noscript>
				{children}
			</body>
		</html>
	);
}
