import { GitHubDark } from '@ridemountainpig/svgl-react';
import { cn } from '~/components/ui/utils/tailwind/cn';

/** GitHub's mark from SVGL, in the white variant for the dark landing. */
export function GitHubMark({ className }: { className?: string }) {
	return <GitHubDark aria-hidden className={cn('size-4', className)} />;
}
