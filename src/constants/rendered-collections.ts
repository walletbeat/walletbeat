import type { WBIconEmoji } from '@/styles/wbicons'

/**
 * Single source of truth for markdown content collections that are rendered as
 * site pages. Each entry records where the source markdown lives in the
 * repository; collection names determine the public URL prefixes.
 */

/**
 * Presentation metadata of a page in a collection. Markdown pages carry it in
 * frontmatter; statically implemented pages carry it in their collection
 * definition.
 */
export type ContentPagePresentation = {
	shortTitle: string | null
	icon: WBIconEmoji | null
	order: number | null
	isAlwaysVisibleInNavigation: boolean
}

export type MarkdownAstroCollection = {
	/**
	 * Repo-root-relative directory holding the source markdown files.
	 */
	repoDir: `/${string}`

	/** Title and description of the collection's root index page. */
	indexTitle: string
	indexDescription: string | null
	icon: WBIconEmoji

	/**
	 * Statically implemented pages belonging to the collection, keyed by slug.
	 * `isAlwaysVisibleInNavigation` opts a page into the site navigation.
	 */
	staticPages: Readonly<Record<string, ContentPagePresentation>>
}

export const MARKDOWN_ASTRO_COLLECTIONS = {
	about: {
		repoDir: '/src/content/about',
		indexTitle: 'About',
		indexDescription: null,
		icon: 'ℹ️',
		staticPages: {
			faq: {
				shortTitle: 'FAQ',
				icon: '❔',
				order: 2,
				isAlwaysVisibleInNavigation: true,
			},
		},
	},
	docs: {
		repoDir: '/resources/docs',
		indexTitle: 'Documentation',
		indexDescription: 'Walletbeat documentation and guides',
		icon: '🎓',
		staticPages: {},
	},
	governance: {
		repoDir: '/governance',
		indexTitle: 'Governance',
		indexDescription: 'Walletbeat governance documents and decisions',
		icon: '📜',
		staticPages: {},
	},
} as const satisfies Record<string, MarkdownAstroCollection>

/** Nested Markdown entries publish at their containing directory; root entries publish at their basename. */
export const markdownPageSlug = (id: string) => {
	const separator = id.lastIndexOf('/')

	return separator === -1 ? id : id.slice(0, separator)
}

interface PathMapping {
	repoPrefix: `/${string}/`
	urlPrefix: `/${string}/` | '/'
	/**
	 * How the mapped source tree is published:
	 * - `collection`: Markdown entries become pages, directories with Markdown
	 *   descendants become index routes, other files with extensions are
	 *   served as assets.
	 * - `public`: files are served verbatim; directories are not routes.
	 * - `pages`: only routes derived from the tree exist; implementation
	 *   source files themselves are not served.
	 */
	kind: 'collection' | 'public' | 'pages'
}

/**
 * Ordered path mappings used when rewriting repo-relative URLs to published
 * site URLs. Mappings are matched longest-prefix-first.
 */
export const URL_REWRITE_MAPPINGS = (
	[
		...Object.entries(MARKDOWN_ASTRO_COLLECTIONS).map(
			([name, collection]) =>
				({
					repoPrefix: `${collection.repoDir}/`,
					urlPrefix: `/${name}/`,
					kind: 'collection',
				}) as const satisfies PathMapping,
		),
		{ repoPrefix: '/public/', urlPrefix: '/', kind: 'public' },
		{ repoPrefix: '/src/pages/', urlPrefix: '/', kind: 'pages' },
	] as const satisfies readonly PathMapping[]
).toSorted((a, b) => b.repoPrefix.length - a.repoPrefix.length)

/**
 * File extensions that are not served on the site.
 * Rewritten to repository URLs when links to them are rendered on the site.
 *
 * Extensions are lower-case and include the leading dot (e.g. `.sh`).
 */
export const NON_SERVED_EXTENSIONS: ReadonlySet<`.${string}`> = new Set(['.sh'])
