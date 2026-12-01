import { GitHubMark } from '~/components/brand/github-mark';
import { Logo } from '~/components/brand/logo';
import { REPO_URL, SITE } from '~/lib/site';

const COLUMNS = [
	{
		links: [
			{ href: '#features', label: 'Features' },
			{ href: '#developers', label: 'Developers' },
			{ href: '#self-hosted', label: 'Self-hosted' },
			{ href: '#desktop', label: 'Desktop' },
		],
		title: 'Product',
	},
	{
		links: [
			{ href: `${REPO_URL}#readme`, label: 'Documentation' },
			{ href: `${REPO_URL}#start-project-in-production`, label: 'Deploy guide' },
			{ href: `${REPO_URL}#mcp`, label: 'MCP server' },
			{ href: `${REPO_URL}/blob/main/CONTRIBUTING.md`, label: 'Contributing' },
		],
		title: 'Resources',
	},
	{
		links: [
			{ href: REPO_URL, label: 'GitHub' },
			{ href: `${REPO_URL}/issues`, label: 'Issues' },
			{ href: `${REPO_URL}/blob/main/SECURITY.md`, label: 'Security' },
			{ href: `${REPO_URL}/blob/main/LICENSE`, label: 'License' },
		],
		title: 'Project',
	},
] as const;

const linkClass = 'text-sm text-white/55 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 rounded-sm';

export function Footer() {
	return (
		<footer className='relative overflow-hidden bg-void text-white'>
			<div className='mx-auto max-w-7xl px-5 pt-20 md:px-8 md:pt-24'>
				<div className='grid grid-cols-1 gap-12 lg:grid-cols-12'>
					<div className='flex flex-col gap-5 lg:col-span-5'>
						<a aria-label='shortly home' className='self-start rounded-md focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4' href='#top'>
							<Logo className='text-xl' />
						</a>
						<p className='max-w-sm text-sm text-white/55 leading-relaxed'>{SITE.description}</p>
						<a
							aria-label='shortly on GitHub'
							className='flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2'
							href={REPO_URL}
							rel='noopener'
							target='_blank'
						>
							<GitHubMark />
						</a>
					</div>
					<nav aria-label='Footer' className='grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7'>
						{COLUMNS.map(column => (
							<div className='flex flex-col gap-4' key={column.title}>
								<h2 className='font-medium text-sm'>{column.title}</h2>
								<ul className='flex flex-col gap-3'>
									{column.links.map(link => (
										<li key={link.label}>
											<a className={linkClass} href={link.href} {...(link.href.startsWith('http') && { rel: 'noopener', target: '_blank' })}>
												{link.label}
											</a>
										</li>
									))}
								</ul>
							</div>
						))}
					</nav>
				</div>

				<div className='mt-16 flex flex-col gap-4 border-white/10 border-t py-8 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between'>
					<p>© {new Date().getFullYear()} shortly. Open source under the ISC license.</p>
					<p>
						Made by{' '}
						<a className='underline underline-offset-2 transition-colors hover:text-white' href='https://www.sebastianurdanegui.com/' rel='noopener' target='_blank'>
							Sebastian Urdanegui Bisalaya
						</a>
					</p>
				</div>
			</div>
			<p aria-hidden className='pointer-events-none mx-auto -mb-[0.22em] select-none text-center font-semibold text-[clamp(6rem,24vw,22rem)] text-white/[0.06] leading-none tracking-tighter'>
				shortly
			</p>
		</footer>
	);
}
