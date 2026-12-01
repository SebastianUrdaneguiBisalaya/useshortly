'use client';

import { ArrowDownToLine } from 'lucide-react';
import { useRef } from 'react';
import { GitHubMark } from '~/components/brand/github-mark';
import { useGsap } from '~/lib/gsap';
import { REPO_URL } from '~/lib/site';
import { DashboardMockup } from '../mockups/dashboard-mockup';

const HEADLINE = [
	['Short', 'links', 'you', 'own.'],
	['Every', 'click,', 'measured.'],
] as const;

export function Hero() {
	const ref = useRef<HTMLElement>(null);

	useGsap(ref, ({ gsap }) => {
		const intro = gsap.timeline({ defaults: { duration: 0.9, ease: 'power3.out' }, delay: 0.15 });
		intro
			// Each word rises out of a soft blur, one after another.
			.from('[data-hero="word"]', { autoAlpha: 0, filter: 'blur(10px)', stagger: 0.07, yPercent: 60 })
			.from('[data-hero="fade"]', { autoAlpha: 0, stagger: 0.08, y: 16 }, '-=0.6')
			// The dashboard comes in last, the same way as the buttons.
			.from('[data-hero="window"]', { autoAlpha: 0, y: 16 }, '-=0.75');

		// The copy drifts up and fades as the hero leaves.
		gsap.to('[data-hero="copy"]', { autoAlpha: 0, ease: 'none', scrollTrigger: { end: 'bottom top', scrub: true, start: 'top top', trigger: ref.current }, y: -80 });
	});

	return (
		<section aria-labelledby='hero-title' className='relative overflow-hidden border-white/10 border-b bg-void' id='top' ref={ref}>
			<div
				aria-hidden
				className='pointer-events-none absolute top-[30rem] left-1/2 h-[40rem] w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(56_160_255/0.22),transparent)] blur-2xl'
			/>

			<div className='relative mx-auto flex max-w-7xl flex-col items-start px-5 pt-16 md:px-8 md:pt-24' data-hero='copy'>
				<h1 className='font-medium text-4xl text-white leading-[1.08] tracking-tight sm:text-5xl md:text-6xl' id='hero-title'>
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

				<p className='mt-5 max-w-xl text-base text-white/60 leading-relaxed md:text-lg' data-animate data-hero='fade'>
					An open source Bitly alternative you run on your own servers.
				</p>

				<div className='mt-8 flex flex-col items-start gap-3 sm:flex-row' data-animate data-hero='fade'>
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
			</div>

			<div className='relative mx-auto mt-14 max-w-7xl px-3 pb-20 md:mt-16 md:px-8 md:pb-28' data-animate data-hero='window'>
				<figure>
					<div className='rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 shadow-[0_0_120px_8px_rgb(56_160_255/0.22)] ring-1 ring-white/5'>
						<div className='flex h-9 items-center gap-2 px-3'>
							<span aria-hidden className='size-2.5 rounded-full bg-[#ff5f57]' />
							<span aria-hidden className='size-2.5 rounded-full bg-[#febc2e]' />
							<span aria-hidden className='size-2.5 rounded-full bg-[#28c840]' />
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
