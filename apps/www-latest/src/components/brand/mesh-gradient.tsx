import { cn } from '~/components/ui/utils/tailwind/cn';

/** Four colors: a base wash and three blooms that blend into it. */
export const MESH_PALETTES = {
	dusk: ['#2b1b4d', '#d16ba5', '#7b5cff', '#f2b5d4'],
	ember: ['#3a1406', '#f28c28', '#e2531a', '#f7c873'],
	moss: ['#1f3a1c', '#9fbf5a', '#4f7d3a', '#dfe9c4'],
	ocean: ['#1d3557', '#8ec5ef', '#4d7cc4', '#e6eef6'],
	sand: ['#5a3b1e', '#e9c58f', '#c77d4a', '#f6ead8'],
	teal: ['#0d3b3a', '#5fd0c4', '#1f8a8a', '#d5f2ee'],
} as const;

export type MeshPalette = keyof typeof MESH_PALETTES;

/** Static film grain: SVG fractal noise, tiled and blended over the gradient. */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/**
 * A still mesh gradient with grain and faint concentric rings, used behind each feature mockup.
 * Nothing moves: the colors are fixed radial blooms over a base wash.
 */
export function MeshGradient({ palette, className }: { palette: MeshPalette; className?: string }) {
	const [base, a, b, c] = MESH_PALETTES[palette];

	return (
		<div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} style={{ backgroundColor: base }}>
			<div
				className='absolute -inset-[20%] blur-3xl'
				style={{
					backgroundImage: [
						`radial-gradient(40% 45% at 18% 22%, ${c} 0%, transparent 70%)`,
						`radial-gradient(45% 50% at 85% 18%, ${a} 0%, transparent 72%)`,
						`radial-gradient(50% 55% at 70% 85%, ${b} 0%, transparent 70%)`,
						`radial-gradient(40% 45% at 15% 88%, ${a} 0%, transparent 70%)`,
						`radial-gradient(35% 40% at 50% 50%, ${c} 0%, transparent 75%)`,
					].join(', '),
				}}
			/>
			<div className='absolute inset-0 opacity-[0.08]' style={{ backgroundImage: 'repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, white 47px, transparent 48px)' }} />
			<div className='absolute inset-0 opacity-40 mix-blend-overlay' style={{ backgroundImage: GRAIN, backgroundSize: '220px 220px' }} />
		</div>
	);
}
