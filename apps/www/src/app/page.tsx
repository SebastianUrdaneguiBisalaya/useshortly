import { DesktopDock } from '~/features/landing/desktop/desktop-dock';
import { Developers } from '~/features/landing/developers';
import { Features } from '~/features/landing/features';
import { FinalCta } from '~/features/landing/final-cta';
import { Footer } from '~/features/landing/footer';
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
				<DesktopDock />
				<FinalCta />
			</main>
			<Footer />
		</>
	);
}
