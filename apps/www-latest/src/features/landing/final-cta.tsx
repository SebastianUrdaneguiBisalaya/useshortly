'use client';

import { ClaudeAI, CursorDark, Docker, Google, ModelContextProtocolDark, Redis, ResendDark, SQLite, TursoDark, Upstash } from '@ridemountainpig/svgl-react';
import { ArrowDownToLine } from 'lucide-react';
import { type ComponentType, type SVGProps, useRef } from 'react';
import { GitHubMark } from '~/components/brand/github-mark';
import { cn } from '~/components/ui/utils/tailwind/cn';
import { useGsap } from '~/lib/gsap';
import { REPO_URL } from '~/lib/site';

type Logo = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * What shortly works with: the assistants that connect to its MCP server and the services it runs on.
 * Positions are percentages of the stage, kept outside the band where the copy sits; `small` hides the logo on narrow screens, where the copy needs the room.
 */
const LOGOS: { name: string; logo: Logo; top: string; left: string; size: 'sm' | 'md' | 'lg'; small?: boolean }[] = [
	{ left: '20%', logo: ClaudeAI, name: 'Claude', size: 'md', top: '12%' },
	{ left: '7%', logo: Docker, name: 'Docker', size: 'lg', small: true, top: '40%' },
	{ left: '22%', logo: TursoDark, name: 'Turso', size: 'sm', top: '82%', small: true },
	{ left: '13%', logo: SQLite, name: 'SQLite', size: 'sm', top: '64%', small: true },
	{ left: '38%', logo: Google, name: 'Google', size: 'sm', top: '90%' },
	{ left: '80%', logo: CursorDark, name: 'Cursor', size: 'md', top: '12%' },
	{ left: '92%', logo: ModelContextProtocolDark, name: 'Model Context Protocol', size: 'lg', small: true, top: '38%' },
	{ left: '77%', logo: Redis, name: 'Redis', size: 'sm', top: '84%', small: true },
	{ left: '88%', logo: Upstash, name: 'Upstash', size: 'sm', top: '63%', small: true },
	{ left: '61%', logo: ResendDark, name: 'Resend', size: 'sm', top: '92%' },
];

const SIZES = {
	lg: 'size-20 md:size-24 [&_svg]:size-9 md:[&_svg]:size-11',
	md: 'size-16 md:size-20 [&_svg]:size-7 md:[&_svg]:size-9',
	sm: 'size-12 md:size-14 [&_svg]:size-5 md:[&_svg]:size-6',
} as const;

export function FinalCta() {
	const ref = useRef<HTMLElement>(null);

	useGsap(ref, ({ gsap }) => {
		const intro = gsap.timeline({ scrollTrigger: { start: 'top 70%', trigger: ref.current } });
		intro
			.from('[data-cta="copy"] > *', { autoAlpha: 0, duration: 0.9, ease: 'power3.out', filter: 'blur(8px)', stagger: 0.1, y: 24 })
			// The logos pop out of nothing around the copy, a few at a time.
			.from('[data-cta="logo"]', { autoAlpha: 0, duration: 0.8, ease: 'back.out(1.7)', scale: 0.4, stagger: { amount: 0.6, from: 'random' } }, '-=0.6');

		// Then each one floats on its own slow loop, so they never move in step.
		gsap.utils.toArray<HTMLElement>('[data-cta="float"]').forEach((element, index) => {
			gsap.to(element, { delay: index * 0.2, duration: 3 + (index % 4) * 0.6, ease: 'sine.inOut', repeat: -1, x: index % 2 ? 6 : -6, y: index % 3 ? -12 : 10, yoyo: true });
		});
	});

	return (
		<section aria-labelledby='cta-title' className='relative overflow-hidden border-white/10 border-y bg-void text-white' ref={ref}>
			<div
				aria-hidden
				className='pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[56rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(56_160_255/0.14),transparent)] blur-2xl'
			/>
			<div className='relative mx-auto h-[38rem] max-w-6xl px-5 md:h-[40rem] md:px-8'>
				<ul aria-label='Works with' className='absolute inset-0'>
					{LOGOS.map(item => (
						<li
							className={cn('absolute -translate-x-1/2 -translate-y-1/2', item.small && 'hidden md:block')}
							data-animate
							data-cta='logo'
							key={item.name}
							style={{ left: item.left, top: item.top }}
						>
							<div
								className={cn(
									'flex items-center justify-center rounded-full border border-white/10 bg-white/[0.04] shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-sm',
									SIZES[item.size]
								)}
								data-cta='float'
								title={item.name}
							>
								<item.logo aria-hidden />
								<span className='sr-only'>{item.name}</span>
							</div>
						</li>
					))}
				</ul>

				<div className='relative flex h-full flex-col items-center justify-center text-center' data-cta='copy'>
					<h2 className='max-w-2xl text-balance font-medium text-4xl leading-[1.08] tracking-tight md:text-6xl' data-animate id='cta-title'>
						Your links. Your server. Your data.
					</h2>
					<p className='mt-5 max-w-md text-base text-white/60 leading-relaxed md:text-lg' data-animate>
						Clone the repository, deploy it in minutes and keep every click on infrastructure you control.
					</p>
					<div className='mt-9 flex flex-col items-center gap-3 sm:flex-row' data-animate>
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
			</div>
		</section>
	);
}
