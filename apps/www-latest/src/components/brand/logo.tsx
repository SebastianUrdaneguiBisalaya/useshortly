import Image from 'next/image';
import { cn } from '~/components/ui/utils/tailwind/cn';

/** The shortly mark and wordmark. */
export function Logo({ className }: { className?: string }) {
	return (
		<span className={cn('flex items-center gap-2 font-primary text-base font-semibold tracking-tight text-white', className)}>
			<Image alt='' className='size-7 object-contain' height={28} priority src='/useshortly-logo.png' width={28} />
			shortly
		</span>
	);
}
