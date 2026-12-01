'use client';

import { type ReactNode, useRef } from 'react';
import { MeshGradient, type MeshPalette } from '~/components/brand/mesh-gradient';
import { Chart } from '~/components/ui/data-display/charts/charts';
import { cn } from '~/components/ui/utils/tailwind/cn';
import { useGsap } from '~/lib/gsap';
import { Panel, Ranking, WorldMap } from '../mockups/dashboard-mockup';
import { CampaignsMockup, CreateLinkMockup, DomainsMockup, MembersMockup, QrCardMockup, UnlockPageMockup } from '../mockups/feature-mockups';
import { sampleDevices, sampleReferrers, sampleTotal } from '../mockups/sample-stats';

export function Features() {
	const ref = useRef<HTMLElement>(null);

	useGsap(ref, ({ gsap, ScrollTrigger }) => {
		gsap.from('[data-features="heading"] > *', {
			autoAlpha: 0,
			duration: 0.9,
			ease: 'power3.out',
			filter: 'blur(8px)',
			scrollTrigger: { start: 'top 80%', trigger: '[data-features="heading"]' },
			stagger: 0.1,
			y: 24,
		});

		// Cards rise in as they reach the viewport, a row at a time, and sink back when scrolled past upward.
		ScrollTrigger.batch('[data-features="card"]', {
			onEnter: cards => gsap.to(cards, { autoAlpha: 1, duration: 1, ease: 'power3.out', overwrite: true, scale: 1, stagger: 0.12, y: 0 }),
			onLeaveBack: cards => gsap.to(cards, { autoAlpha: 0, duration: 0.5, ease: 'power2.in', overwrite: true, scale: 0.97, y: 48 }),
			start: 'top 88%',
		});
		gsap.set('[data-features="card"]', { autoAlpha: 0, scale: 0.97, y: 48 });

		// The colors drift slowly behind the glass while the mockup stays put, so its inset never changes.
		for (const stage of gsap.utils.toArray<HTMLElement>('[data-features="stage"]')) {
			gsap.fromTo(
				stage.querySelector('[data-mesh="blooms"]'),
				{ yPercent: -6 },
				{ ease: 'none', scrollTrigger: { end: 'bottom top', scrub: true, start: 'top bottom', trigger: stage }, yPercent: 6 }
			);
		}
	});

	return (
		<section aria-labelledby='features-title' className='bg-white py-24 text-[#0a0a0a] md:py-32' id='features' ref={ref}>
			<div className='mx-auto max-w-7xl px-5 md:px-8'>
				<div className='max-w-2xl' data-features='heading'>
					<h2 className='font-medium text-4xl leading-[1.08] tracking-tight md:text-5xl' data-animate id='features-title'>
						Everything a short link needs.
					</h2>
					<p className='mt-4 text-base text-black/60 leading-relaxed md:text-lg' data-animate>
						Create, brand, protect and measure your links from one dashboard.
					</p>
				</div>

				<div className='mt-14 grid grid-cols-1 gap-4 lg:grid-cols-3'>
					<FeatureCard
						className='lg:col-span-2'
						description='Random 7-character codes or your own alias, on your own domain. Set an expiration date, a click limit or a password.'
						palette='ocean'
						title='Short links, your way'
					>
						<Glass className='max-w-3xl'>
							<CreateLinkMockup className='max-w-none border-0 bg-transparent shadow-none' />
						</Glass>
					</FeatureCard>

					<FeatureCard align='center' description='Every link has a QR code. Give it your colors and logo, then download it as PNG.' palette='ember' title='QR codes'>
						<Glass className='w-full max-w-[17rem] rounded-3xl p-4'>
							<QrCardMockup background='#fff7ed' code='launch' foreground='#9a3412' logo='/useshortly-logo.png' origin='https://acme.com/blog/launch-week-2026' />
						</Glass>
					</FeatureCard>

					<FeatureCard
						align='center'
						description='Ask for a password before the visitor reaches the destination. Each organization can customize its unlock page.'
						palette='moss'
						title='Password-protected links'
					>
						<UnlockPageMockup />
					</FeatureCard>

					<FeatureCard
						className='lg:col-span-2'
						description='Group links by campaign and channel. Each channel adds its UTM parameters, and every campaign can be exported as CSV.'
						palette='dusk'
						title='Campaigns and UTM'
					>
						<Glass className='px-4'>
							<CampaignsMockup />
						</Glass>
					</FeatureCard>

					<FeatureCard
						className='lg:col-span-2'
						description='Serve your links from your own domains. Add a DNS TXT record and shortly verifies that the domain is yours.'
						palette='teal'
						title='Custom domains'
					>
						<Glass className='px-4'>
							<DomainsMockup />
						</Glass>
					</FeatureCard>

					<FeatureCard description='Work together in organizations. Sign in with email and password or with Google, and invite your team.' palette='sand' title='Teams and organizations'>
						<Glass className='px-4'>
							<MembersMockup />
						</Glass>
					</FeatureCard>

					<FeatureCard
						className='lg:col-span-3'
						description='Every click is counted with its time, country, device and referrer. Filter by any of them and see where your audience comes from.'
						palette='ocean'
						stageClassName='lg:h-[38rem]'
						title='Click analytics'
					>
						<Glass className='grid grid-cols-1 gap-4 p-4 lg:grid-cols-12'>
							<WorldMap className='lg:col-span-7' />
							<div className='flex flex-col gap-4 lg:col-span-5'>
								<Panel title='Devices'>
									<Chart.Donut
										centerLabel='Clicks'
										centerValue={sampleTotal.toLocaleString('en-US')}
										data={sampleDevices.map(device => ({ name: device.name, value: device.clicks }))}
									/>
								</Panel>
								<Panel title='Top referrers'>
									<Ranking items={sampleReferrers.slice(0, 5).map(referrer => ({ clicks: referrer.clicks, name: referrer.name }))} />
								</Panel>
							</div>
						</Glass>
					</FeatureCard>
				</div>
			</div>
		</section>
	);
}

/**
 * A mockup in the app's light theme turned into frosted glass: its surfaces are translucent white and the gradient
 * shows through, blurred. The tokens are re-pointed in globals.css under `[data-glass]`.
 */
function Glass({ className, children }: { className?: string; children: ReactNode }) {
	return (
		<div className={cn('glass-surface font-primary text-foreground', className)} data-glass data-theme='light'>
			{children}
		</div>
	);
}

function FeatureCard({
	title,
	description,
	palette,
	align = 'top',
	className,
	stageClassName,
	children,
}: {
	title: string;
	description: string;
	palette: MeshPalette;
	/** `top` pins the mockup to the top of the stage with the same inset on the top and the sides, cut at the bottom; `center` is for mockups that fit whole. */
	align?: 'top' | 'center';
	className?: string;
	stageClassName?: string;
	children: ReactNode;
}) {
	return (
		<article className={cn('flex flex-col overflow-hidden rounded-[2rem] bg-[#f4f4f5]', className)} data-animate data-features='card'>
			<div className={cn('relative h-[26rem] overflow-hidden md:h-[30rem]', stageClassName)} data-features='stage'>
				<MeshGradient palette={palette} />
				<div className={cn('relative flex h-full p-5 sm:p-8', align === 'center' ? 'items-center justify-center' : 'flex-col items-stretch')}>{children}</div>
			</div>
			<div className='flex flex-col gap-2 p-6 md:p-8'>
				<h3 className='font-medium text-xl tracking-tight'>{title}</h3>
				<p className='max-w-xl text-black/60 text-sm leading-relaxed md:text-base'>{description}</p>
			</div>
		</article>
	);
}
