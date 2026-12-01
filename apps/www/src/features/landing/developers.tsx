'use client';

import { useId, useRef, useState } from 'react';
import { cn } from '~/components/ui/utils/tailwind/cn';
import { gsap, useGsap } from '~/lib/gsap';
import { AppShell, type NavLabel } from '../mockups/dashboard-mockup';
import { ApiDocsPage, ApiKeysPage, McpPage } from '../mockups/developer-mockups';

const TABS = [
	{
		description: 'A JSON API over HTTPS for links, campaigns, click statistics, QR codes and domains. Every endpoint is documented inside the app.',
		id: 'api',
		nav: 'Docs',
		page: ApiDocsPage,
		path: '/docs',
		title: 'REST API',
	},
	{
		description: 'Create keys per organization with read or write access and an optional expiration. Revoke one and it stops working at once.',
		id: 'keys',
		nav: 'API Keys',
		page: ApiKeysPage,
		path: '/api-keys',
		title: 'API keys',
	},
	{
		description: 'Connect Claude, Claude Code or Cursor and manage links, campaigns and stats in plain conversation. You sign in once; no key to paste.',
		id: 'mcp',
		nav: 'MCP',
		page: McpPage,
		path: '/mcp',
		title: 'MCP server',
	},
] as const satisfies readonly { id: string; nav: NavLabel; title: string; description: string; path: string; page: () => React.JSX.Element }[];

type TabId = (typeof TABS)[number]['id'];

export function Developers() {
	const ref = useRef<HTMLElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState<TabId>('api');
	const baseId = useId();
	const tab = TABS.find(item => item.id === active) ?? TABS[0];
	const Page = tab.page;

	useGsap(ref, ({ gsap }) => {
		gsap.from('[data-dev="heading"] > *', {
			autoAlpha: 0,
			duration: 0.9,
			ease: 'power3.out',
			filter: 'blur(8px)',
			scrollTrigger: { start: 'top 80%', trigger: '[data-dev="heading"]' },
			stagger: 0.1,
			y: 24,
		});
		gsap.from('[data-dev="tab"]', { autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { start: 'top 80%', trigger: '[data-dev="tabs"]' }, stagger: 0.1, y: 16 });
		gsap.from('[data-dev="window"]', { autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { start: 'top 85%', trigger: '[data-dev="window"]' }, y: 16 });
	});

	const select = (id: TabId) => {
		if (id === active) return;
		setActive(id);
		// The new page settles in from slightly below, so the switch reads as the answer to the click.
		if (panelRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			gsap.fromTo(panelRef.current, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, duration: 0.45, ease: 'power2.out', y: 0 });
		}
	};

	return (
		<section aria-labelledby='developers-title' className='border-white/10 border-b bg-void py-24 text-white md:py-32' id='developers' ref={ref}>
			<div className='mx-auto max-w-7xl px-5 md:px-8'>
				<div className='max-w-2xl' data-dev='heading'>
					<h2 className='font-medium text-4xl leading-[1.08] tracking-tight md:text-5xl' data-animate id='developers-title'>
						Built for developers.
					</h2>
					<p className='mt-4 text-base text-white/60 leading-relaxed md:text-lg' data-animate>
						Automate your links from your own code, or let an AI assistant do it for you.
					</p>
				</div>

				<div className='mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10'>
					<div aria-label='Developer tools' className='flex gap-2 overflow-x-auto lg:col-span-4 lg:flex-col lg:gap-1 lg:overflow-visible' data-dev='tabs' role='tablist'>
						{TABS.map(item => {
							const selected = item.id === active;
							return (
								<button
									aria-controls={`${baseId}-panel`}
									aria-selected={selected}
									className={cn(
										'group relative flex min-w-64 flex-col gap-1.5 rounded-xl border px-5 py-4 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 lg:min-w-0',
										selected ? 'border-white/15 bg-white/[0.06]' : 'border-transparent hover:bg-white/[0.03]'
									)}
									data-animate
									data-dev='tab'
									id={`${baseId}-${item.id}`}
									key={item.id}
									onClick={() => select(item.id)}
									role='tab'
									tabIndex={selected ? 0 : -1}
									type='button'
								>
									<span className={cn('font-medium text-base transition-colors', selected ? 'text-white' : 'text-white/55 group-hover:text-white/80')}>{item.title}</span>
									<span className={cn('text-sm leading-relaxed transition-colors', selected ? 'text-white/60' : 'text-white/35')}>{item.description}</span>
								</button>
							);
						})}
					</div>

					<figure className='lg:col-span-8' data-animate data-dev='window'>
						<div className='rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 ring-1 ring-white/5'>
							<div className='flex h-9 items-center gap-2 px-3'>
								<span aria-hidden className='size-2.5 rounded-full bg-[#ff5f57]' />
								<span aria-hidden className='size-2.5 rounded-full bg-[#febc2e]' />
								<span aria-hidden className='size-2.5 rounded-full bg-[#28c840]' />
								<span className='mx-auto rounded-md bg-white/5 px-10 py-1 font-secondary text-[0.7rem] text-white/45'>links.acme.com{tab.path}</span>
								<span aria-hidden className='w-[3.25rem]' />
							</div>
							<div aria-labelledby={`${baseId}-${active}`} className='h-[34rem] overflow-hidden rounded-xl border border-white/10 md:h-[40rem]' id={`${baseId}-panel`} role='tabpanel'>
								<AppShell
									active={tab.nav}
									defaultCollapsed
									onActiveChange={label => {
										const next = TABS.find(item => item.nav === label);
										if (next) select(next.id);
									}}
								>
									<div ref={panelRef}>
										<Page />
									</div>
								</AppShell>
							</div>
						</div>
						<figcaption className='sr-only'>The {tab.title} page of the shortly app.</figcaption>
					</figure>
				</div>
			</div>
		</section>
	);
}
