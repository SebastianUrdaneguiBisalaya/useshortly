import type { Metadata } from 'next';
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

export const metadata: Metadata = {
	description: SITE.description,
	icons: { icon: '/useshortly-logo.png' },
	openGraph: { description: SITE.description, siteName: SITE.name, title: 'shortly · Open source, self-hosted URL shortener', type: 'website' },
	title: { default: 'shortly · Open source, self-hosted URL shortener', template: '%s · shortly' },
	twitter: { card: 'summary_large_image', description: SITE.description, title: 'shortly · Open source, self-hosted URL shortener' },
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
