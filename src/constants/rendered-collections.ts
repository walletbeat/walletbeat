import type { WBIconEmoji } from '@/styles/wbicons'

/**
 * Single source of truth for markdown content collections that are rendered as
 * site pages. Each entry records where the source markdown lives in the
 * repository; collection names determine the public URL prefixes.
 */

/**
 * Presentation metadata of a statically implemented page that belongs to a
 * collection but has no Markdown source file (e.g. an `.astro` page under
 * `src/pages`). Markdown pages carry this metadata in their frontmatter instead.
 */
type StaticPagePresentation = {
	shortTitle?: string
	icon?: WBIconEmoji
	order?: number
	isVisibleInNavigation?: boolean
}

export type MarkdownAstroCollection = {
	/**
	 * Repo-root-relative directory holding the source markdown files.
	 */
	repoDir: `/${string}`

	/** Title and description of the collection's root index page. */
	indexTitle: string
	indexDescription?: string
	icon?: WBIconEmoji

	/**
	 * Statically implemented pages belonging to the collection, keyed by slug.
	 * `isVisibleInNavigation` opts a page into the site navigation.
	 */
	staticPages?: Readonly<Record<string, StaticPagePresentation>>
}

export const MARKDOWN_ASTRO_COLLECTIONS = {
	about: {
		repoDir: '/src/content/about',
		indexTitle: 'About',
		icon: 'ℹ️',
		staticPages: {
			faq: {
				shortTitle: 'FAQ',
				icon: '❔',
				order: 2,
				isVisibleInNavigation: true,
			},
		},
	},
	docs: {
		repoDir: '/resources/docs',
		indexTitle: 'Documentation',
		indexDescription: 'Walletbeat documentation and guides',
		icon: '🎓',
	},
	governance: {
		repoDir: '/governance',
		indexTitle: 'Governance',
		indexDescription: 'Walletbeat governance documents and decisions',
		icon: '📜',
	},
} as const satisfies Record<string, MarkdownAstroCollection>

/** The last component of a nested Markdown entry is its source filename. */
export const markdownPageSlug = (id: string) => {
	const separator = id.lastIndexOf('/')

	return separator === -1 ? id : id.slice(0, separator)
}

interface PathMapping {
	repoPrefix: `/${string}/`
	urlPrefix: `/${string}/` | '/'
	stripFilename: boolean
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
					stripFilename: true,
					kind: 'collection',
				}) as const satisfies PathMapping,
		),
		{ repoPrefix: '/public/', urlPrefix: '/', stripFilename: false, kind: 'public' },
		{ repoPrefix: '/src/pages/', urlPrefix: '/', stripFilename: true, kind: 'pages' },
	] as const satisfies readonly PathMapping[]
).toSorted((a, b) => b.repoPrefix.length - a.repoPrefix.length)

/**
 * File extensions that are not served on the site.
 * Rewritten to repository URLs when links to them are rendered on the site.
 *
 * Extensions are lower-case and include the leading dot (e.g. `.sh`).
 */
export const NON_SERVED_EXTENSIONS: ReadonlySet<`.${string}`> = new Set(['.sh'])

/**
 * Repo-relative directories whose Markdown documents are immutable records of
 * externally submitted, received or decided material (grant applications,
 * meeting minutes). Their text is never edited to track repository or site
 * changes; links inside them are corrected at generation time instead.
 */
export const FROZEN_MARKDOWN_DIRS: ReadonlyArray<string> = [
	'governance/grants',
	'governance/minutes',
]
