'use client';

import { useRef } from 'react';
import { cn } from '~/components/ui/utils/tailwind/cn';
import { useGsap } from '~/lib/gsap';

const CELL = 38;
const SQUARE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${CELL}' height='${CELL}'%3E%3Crect x='6.5' y='6.5' width='25' height='25' rx='6' fill='none' stroke='white' stroke-opacity='0.07'/%3E%3C/svg%3E")`;

/** Cells that light up now and then, as [column, row]; column 0 is the cell just right of the center line. */
const GLOWS = [
	[-14, 3],
	[-11, 7],
	[-8, 2],
	[-13, 10],
	[7, 4],
	[10, 8],
	[13, 2],
	[8, 11],
] as const;

/**
 * A grid of rounded squares that frames the hero on both sides and fades out toward the center and the bottom,
 * with a few cells that slowly light up.
 */
export function SquareGrid({ className }: { className?: string }) {
	const ref = useRef<HTMLDivElement>(null);

	useGsap(ref, ({ gsap }) => {
		gsap.utils.toArray<HTMLElement>('[data-glow]').forEach((glow, index) => {
			gsap.fromTo(glow, { autoAlpha: 0 }, { autoAlpha: 1, delay: index * 0.9, duration: 2.4, ease: 'sine.inOut', repeat: -1, repeatDelay: 3, yoyo: true });
		});
	});

	return (
		<div
			aria-hidden
			className={cn('pointer-events-none', className)}
			ref={ref}
			style={{
				maskComposite: 'intersect',
				maskImage: 'linear-gradient(to right, black, transparent 38%, transparent 62%, black), linear-gradient(to bottom, black 40%, transparent)',
				WebkitMaskComposite: 'source-in',
				WebkitMaskImage: 'linear-gradient(to right, black, transparent 38%, transparent 62%, black), linear-gradient(to bottom, black 40%, transparent)',
			}}
		>
			<div className='absolute inset-0' style={{ backgroundImage: SQUARE, backgroundPosition: 'center top', backgroundSize: `${CELL}px ${CELL}px` }} />
			{GLOWS.map(([column, row]) => (
				<span
					className='invisible absolute rounded-md border border-sky-300/30 bg-sky-400/10 shadow-[0_0_24px_rgb(56_160_255/0.35)]'
					data-glow
					key={`${column}-${row}`}
					style={{
						height: 25,
						top: row * CELL + 6.5,
						width: 25,
						left: `calc(50% - ${CELL / 2}px + ${column * CELL + 6.5}px)`,
					}}
				/>
			))}
		</div>
	);
}
