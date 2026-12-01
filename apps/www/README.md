# www

The shortly landing page: Next.js, Tailwind CSS 4 and GSAP. The product mockups reuse copies of the `apps/web`
components (`src/components/ui`) and its theme tokens, fed with fixed sample data.

```sh
pnpm install                  # from the repository root
pnpm --filter www dev         # http://localhost:3000
pnpm --filter www build
pnpm --filter www lint
pnpm --filter www typecheck
```

Deployment: see "Start project in production" in the root README.
