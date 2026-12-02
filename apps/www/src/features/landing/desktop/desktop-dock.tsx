'use client';

import { Chrome, ClaudeAI, Figma, Linear, Notion, Raycast, Safari, Slack, Spotify, VisualStudioCode } from '@ridemountainpig/svgl-react';
import Image from 'next/image';
import type { ComponentType, SVGProps } from 'react';
import { useRef, useState } from 'react';
import { MeshGradient } from '~/components/brand/mesh-gradient';
import { cn } from '~/components/ui/utils/tailwind/cn';
import { useGsap } from '~/lib/gsap';
import { BuildCommands, type PlatformId, PlatformPicker } from './platforms';

type Logo = ComponentType<SVGProps<SVGSVGElement>>;

/** Apps people usually keep in their dock, with logos from SVGL. The outer ones show only on large screens, where the dock has room. */
const LEFT: { name: string; logo: Logo; wide?: boolean }[] = [
	{ logo: Safari, name: 'Safari', wide: true },
	{ logo: Chrome, name: 'Chrome', wide: true },
	{ logo: Slack, name: 'Slack' },
	{ logo: Figma, name: 'Figma' },
	{ logo: VisualStudioCode, name: 'Visual Studio Code' },
];
const RIGHT: { name: string; logo: Logo; wide?: boolean }[] = [
	{ logo: Notion, name: 'Notion' },
	{ logo: Linear, name: 'Linear' },
	{ logo: ClaudeAI, name: 'Claude' },
	{ logo: Raycast, name: 'Raycast', wide: true },
	{ logo: Spotify, name: 'Spotify', wide: true },
];

/** One dock icon: the logo on a white app tile, magnified on hover with its name above, as in the macOS dock. */
function DockApp({ name, logo: LogoMark, wide }: { name: string; logo: Logo; wide?: boolean }) {
	return (
		<div className={cn('group relative flex-col items-center', wide ? 'hidden lg:flex' : 'flex')}>
			<span className='pointer-events-none absolute -top-16 z-10 whitespace-nowrap rounded-md bg-black/70 px-2 py-0.5 text-white text-xs opacity-0 backdrop-blur transition-opacity group-hover:opacity-100'>
				{name}
			</span>
			<div className='flex size-12 origin-bottom items-center justify-center rounded-[22%] bg-white shadow-md transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-125 md:size-14'>
				<LogoMark aria-hidden className='size-7 md:size-8' />
			</div>
			<span aria-hidden className='mt-2 size-1.5' />
		</div>
	);
}

/** The app icon on a desktop, launched from the dock, with the build command for each platform. */
export function DesktopDock() {
	const ref = useRef<HTMLElement>(null);
	const [platform, setPlatform] = useState<PlatformId>('mac');

	useGsap(ref, ({ gsap }) => {
		gsap.from('[data-dock="copy"] > *', {
			autoAlpha: 0,
			duration: 0.9,
			ease: 'power3.out',
			filter: 'blur(8px)',
			scrollTrigger: { start: 'top 80%', trigger: '[data-dock="copy"]' },
			stagger: 0.1,
			y: 24,
		});
		// The dock slides up, then the icon bounces twice the way a launching app does, and its running dot lights up.
		const launch = gsap.timeline({ scrollTrigger: { start: 'top 70%', trigger: '[data-dock="screen"]' } });
		launch
			.from('[data-dock="bar"]', { duration: 0.8, ease: 'power3.out', yPercent: 140 })
			.to('[data-dock="icon"]', { duration: 0.32, ease: 'power2.out', repeat: 3, y: -42, yoyo: true }, '+=0.15')
			.from('[data-dock="dot"]', { autoAlpha: 0, duration: 0.3, scale: 0 }, '-=0.1');
	});

	return (
		<section aria-labelledby='desktop-dock-title' className='bg-white py-24 text-[#0a0a0a] md:py-32' id='desktop' ref={ref}>
			<div className='mx-auto max-w-7xl px-5 md:px-8'>
				{/* The whole section is one desktop: the copy floats on it as a frosted window, the dock sits at the bottom. */}
				<div className='relative flex min-h-[44rem] flex-col items-center gap-12 overflow-hidden rounded-[2rem] px-4 pt-4 pb-6 sm:px-8 sm:pt-8 md:min-h-[52rem]' data-dock='screen'>
					<MeshGradient palette='ocean' />
					<div className='glass-surface relative grid w-full grid-cols-1 gap-8 rounded-[1.5rem] p-6 md:p-8 lg:grid-cols-2 lg:gap-12'>
						<div data-dock='copy'>
							<h2 className='font-medium text-4xl leading-[1.08] tracking-tight md:text-5xl' data-animate id='desktop-dock-title'>
								Your dashboard, as a desktop app.
							</h2>
							<p className='mt-4 text-base text-black/65 leading-relaxed md:text-lg' data-animate>
								The same app in its own window on macOS, Windows or Linux. Build it from the repository and point it at your server with{' '}
								<code className='font-secondary text-[0.9em]'>USESHORTLY_WEB_URL</code>.
							</p>
						</div>
						<div className='flex min-w-0 flex-col gap-4 lg:justify-end'>
							<div className='flex flex-col gap-1'>
								<h3 className='font-medium text-xl tracking-tight'>Build it yourself</h3>
								<p className='text-black/65 text-sm leading-relaxed md:text-base'>Pick your platform and run the commands from the repository root.</p>
							</div>
							<PlatformPicker className='self-start bg-white/40' onChange={setPlatform} value={platform} />
							<BuildCommands platform={platform} />
						</div>
					</div>
					<div
						className='relative mt-auto flex items-end gap-2 rounded-[1.75rem] border border-white/40 bg-white/25 px-3 pt-3 pb-1.5 md:gap-3 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.4)] backdrop-blur-2xl backdrop-saturate-150'
						data-dock='bar'
					>
						{LEFT.map(app => (
							<DockApp key={app.name} {...app} />
						))}
						<div className='group relative flex flex-col items-center'>
							<span className='pointer-events-none absolute -top-20 z-10 whitespace-nowrap rounded-md bg-black/70 px-2 py-0.5 text-white text-xs opacity-0 backdrop-blur transition-opacity group-hover:opacity-100'>
								shortly
							</span>
							<div className='origin-bottom transition-transform duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-125'>
								{/* The macOS icon has its own margin (the 824px tile of a 1024px canvas), and it is drawn bigger than the other tiles, as the app that was just opened. */}
								<div className='-m-[0.5rem] size-[4.75rem] md:-m-[0.5625rem] md:size-[5.625rem]' data-dock='icon'>
									<Image alt='shortly' className='size-full' height={160} src='/shortly-app-icon.png' width={160} />
								</div>
							</div>
							<span aria-hidden className='mt-2 size-1.5 rounded-full bg-black/70' data-dock='dot' />
						</div>
						{RIGHT.map(app => (
							<DockApp key={app.name} {...app} />
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
