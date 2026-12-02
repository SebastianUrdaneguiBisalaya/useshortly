'use client';

import { cn } from '~/components/ui/utils/tailwind/cn';

export const PLATFORMS = [
	{ command: 'pnpm --filter desktop dist:mac', id: 'mac', name: 'macOS' },
	{ command: 'pnpm --filter desktop dist:win', id: 'windows', name: 'Windows' },
	{ command: 'pnpm --filter desktop dist:linux', id: 'linux', name: 'Linux' },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]['id'];

/** The build steps from the repository root for one platform. */
export function BuildCommands({ platform, className }: { platform: PlatformId; className?: string }) {
	const command = PLATFORMS.find(item => item.id === platform)?.command;
	return (
		<pre className={cn('overflow-x-auto rounded-xl bg-[#0a0a0a] p-5 font-secondary text-[0.8rem] text-white leading-7 ring-1 ring-black/10 md:text-sm', className)}>
			<code>
				<span className='block'>
					<span className='select-none text-emerald-400/90'>$ </span>pnpm install
				</span>
				<span className='block'>
					<span className='select-none text-emerald-400/90'>$ </span>
					{command}
				</span>
				<span className='block text-white/45'># the app is written to apps/desktop/release</span>
			</code>
		</pre>
	);
}

/** Segmented control to pick the platform whose window and command are shown. */
export function PlatformPicker({ value, onChange, className }: { value: PlatformId; onChange: (value: PlatformId) => void; className?: string }) {
	return (
		<div aria-label='Platform' className={cn('inline-flex rounded-full bg-black/5 p-1', className)} role='radiogroup'>
			{PLATFORMS.map(platform => (
				<button
					aria-checked={platform.id === value}
					className={cn(
						'cursor-pointer rounded-full px-4 py-1.5 font-medium text-sm transition-colors focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2',
						platform.id === value ? 'bg-white text-black shadow-sm' : 'text-black/55 hover:text-black'
					)}
					key={platform.id}
					onClick={() => onChange(platform.id)}
					role='radio'
					type='button'
				>
					{platform.name}
				</button>
			))}
		</div>
	);
}
