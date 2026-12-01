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

## SEO and link previews

Set `NEXT_PUBLIC_SITE_URL` to the public origin (for example `https://shortly.example.com`, no trailing slash) in
production. It builds the absolute URLs of the canonical link, `sitemap.xml`, `robots.txt` and the Open Graph image, which
WhatsApp, LinkedIn, Facebook, Instagram and X need to draw the link preview. On Vercel the production domain is used when
it is missing; elsewhere it falls back to `http://localhost:3000`.

- `src/app/opengraph-image.tsx` / `twitter-image.tsx`: the 1200x630 preview card, generated at build time
  (`src/lib/social-image.tsx`).
- `src/app/icon.png` / `apple-icon.png`: favicon and Apple touch icon.
- `src/app/manifest.ts`, `robots.ts`, `sitemap.ts`: web manifest, robots.txt and sitemap.xml.
- Keywords, title and description live in `src/lib/site.ts`; JSON-LD structured data in `src/app/page.tsx`.

After deploying, refresh a cached preview with the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
or the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).
