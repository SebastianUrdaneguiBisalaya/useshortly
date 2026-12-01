'use client';

import { useRef, useState } from 'react';
import { gsap, useGsap } from '~/lib/gsap';
import { AppShell, type NavLabel } from '../../mockups/dashboard-mockup';
import { LinksPage, QrCodesPage } from '../../mockups/desktop-mockups';
import { CampaignsMockup } from '../../mockups/feature-mockups';
import { BuildCommands, OsWindow, PLATFORMS, type PlatformId, PlatformPicker } from './platforms';

/** Which page each platform's window shows, so the three windows are three different screens of the same app. */
const PAGES: Record<PlatformId, { nav: NavLabel; page: () => React.JSX.Element }> = {
	linux: { nav: 'Campaigns', page: CampaignsMockup },
	mac: { nav: 'Links', page: LinksPage },
	windows: { nav: 'QR Codes', page: QrCodesPage },
};

/** Where a window sits in the fan: in front, or tilted behind on one side. */
const SLOTS = {
	front: { rotate: 0, scale: 1, xPercent: 0, yPercent: 0, zIndex: 3 },
	left: { rotate: -6, scale: 0.86, xPercent: -24, yPercent: 6, zIndex: 1 },
	right: { rotate: 6, scale: 0.86, xPercent: 24, yPercent: 6, zIndex: 2 },
} as const;

function slotsFor(front: PlatformId) {
	const others = PLATFORMS.map(platform => platform.id).filter(id => id !== front);
	return { [front]: SLOTS.front, [others[0]]: SLOTS.left, [others[1]]: SLOTS.right } as Record<PlatformId, (typeof SLOTS)[keyof typeof SLOTS]>;
}

/** The fan as it first renders (macOS in front), so it is already laid out without motion. */
const INITIAL = slotsFor('mac');

/** Option A: three windows of the app, one per platform, fanned out; picking a platform brings its window to the front. */
export function DesktopWindows() {
	const ref = useRef<HTMLElement>(null);
	const [platform, setPlatform] = useState<PlatformId>('mac');

	useGsap(ref, ({ gsap }) => {
		gsap.from('[data-desk="copy"] > *', {
			autoAlpha: 0,
			duration: 0.9,
			ease: 'power3.out',
			filter: 'blur(8px)',
			scrollTrigger: { start: 'top 80%', trigger: '[data-desk="copy"]' },
			stagger: 0.1,
			y: 24,
		});
		// The windows open stacked in the middle, then spread into the fan.
		const slots = slotsFor('mac');
		const intro = gsap.timeline({ scrollTrigger: { start: 'top 75%', trigger: '[data-desk="stage"]' } });
		gsap.utils.toArray<HTMLElement>('[data-desk="window"]').forEach((element, index) => {
			const id = element.dataset.platform as PlatformId;
			intro.fromTo(element, { autoAlpha: 0, rotate: 0, scale: 0.8, xPercent: 0, yPercent: 12 }, { ...slots[id], autoAlpha: 1, duration: 1.2, ease: 'expo.out' }, index * 0.08);
		});
	});

	const select = (next: PlatformId) => {
		setPlatform(next);
		const slots = slotsFor(next);
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		for (const element of ref.current?.querySelectorAll<HTMLElement>('[data-desk="window"]') ?? []) {
			const id = element.dataset.platform as PlatformId;
			gsap.set(element, { zIndex: slots[id].zIndex });
			gsap.to(element, { ...slots[id], duration: reduce ? 0 : 0.7, ease: 'power3.inOut', overwrite: true });
		}
	};

	return (
		<section aria-labelledby='desktop-title' className='overflow-hidden bg-white py-24 text-[#0a0a0a] md:py-32' id='desktop' ref={ref}>
			<div className='mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-10'>
				<div className='flex flex-col lg:col-span-4' data-desk='copy'>
					<h2 className='font-medium text-4xl leading-[1.08] tracking-tight md:text-5xl' data-animate id='desktop-title'>
						Your dashboard, as a desktop app.
					</h2>
					<p className='mt-4 text-base text-black/60 leading-relaxed md:text-lg' data-animate>
						The same app in its own window on macOS, Windows or Linux. Build it from the repository and point it at your server with{' '}
						<code className='font-secondary text-[0.9em]'>USESHORTLY_WEB_URL</code>.
					</p>
					<PlatformPicker className='mt-8 self-start' onChange={select} value={platform} />
					<BuildCommands className='mt-4' platform={platform} />
				</div>

				<div className='relative flex h-[26rem] items-center justify-center sm:h-[32rem] lg:col-span-8' data-desk='stage'>
					{PLATFORMS.map(item => {
						const { nav, page: Page } = PAGES[item.id];
						const slot = INITIAL[item.id];
						return (
							<div
								className='absolute w-[92%] sm:w-[80%]'
								data-animate
								data-desk='window'
								data-platform={item.id}
								key={item.id}
								style={{ transform: `translate(${slot.xPercent}%, ${slot.yPercent}%) rotate(${slot.rotate}deg) scale(${slot.scale})`, zIndex: slot.zIndex }}
							>
								<OsWindow className='h-[22rem] sm:h-[27rem]' platform={item.id}>
									<AppShell active={nav} defaultCollapsed>
										<Page />
									</AppShell>
								</OsWindow>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
