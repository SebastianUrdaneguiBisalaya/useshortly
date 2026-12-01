'use client';

import { useRef } from 'react';
import { useGsap } from '~/lib/gsap';
import { REPO_URL } from '~/lib/site';

/** The production steps of the README, in order, with the output that tells you it worked. */
const SESSION = [
	{ kind: 'command', text: `git clone ${REPO_URL}.git` },
	{ kind: 'command', text: 'cd useshortly' },
	{ kind: 'command', text: 'cp .env.example .env' },
	{ kind: 'command', text: './scripts/deploy.prod.sh' },
	{ kind: 'command', text: 'docker compose logs -f app' },
	{ kind: 'output', text: 'Http server listening on :8080' },
	{ kind: 'command', text: 'curl -s localhost:8080/health' },
	{ kind: 'output', text: 'OK' },
] as const;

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

		// The terminal plays the deploy: each command is typed character by character, and its output appears after it.
		gsap.set('[data-self="line"]', { autoAlpha: 0 });
		const session = gsap.timeline({ scrollTrigger: { start: 'top 75%', trigger: '[data-self="terminal"]' } });
		session.from('[data-self="terminal"]', { autoAlpha: 0, duration: 0.8, ease: 'power3.out', y: 16 });
		for (const line of gsap.utils.toArray<HTMLElement>('[data-self="line"]')) {
			const text = line.querySelector<HTMLElement>('[data-self="text"]');
			if (!text) continue;
			session.set(line, { autoAlpha: 1 });
			if (line.dataset.kind === 'command') {
				const characters = text.textContent?.length ?? 1;
				session.fromTo(text, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: Math.min(1.4, characters * 0.035), ease: `steps(${characters})` }, '+=0.25');
			} else {
				session.from(text, { autoAlpha: 0, duration: 0.3 }, '+=0.35');
			}
		}
		session.to('[data-self="cursor"]', { autoAlpha: 1, duration: 0 });
	});

	return (
		<section aria-labelledby='self-hosted-title' className='bg-[#ebebeb] py-24 text-[#0a0a0a] md:py-32' id='self-hosted' ref={ref}>
			<div className='mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-10'>
				<div className='flex flex-col lg:col-span-5'>
					<div data-self='heading'>
						<h2 className='font-medium text-4xl leading-[1.08] tracking-tight md:text-5xl' data-animate id='self-hosted-title'>
							Runs on your server.
						</h2>
						<p className='mt-4 max-w-md text-base text-black/60 leading-relaxed md:text-lg' data-animate>
							One container and a SQLite file. Your links and your visitors’ clicks never leave your infrastructure.
						</p>
					</div>

					<dl className='mt-12 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2' data-self='facts'>
						{FACTS.map(fact => (
							<div className='flex flex-col gap-2 border-black/10 border-t pt-4' data-animate data-self='fact' key={fact.title}>
								<dt className='font-medium text-base'>{fact.title}</dt>
								<dd className='text-black/60 text-sm leading-relaxed'>{fact.body}</dd>
							</div>
						))}
					</dl>
				</div>

				<figure className='lg:col-span-7 lg:self-center' data-animate data-self='terminal'>
					<div className='overflow-hidden rounded-2xl bg-[#0a0a0a] shadow-[0_40px_100px_-30px_rgb(0_0_0/0.45)] ring-1 ring-black/10'>
						<div className='flex h-10 items-center gap-2 border-white/10 border-b px-4'>
							<span aria-hidden className='size-2.5 rounded-full bg-[#ff5f57]' />
							<span aria-hidden className='size-2.5 rounded-full bg-[#febc2e]' />
							<span aria-hidden className='size-2.5 rounded-full bg-[#28c840]' />
							<span className='mx-auto font-secondary text-[0.7rem] text-white/40'>deploy@your-server: ~</span>
							<span aria-hidden className='w-[3.25rem]' />
						</div>
						<pre className='overflow-x-auto p-5 font-secondary text-[0.8rem] leading-7 md:p-6 md:text-sm'>
							<code>
								{SESSION.map(line => (
									<span className='block whitespace-pre' data-animate data-kind={line.kind} data-self='line' key={line.text}>
										{line.kind === 'command' && <span className='select-none text-emerald-400/90'>$ </span>}
										<span className={line.kind === 'command' ? 'inline-block text-white' : 'inline-block text-white/45'} data-self='text'>
											{line.text}
										</span>
									</span>
								))}
								<span aria-hidden className='invisible inline-block h-4 w-2 translate-y-0.5 animate-caret-blink bg-white/70' data-self='cursor' />
							</code>
						</pre>
					</div>
					<figcaption className='mt-4 text-black/50 text-sm'>
						The same steps as the README: clone, configure, deploy, check. Run the script again to upgrade; it never removes your data volume.
					</figcaption>
				</figure>
			</div>
		</section>
	);
}
