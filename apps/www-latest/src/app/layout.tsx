import type { Metadata } from 'next';
import { Fragment_Mono, Work_Sans } from 'next/font/google';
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
	title: 'useshortly',
	description: 'Open source, self-hosted URL shortener.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html lang='en' className={`${workSans.variable} ${fragmentMono.variable} h-full antialiased`} style={{ colorScheme: 'dark' }}>
			<body className='flex min-h-full flex-col bg-background font-primary text-foreground'>{children}</body>
		</html>
	);
}
