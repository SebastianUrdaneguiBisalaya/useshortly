import { Hero } from '~/features/landing/hero';
import { Navbar } from '~/features/landing/navbar';

export default function LandingPage() {
	return (
		<>
			<Navbar />
			<main>
				<Hero />
			</main>
		</>
	);
}
