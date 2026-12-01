'use client';

import { Minus, Square, X } from 'lucide-react';
import type { ReactNode } from 'react';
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
						'rounded-full px-4 py-1.5 font-medium text-sm transition-colors focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2',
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

/** A desktop window with the title bar of each platform: macOS buttons on the left, Windows controls on the right, a GNOME header bar on Linux. */
export function OsWindow({ platform, className, children }: { platform: PlatformId; className?: string; children: ReactNode }) {
	return (
		<div
			className={cn(
				'flex flex-col overflow-hidden border border-white/10 bg-[#0a0a0a] shadow-[0_40px_90px_-30px_rgb(0_0_0/0.55)]',
				platform === 'windows' ? 'rounded-lg' : 'rounded-xl',
				className
			)}
		>
			{platform === 'mac' && (
				<div className='flex h-9 shrink-0 items-center gap-2 px-3'>
					<span aria-hidden className='size-3 rounded-full bg-[#ff5f57]' />
					<span aria-hidden className='size-3 rounded-full bg-[#febc2e]' />
					<span aria-hidden className='size-3 rounded-full bg-[#28c840]' />
					<span className='mx-auto font-medium text-white/55 text-xs'>shortly</span>
					<span aria-hidden className='w-[3.25rem]' />
				</div>
			)}
			{platform === 'windows' && (
				<div className='flex h-8 shrink-0 items-center'>
					<span className='flex items-center gap-2 px-3 text-white/70 text-xs'>
						<img alt='' className='size-4' height={16} src='/useshortly-logo.png' width={16} />
						shortly
					</span>
					<span aria-hidden className='ml-auto flex h-full text-white/70'>
						<span className='flex w-11 items-center justify-center'>
							<Minus className='size-3.5' />
						</span>
						<span className='flex w-11 items-center justify-center'>
							<Square className='size-3' />
						</span>
						<span className='flex w-11 items-center justify-center'>
							<X className='size-3.5' />
						</span>
					</span>
				</div>
			)}
			{platform === 'linux' && (
				<div className='relative flex h-11 shrink-0 items-center justify-center border-white/10 border-b bg-white/[0.04]'>
					<span className='font-semibold text-sm text-white/85'>shortly</span>
					<span aria-hidden className='absolute right-2.5 flex size-6 items-center justify-center rounded-full bg-white/10 text-white/80'>
						<X className='size-3.5' />
					</span>
				</div>
			)}
			<div className='relative min-h-0 flex-1'>{children}</div>
		</div>
	);
}
