import { Developers } from '~/features/landing/developers';
import { Features } from '~/features/landing/features';
import { Hero } from '~/features/landing/hero';
import { Navbar } from '~/features/landing/navbar';

export default function LandingPage() {
	return (
		<>
			<Navbar />
			<main>
				<Hero />
				<Features />
				<Developers />
			</main>
		</>
	);
}
