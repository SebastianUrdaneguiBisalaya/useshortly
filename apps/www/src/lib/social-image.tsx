import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE } from '~/lib/site';

/** 1200x630 is the size WhatsApp, LinkedIn, Facebook, X and Slack all crop well for a large link preview. */
export const SOCIAL_IMAGE_SIZE = { height: 630, width: 1200 } as const;

export const SOCIAL_IMAGE_ALT = `${SITE.name}: ${SITE.tagline} Open source, self-hosted URL shortener.`;

/** The link preview card: the shortly mascot on the left, the tagline on the right, over the landing's black and blue glow. */
export async function renderSocialImage(): Promise<ImageResponse> {
	const logo = await readFile(join(process.cwd(), 'public/useshortly-logo.png'));
	const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

	return new ImageResponse(
		<div
			style={{
				alignItems: 'center',
				backgroundColor: '#000000',
				backgroundImage: 'radial-gradient(circle at 25% 55%, rgba(56,160,255,0.35), rgba(0,0,0,0) 60%)',
				color: '#ffffff',
				display: 'flex',
				height: '100%',
				padding: '0 80px',
				width: '100%',
			}}
		>
			{/* biome-ignore lint/performance/noImgElement: ImageResponse (Satori) only renders plain <img>. */}
			<img alt='' height={400} src={logoSrc} width={400} />
			<div style={{ display: 'flex', flexDirection: 'column', marginLeft: 48 }}>
				<div style={{ color: '#38a0ff', display: 'flex', fontSize: 40, fontWeight: 600, letterSpacing: -1 }}>{SITE.name}</div>
				<div style={{ display: 'flex', flexDirection: 'column', fontSize: 68, fontWeight: 600, letterSpacing: -2, lineHeight: 1.05, marginTop: 16 }}>
					<span>Short links you own.</span>
					<span style={{ color: 'rgba(255,255,255,0.5)' }}>Every click, measured.</span>
				</div>
				<div style={{ color: 'rgba(255,255,255,0.64)', display: 'flex', fontSize: 28, marginTop: 28 }}>Open source · Self-hosted · QR codes · Analytics</div>
			</div>
		</div>,
		SOCIAL_IMAGE_SIZE,
	);
}
