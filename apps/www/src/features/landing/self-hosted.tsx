'use client';

import { useRef } from 'react';
import { useGsap } from '~/lib/gsap';

const FACTS = [
	{
		body: 'Links, users and clicks live in a SQLite file inside a Docker volume. Back it up by copying the file, or sync it to Turso Cloud.',
		title: 'Your data is one file',
	},
	{
		body: 'Short links answer with a 302, not a 301, so browsers never cache the jump and every click reaches your server.',
		title: 'Every click is counted',
	},
	{
		body: 'Link previews from Slack, LinkedIn or WhatsApp are redirected without counting. Links with a click limit ask for one more click, so mail scanners cannot use them up.',
		title: 'Bots don’t count',
	},
	{
		body: 'A server with Docker, a Redis database for the redirect cache and a Resend account for email. No database server to run.',
		title: 'What you need',
	},
] as const;

export function SelfHosted() {
	const ref = useRef<HTMLElement>(null);

	useGsap(ref, ({ gsap }) => {
		gsap.from('[data-self="heading"] > *', {
			autoAlpha: 0,
			duration: 0.9,
			ease: 'power3.out',
			filter: 'blur(8px)',
			scrollTrigger: { start: 'top 80%', trigger: '[data-self="heading"]' },
			stagger: 0.1,
			y: 24,
		});
		gsap.from('[data-self="fact"]', { autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { start: 'top 85%', trigger: '[data-self="facts"]' }, stagger: 0.1, y: 16 });
	});

	return (
		<section aria-labelledby='self-hosted-title' className='bg-[#ebebeb] py-24 text-[#0a0a0a] md:py-32' id='self-hosted' ref={ref}>
			<div className='mx-auto max-w-7xl px-5 md:px-8'>
				<div className='max-w-2xl' data-self='heading'>
					<h2 className='font-medium text-4xl leading-[1.08] tracking-tight md:text-5xl' data-animate id='self-hosted-title'>
						Runs on your server.
					</h2>
					<p className='mt-4 text-base text-black/60 leading-relaxed md:text-lg' data-animate>
						One container and a SQLite file. Your links and your visitors’ clicks never leave your infrastructure.
					</p>
				</div>

				<dl className='mt-14 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4' data-self='facts'>
					{FACTS.map(fact => (
						<div className='flex flex-col gap-2 border-black/10 border-t pt-4' data-animate data-self='fact' key={fact.title}>
							<dt className='font-medium text-base'>{fact.title}</dt>
							<dd className='text-black/60 text-sm leading-relaxed'>{fact.body}</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}
