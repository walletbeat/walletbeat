/**
 * Redirects declared in `astro.config.mjs`, normalized to plain
 * source-pathname → target-pathname pairs. The config is imported the same way
 * the build loads it, so tests verify what the site actually declares rather
 * than a copy of the map.
 */
const astroConfig = (await import('../../astro.config.mjs')).default

export const redirects: Record<string, string> = Object.fromEntries(
	Object.entries(astroConfig.redirects ?? {}).map(([source, value]) => [
		source,
		typeof value === 'string' ? value : value.destination,
	]),
)
