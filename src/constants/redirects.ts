/** Declared site redirects. Astro emits the stubs; generation resolves links to the destination. */
export const siteRedirects = {
	'/docs/impact/': '/about/impact/',
	'/docs/social-proof/': '/about/social-proof/',
	'/faq/': '/about/faq/',
} as const
