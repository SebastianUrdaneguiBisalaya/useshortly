'use client';

import { useRef } from 'react';
import { GitHubMark } from '~/components/brand/github-mark';
import { Logo } from '~/components/brand/logo';
import { useGsap } from '~/lib/gsap';
import { REPO_URL } from '~/lib/site';

const LINKS = [
	{ href: '#features', label: 'Features' },
	{ href: '#developers', label: 'Developers' },
	{ href: '#self-hosted', label: 'Self-hosted' },
	{ href: '#desktop', label: 'Desktop' },
] as const;

export function Navbar() {
	const ref = useRef<HTMLElement>(null);

	useGsap(ref, ({ gsap }) => {
		gsap.from(ref.current, { autoAlpha: 0, duration: 0.8, ease: 'power3.out', y: -16 });
	});

	return (
		<header className='sticky top-0 z-50 border-white/10 border-b bg-void/70 backdrop-blur-xl' data-animate ref={ref}>
			<nav aria-label='Main' className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:px-8'>
				<a aria-label='shortly home' className='rounded-md focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4' href='#top'>
					<Logo />
				</a>
				<ul className='hidden items-center gap-1 md:flex'>
					{LINKS.map(link => (
						<li key={link.href}>
							<a className='rounded-md px-3 py-2 text-sm text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white' href={link.href}>
								{link.label}
							</a>
						</li>
					))}
				</ul>
				<a
					className='group flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3.5 text-sm text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2'
					href={REPO_URL}
					rel='noopener'
					target='_blank'
				>
					<GitHubMark />
					<span>
						Star <span className='hidden sm:inline'>on GitHub</span>
					</span>
				</a>
			</nav>
		</header>
	);
}
