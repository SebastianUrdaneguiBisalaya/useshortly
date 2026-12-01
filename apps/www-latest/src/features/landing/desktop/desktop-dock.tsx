'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { MeshGradient } from '~/components/brand/mesh-gradient';
import { useGsap } from '~/lib/gsap';
import { BuildCommands, type PlatformId, PlatformPicker } from './platforms';

/** Option B: the app icon on a desktop, launched from the dock, with the build command for each platform. */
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
		<section aria-labelledby='desktop-dock-title' className='bg-white py-24 text-[#0a0a0a] md:py-32' id='desktop-alt' ref={ref}>
			<div className='mx-auto max-w-7xl px-5 md:px-8'>
				<div className='max-w-2xl' data-dock='copy'>
					<h2 className='font-medium text-4xl leading-[1.08] tracking-tight md:text-5xl' data-animate id='desktop-dock-title'>
						Your dashboard, as a desktop app.
					</h2>
					<p className='mt-4 text-base text-black/60 leading-relaxed md:text-lg' data-animate>
						The same app in its own window on macOS, Windows or Linux. Build it from the repository and point it at your server with{' '}
						<code className='font-secondary text-[0.9em]'>USESHORTLY_WEB_URL</code>.
					</p>
				</div>

				<div className='mt-14 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12'>
					<div className='relative flex h-[24rem] items-end justify-center overflow-hidden rounded-[2rem] pb-6 md:h-[30rem] lg:col-span-8' data-dock='screen'>
						<MeshGradient palette='ocean' />
						<div
							className='relative flex items-end gap-3 rounded-[1.75rem] border border-white/40 bg-white/25 px-4 pt-3 pb-4 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.4)] backdrop-blur-2xl backdrop-saturate-150'
							data-dock='bar'
						>
							<div className='flex flex-col items-center gap-2'>
								<div className='size-20 md:size-24' data-dock='icon'>
									<Image alt='shortly' className='size-full drop-shadow-xl' height={192} src='/shortly-app-icon.png' width={192} />
								</div>
								<span aria-hidden className='size-1.5 rounded-full bg-black/70' data-dock='dot' />
							</div>
						</div>
					</div>

					<div className='flex flex-col justify-between gap-6 rounded-[2rem] bg-[#f4f4f5] p-6 md:p-8 lg:col-span-4'>
						<div className='flex flex-col gap-3'>
							<h3 className='font-medium text-xl tracking-tight'>Build it yourself</h3>
							<p className='text-black/60 text-sm leading-relaxed md:text-base'>Pick your platform and run the commands from the repository root.</p>
							<PlatformPicker className='mt-2 self-start' onChange={setPlatform} value={platform} />
						</div>
						<BuildCommands platform={platform} />
					</div>
				</div>
			</div>
		</section>
	);
}
