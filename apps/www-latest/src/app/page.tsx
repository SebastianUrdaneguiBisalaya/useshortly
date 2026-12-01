import { DesktopDock } from '~/features/landing/desktop/desktop-dock';
import { DesktopWindows } from '~/features/landing/desktop/desktop-windows';
import { Developers } from '~/features/landing/developers';
import { Features } from '~/features/landing/features';
import { Hero } from '~/features/landing/hero';
import { Navbar } from '~/features/landing/navbar';
import { SelfHosted } from '~/features/landing/self-hosted';

export default function LandingPage() {
	return (
		<>
			<Navbar />
			<main>
				<Hero />
				<Features />
				<Developers />
				<SelfHosted />
				{/* Two options for the desktop section, to compare; keep one. */}
				<DesktopWindows />
				<DesktopDock />
			</main>
		</>
	);
}
