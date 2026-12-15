import { type CollectionEntry, getCollection } from 'astro:content'

import {
	MARKDOWN_ASTRO_COLLECTIONS,
	type MarkdownAstroCollection,
	markdownPageSlug,
} from '@/constants/rendered-collections'
import type { WBIconEmoji } from '@/styles/wbicons'
import { nonEmptyKeys } from '@/types/utils/non-empty'

type MarkdownAstroCollectionName = keyof typeof MARKDOWN_ASTRO_COLLECTIONS

export type CollectionPage = {
	collection: MarkdownAstroCollectionName
	slug: string
	href: string
	source:
		| { kind: 'markdown'; entry: CollectionEntry<MarkdownAstroCollectionName> }
		| { kind: 'directory' }
		| { kind: 'static' }
	metadata: { title: string; description: string | null }
	/** Compact title used for the page's navigation entry and directory card. */
	shortTitle: string
	icon: WBIconEmoji | null
	/**
	 * Opt-in presence in the site navigation. Markdown pages declare
	 * `isAlwaysVisibleInNavigation` in frontmatter; statically implemented pages declare
	 * it in their collection definition.
	 */
	isAlwaysVisibleInNavigation: boolean
	children: CollectionPage[]
}

export const buildCollectionPages = (
	entries: CollectionEntry<MarkdownAstroCollectionName>[],
	collection: MarkdownAstroCollectionName,
): CollectionPage => {
	const definition: MarkdownAstroCollection = MARKDOWN_ASTRO_COLLECTIONS[collection]
	const entriesBySlug = new Map(entries.map(entry => [markdownPageSlug(entry.id), entry]))
	const staticSlugs = Object.keys(definition.staticPages)

	if (entriesBySlug.size !== entries.length) {
		throw new Error(`Multiple Markdown entries publish at the same URL in /${collection}`)
	}

	const duplicateSlug = staticSlugs.find(slug => entriesBySlug.has(slug))

	if (duplicateSlug !== undefined) {
		throw new Error(`Static page /${collection}/${duplicateSlug}/ also has a Markdown source`)
	}

	const slugs = new Set(
		[...entriesBySlug.keys(), ...staticSlugs].flatMap(slug =>
			slug.split('/').map((_, index, parts) => parts.slice(0, index + 1).join('/')),
		),
	)

	const childrenByParent = Map.groupBy([...slugs], slug =>
		slug.slice(0, Math.max(0, slug.lastIndexOf('/'))),
	)

	const orderOf = (slug: string) =>
		entriesBySlug.get(slug)?.data.order ?? definition.staticPages[slug]?.order ?? Infinity
	const childrenOf = (parent: string): CollectionPage[] =>
		(childrenByParent.get(parent) ?? [])
			.toSorted((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b))
			.map(slug => {
				const entry = entriesBySlug.get(slug) ?? null
				const staticPage = definition.staticPages[slug]
				const title =
					entry?.data.title ??
					slug
						.slice(slug.lastIndexOf('/') + 1)
						.replace(/[-_]/g, ' ')
						.replace(/\b\w/g, c => c.toUpperCase())

				return {
					collection,
					slug,
					href: `/${collection}/${slug}/`,
					source: entry
						? { kind: 'markdown', entry }
						: { kind: staticPage ? 'static' : 'directory' },
					metadata: { title, description: entry?.data.description ?? null },
					shortTitle: entry?.data.shortTitle ?? staticPage?.shortTitle ?? title,
					icon: entry?.data.icon ?? staticPage?.icon ?? null,
					isAlwaysVisibleInNavigation:
						entry?.data.isAlwaysVisibleInNavigation ??
						staticPage?.isAlwaysVisibleInNavigation ??
						false,
					children: childrenOf(slug),
				}
			})

	return {
		collection,
		slug: '',
		href: `/${collection}/`,
		source: { kind: 'directory' },
		metadata: { title: definition.indexTitle, description: definition.indexDescription },
		shortTitle: definition.indexTitle,
		icon: definition.icon,
		isAlwaysVisibleInNavigation: false,
		children: childrenOf(''),
	}
}

export const collectionPages = await Promise.all(
	nonEmptyKeys(MARKDOWN_ASTRO_COLLECTIONS).map(async name =>
		buildCollectionPages(await getCollection(name), name),
	),
)

/**
 * Presence in the navigation below a collection root: a page is shown when it
 * declares `isAlwaysVisibleInNavigation`, is the current page or one of its ancestors,
 * or has a shown descendant, so subtrees without any such page are pruned.
 */
export const isVisibleInNavigation = (page: CollectionPage, currentHref: string): boolean =>
	page.isAlwaysVisibleInNavigation ||
	currentHref.startsWith(page.href) ||
	page.children.some(child => isVisibleInNavigation(child, currentHref))

export const flattenCollectionPages = (page: CollectionPage): CollectionPage[] => [
	page,
	...page.children.flatMap(flattenCollectionPages),
]
