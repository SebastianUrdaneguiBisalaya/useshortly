'use client';

import { ArrowDownToLine } from 'lucide-react';
import { useRef } from 'react';
import { GitHubMark } from '~/components/brand/github-mark';
import { useGsap } from '~/lib/gsap';
import { REPO_URL } from '~/lib/site';
import { DashboardMockup } from '../mockups/dashboard-mockup';
import { SquareGrid } from './square-grid';

const HEADLINE = [
	['Short', 'links', 'you', 'own.'],
	['Every', 'click,', 'measured.'],
] as const;

export function Hero() {
	const ref = useRef<HTMLElement>(null);

	useGsap(ref, ({ gsap }) => {
		const intro = gsap.timeline({ defaults: { duration: 0.9, ease: 'power3.out' }, delay: 0.15 });
		intro
			.from('[data-hero="badge"]', { autoAlpha: 0, y: 12 })
			// Each word rises out of a soft blur, one after another.
			.from('[data-hero="word"]', { autoAlpha: 0, filter: 'blur(10px)', stagger: 0.07, yPercent: 60 }, '<0.1')
			.from('[data-hero="fade"]', { autoAlpha: 0, stagger: 0.08, y: 16 }, '-=0.6')
			.from('[data-hero="window"]', { autoAlpha: 0, duration: 1.4, ease: 'expo.out', y: 120 }, '-=0.5');

		// The window starts tilted back and settles flat as it scrolls into view.
		gsap.fromTo(
			'[data-hero="tilt"]',
			{ rotateX: 16, scale: 0.94, transformPerspective: 1800 },
			{ ease: 'none', rotateX: 0, scale: 1, scrollTrigger: { end: 'top 20%', scrub: 0.6, start: 'top 95%', trigger: '[data-hero="window"]' } }
		);

		// The copy drifts up and fades as the hero leaves.
		gsap.to('[data-hero="copy"]', { autoAlpha: 0, ease: 'none', scrollTrigger: { end: 'bottom top', scrub: true, start: 'top top', trigger: ref.current }, y: -80 });
	});

	return (
		<section aria-labelledby='hero-title' className='relative overflow-hidden border-white/10 border-b bg-void' id='top' ref={ref}>
			<SquareGrid className='absolute inset-x-0 top-0 h-[44rem]' />
			<div
				aria-hidden
				className='pointer-events-none absolute top-[30rem] left-1/2 h-[40rem] w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(56_160_255/0.22),transparent)] blur-2xl'
			/>

			<div className='relative mx-auto flex max-w-7xl flex-col items-center px-5 pt-20 md:px-8 md:pt-28' data-hero='copy'>
				<p
					className='flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-secondary text-white/70 text-xs uppercase tracking-wider'
					data-animate
					data-hero='badge'
				>
					<span aria-hidden className='size-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_2px] shadow-sky-400/60' />
					Open source · Self-hosted
				</p>

				<h1 className='mt-6 text-center font-medium text-5xl text-white leading-[1.05] tracking-tight sm:text-6xl md:text-7xl' id='hero-title'>
					{HEADLINE.map((line, lineIndex) => (
						<span className={lineIndex === 1 ? 'block text-white/45' : 'block'} key={line.join(' ')}>
							{line.map((word, wordIndex) => (
								<span className='inline-block' data-animate data-hero='word' key={word}>
									{word}
									{wordIndex < line.length - 1 && ' '}
								</span>
							))}
						</span>
					))}
				</h1>

				<p className='mt-6 max-w-2xl text-balance text-center text-base text-white/60 leading-relaxed md:text-lg' data-animate data-hero='fade'>
					shortly is an open source alternative to Bitly that runs on your own infrastructure. Custom aliases, QR codes, campaigns and click analytics, all stored in a SQLite file you own.
				</p>

				<div className='mt-9 flex flex-col items-center gap-3 sm:flex-row' data-animate data-hero='fade'>
					<a
						className='flex h-11 items-center gap-2 rounded-lg bg-white px-6 font-medium text-black text-sm transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 active:scale-[0.98]'
						href={REPO_URL}
						rel='noopener'
						target='_blank'
					>
						<ArrowDownToLine aria-hidden className='size-4' />
						Download
					</a>
					<a
						className='flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-6 font-medium text-sm text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2'
						href={REPO_URL}
						rel='noopener'
						target='_blank'
					>
						<GitHubMark />
						Star on GitHub
					</a>
				</div>

				<p className='mt-5 text-center font-secondary text-white/40 text-xs' data-animate data-hero='fade'>
					Free forever · Your data stays on your server · Docker ready
				</p>
			</div>

			<div className='relative mx-auto mt-16 max-w-7xl px-3 pb-20 md:mt-20 md:px-8 md:pb-28' data-animate data-hero='window'>
				<figure className='origin-top' data-hero='tilt'>
					<div className='rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 shadow-[0_40px_120px_-20px_rgb(56_160_255/0.25)] ring-1 ring-white/5'>
						<div className='flex h-9 items-center gap-2 px-3'>
							<span aria-hidden className='size-2.5 rounded-full bg-white/15' />
							<span aria-hidden className='size-2.5 rounded-full bg-white/15' />
							<span aria-hidden className='size-2.5 rounded-full bg-white/15' />
							<span className='mx-auto rounded-md bg-white/5 px-10 py-1 font-secondary text-[0.7rem] text-white/45'>links.acme.com</span>
							<span aria-hidden className='w-[3.25rem]' />
						</div>
						<div className='h-[36rem] overflow-hidden rounded-xl border border-white/10 md:h-[46rem]'>
							<DashboardMockup />
						</div>
					</div>
					<figcaption className='sr-only'>The shortly dashboard: click analytics of one link with a world map, devices, referrers and clicks over time.</figcaption>
				</figure>
				<div aria-hidden className='pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-void' />
			</div>
		</section>
	);
}
