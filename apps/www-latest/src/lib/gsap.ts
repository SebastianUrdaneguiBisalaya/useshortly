'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type DependencyList, type RefObject, useEffect, useLayoutEffect } from 'react';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Runs GSAP code scoped to `scope` and reverts every tween and ScrollTrigger it made on unmount.
 * The callback only runs when the visitor has not asked for reduced motion, so content is always visible without it.
 */
export function useGsap(scope: RefObject<HTMLElement | null>, setup: (context: { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger }) => void, deps: DependencyList = []) {
	useIsomorphicLayoutEffect(() => {
		if (!scope.current) return;
		const media = gsap.matchMedia(scope.current);
		const root = scope.current;
		media.add('(prefers-reduced-motion: no-preference)', () => {
			// Elements marked data-animate start hidden in CSS so they never flash before their entrance; show them right before animating.
			const marked = [root, ...root.querySelectorAll('[data-animate]')].filter(element => element.hasAttribute('data-animate'));
			gsap.set(marked, { visibility: 'visible' });
			setup({ gsap, ScrollTrigger });
		});
		return () => media.revert();
	}, deps);
}

export { gsap };
