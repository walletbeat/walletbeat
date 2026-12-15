import { readdirSync, readFileSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'

import { parseFrontmatter } from 'astro/markdown'
import { type HastNode, htmlToHast } from 'satteri'
import { describe, expect, it } from 'vitest'

import {
	type ContentPagePresentation,
	MARKDOWN_ASTRO_COLLECTIONS,
	type MarkdownAstroCollection,
	NON_SERVED_EXTENSIONS,
} from '@/constants/rendered-collections'
import { docSchema } from '@/content.config'
import { wbIconIDsByEmoji } from '@/styles/wbicons'
import { assertStringHasPrefix } from '@/types/utils/text'
import { crawlRepositoryIndex, getRepositoryRoot } from '@/utils/codebase'
import { rewriteUrl } from '@/utils/satteri-url-rewrite-plugin'

import { type Element, elements, sitemapUrls } from './hast-utils'
import { redirects } from './redirects-map'

const repo = getRepositoryRoot()
const dist = process.env.DIST_DIR ?? join(repo, 'dist')
const COLLECTIONS = Object.entries<MarkdownAstroCollection>(MARKDOWN_ASTRO_COLLECTIONS)
const COLLECTION_ROOTS = COLLECTIONS.map(([name]) => `/${name}/`)
const repositoryIndex = await crawlRepositoryIndex()

const pagePresentation = new Map<string, ContentPagePresentation>()

const directElements = (node: Element, tag: string) =>
	node.children.filter(
		(child): child is Element => child.type === 'element' && child.tagName === tag,
	)

const elementsWithParent = (
	node: HastNode,
	tag: string,
	parent: Element | null = null,
): { node: Element; parent: Element | null }[] => [
	...(node.type === 'element' && node.tagName === tag ? [{ node, parent }] : []),
	...(node.type === 'element' || node.type === 'root'
		? node.children.flatMap(child =>
				elementsWithParent(child, tag, node.type === 'element' ? node : parent),
			)
		: []),
]

const one = (nodes: Element[], context: string) => {
	expect(nodes, context).toHaveLength(1)

	return nodes[0]
}

const text = (node: HastNode): string =>
	node.type === 'text'
		? node.value
		: node.type === 'element' || node.type === 'root'
			? node.children.map(text).join('')
			: ''

const pageTitle = (main: Element, route: string) =>
	text(one(elements(one(directElements(main, 'header'), route), 'h1'), route)).trim()

const page = (route: string) => htmlToHast(readFileSync(join(dist, route, 'index.html'), 'utf8'))

const linkDestinations = (node: HastNode) =>
	elements(node, 'a').flatMap(link =>
		typeof link.properties.href === 'string' ? [link.properties.href] : [],
	)

const authored = COLLECTIONS.flatMap(([name, { repoDir }]) => {
	const sourceRoot = join(repo, repoDir)

	return readdirSync(sourceRoot, { recursive: true, withFileTypes: true })
		.filter(file => file.isFile() && file.name.endsWith('.md'))
		.map(file => {
			const source = join(file.parentPath, file.name)
			const path = relative(sourceRoot, source).split(sep).join('/')
			const directory = posix.dirname(path)
			// Nested documents own their directory URL; files in the collection root own their basename.
			const route = `/${name}/${directory === '.' ? posix.basename(path, '.md') : directory}/`
			const presentation = docSchema.parse(
				parseFrontmatter(readFileSync(source, 'utf8')).frontmatter,
			)

			pagePresentation.set(route, {
				shortTitle: presentation.shortTitle,
				icon: presentation.icon,
				order: presentation.order,
				isAlwaysVisibleInNavigation: presentation.isAlwaysVisibleInNavigation,
			})

			return {
				source: '/' + relative(repo, source).split(sep).join('/'),
				route,
				title: presentation.title,
			}
		})
})

for (const [name, collection] of COLLECTIONS) {
	for (const [slug, staticPage] of Object.entries(collection.staticPages)) {
		pagePresentation.set(`/${name}/${slug}/`, staticPage)
	}
}

const staticRoutes = new Set(
	COLLECTIONS.flatMap(([name, collection]) =>
		Object.keys(collection.staticPages).map(slug => `/${name}/${slug}/`),
	),
)
const leafRoutes = new Set([...authored.map(entry => entry.route), ...staticRoutes])
const collectionRoutes = new Set([
	...COLLECTION_ROOTS,
	...Array.from(leafRoutes).flatMap(route =>
		route
			.split('/')
			.filter(Boolean)
			.map((_, index, segments) => '/' + segments.slice(0, index + 1).join('/') + '/'),
	),
])

describe('rendered content collections', () => {
	it('renders each authored Markdown document once at its public URL', () => {
		expect(authored.length).toBeGreaterThan(0)
		expect(new Set(authored.map(entry => entry.route)).size).toBe(authored.length)

		expect(
			COLLECTION_ROOTS.flatMap(prefix =>
				readdirSync(join(dist, prefix), { recursive: true, withFileTypes: true })
					.filter(file => file.isFile() && file.name === 'index.html')
					.map(file => '/' + relative(dist, file.parentPath).split(sep).join('/') + '/'),
			).sort(),
		).toEqual(
			[
				...collectionRoutes,
				...Object.keys(redirects).filter(route =>
					COLLECTION_ROOTS.some(prefix => route.startsWith(prefix)),
				),
			].sort(),
		)

		for (const { source, route, title } of authored) {
			expect(rewriteUrl(source, '/', repositoryIndex), source).toEqual({
				url: route,
				matched: true,
			})
			const main = one(elements(page(route), 'main'), route)

			expect(pageTitle(main, route), route).toBe(title)
			expect(text(one(elements(main, 'article'), route)).trim(), route).not.toBe('')
		}
	})

	it('marks generated Markdown code blocks and tables with explicit CSS owners', () => {
		let codeBlockCount = 0
		let tableCount = 0

		for (const { route } of authored) {
			const article = one(elements(one(elements(page(route), 'main'), route), 'article'), route)

			for (const { node: pre } of elementsWithParent(article, 'pre')) {
				expect(directElements(pre, 'code'), route).toHaveLength(1)
				expect(pre.properties.dataCard, route).toBe('secondary padding-3')
				expect(pre.properties.dataCodeBlock, route).toBe('')
				codeBlockCount++
			}

			for (const { node: table, parent } of elementsWithParent(article, 'table')) {
				expect(table.properties.dataTable, route).toBe('')
				expect(parent?.tagName, route).toBe('div')
				expect(parent?.properties.dataScrollContainer, route).toBe('inline')
				expect(parent?.properties.tabIndex, route).toBe(0)
				expect(parent?.properties.role, route).toBe('region')
				expect(parent?.properties.ariaLabel, route).toBe('Scrollable table')
				tableCount++
			}
		}

		expect(codeBlockCount).toBeGreaterThan(0)
		expect(tableCount).toBeGreaterThan(0)
	})

	it('serves each collection asset at its source-relative URL', () => {
		for (const [name, { repoDir }] of COLLECTIONS) {
			const sourceRoot = join(repo, repoDir)

			for (const file of readdirSync(sourceRoot, { recursive: true, withFileTypes: true }).filter(
				file => file.isFile(),
			)) {
				const extension = posix.extname(file.name).toLowerCase()

				if (
					!extension ||
					extension === '.md' ||
					NON_SERVED_EXTENSIONS.has(assertStringHasPrefix(extension, '.'))
				) {
					continue
				}

				const source = join(file.parentPath, file.name)
				const destination = join(dist, name, relative(sourceRoot, source))

				expect(readFileSync(destination).equals(readFileSync(source)), destination).toBe(true)
			}
		}
	})

	it('lists all immediate child pages in directory indexes', () => {
		for (const route of collectionRoutes) {
			if (leafRoutes.has(route)) {
				continue
			}

			const links = elements(
				one(elements(one(elements(page(route), 'main'), route), 'ul'), route),
				'li',
			).map(card => one(elements(card, 'a'), route))

			expect(
				links.map(link => String(link.properties.href)),
				route,
			).toEqual(
				Array.from(collectionRoutes)
					.filter(child => child !== route && posix.dirname(child.slice(0, -1)) + '/' === route)
					.sort(
						(a, b) =>
							(pagePresentation.get(a)?.order ?? Infinity) -
								(pagePresentation.get(b)?.order ?? Infinity) || a.localeCompare(b),
					),
			)

			for (const link of links) {
				const child = String(link.properties.href)

				expect(text(one(elements(link, 'h2'), child)).trim(), child).toBe(
					pagePresentation.get(child)?.shortTitle ??
						pageTitle(one(elements(page(child), 'main'), child), child),
				)
			}
		}
	})

	const siteNavigationAt = (route: string) =>
		one(
			elements(page(route), 'nav').filter(node => node.properties.id === 'nav'),
			`Site navigation on ${route}`,
		)
	const withAncestors = (route: string) =>
		Array.from(collectionRoutes).filter(ancestor => route.startsWith(ancestor))
	// Collection roots are always shown. Below them, a route is shown when its
	// frontmatter or static definition sets `isAlwaysVisibleInNavigation`, or it is the
	// current page; ancestors of any shown route are shown too.
	const optedInRoutes = Array.from(pagePresentation)
		.filter(([, presentation]) => presentation.isAlwaysVisibleInNavigation)
		.map(([route]) => route)
	const routesShownAt = (route: string) =>
		new Set([...COLLECTION_ROOTS, ...[...optedInRoutes, route].flatMap(withAncestors)])

	it('shows the roots, opted-in pages, and the current page with its ancestors in the navigation', () => {
		for (const route of collectionRoutes) {
			expect(
				linkDestinations(siteNavigationAt(route))
					.filter(href => COLLECTION_ROOTS.some(prefix => href.startsWith(prefix)))
					.sort(),
				route,
			).toEqual(Array.from(routesShownAt(route)).sort())
		}
	})

	it('renders the icon of every collection link in the navigation', () => {
		const nav = siteNavigationAt('/')

		for (const route of routesShownAt('/')) {
			const emoji =
				pagePresentation.get(route)?.icon ??
				COLLECTIONS.find(([name]) => route === `/${name}/`)?.[1].icon

			if (emoji === undefined) {
				continue
			}

			const link = one(
				elements(nav, 'a').filter(node => node.properties.href === route),
				route,
			)

			expect(
				elements(link, 'span').flatMap(node =>
					typeof node.properties.dataIcon === 'string' ? node.properties.dataIcon.split(' ') : [],
				),
				`${route} renders the icon of ${emoji}`,
			).toContain(wbIconIDsByEmoji.get(emoji))
		}
	})

	const disclosuresAt = (route: string) => {
		const disclosures = elements(one(elements(page(route), 'main'), route), 'details')

		expect(disclosures.length, route).toBeGreaterThan(0)

		return disclosures
	}

	it.each(['/about/faq/', '/news/', '/wallet-eips/'])(
		'uses native disclosure headings on %s',
		route => {
			for (const disclosure of disclosuresAt(route)) {
				expect(
					text(
						one(elements(one(directElements(disclosure, 'summary'), route), 'h2'), route),
					).trim(),
					route,
				).not.toBe('')

				for (const section of elements(disclosure, 'section')) {
					expect(directElements(section, 'h3'), route).toHaveLength(1)
				}
			}
		},
	)

	it('renders FAQ answers without client hydration', () => {
		for (const disclosure of disclosuresAt('/about/faq/')) {
			const answer = one(directElements(disclosure, 'div'), 'FAQ answer')

			expect(text(answer).trim()).not.toBe('')
			expect(elements(answer, 'astro-island')).toHaveLength(0)
		}
	})

	it.each([
		{ route: '/news/', required: ['Impact'] },
		{
			route: '/wallet-eips/',
			required: ['Summary', 'Why it matters for wallets', 'Implemented by'],
		},
	])('uses section headings on $route', ({ route, required }) => {
		for (const disclosure of disclosuresAt(route)) {
			for (const title of required) {
				expect(
					elements(disclosure, 'h3').filter(node => text(node).trim() === title),
					route,
				).toHaveLength(1)
			}
		}
	})

	it('uses a Sources heading for every incident with sources', () => {
		for (const disclosure of disclosuresAt('/news/')) {
			for (const footer of elements(disclosure, 'footer')) {
				expect(text(one(elements(footer, 'h3'), 'Incident sources')).trim()).toBe('Sources')
			}
		}
	})

	it('serializes exactly the links rendered in the navigation island', () => {
		const island = one(
			elements(page('/'), 'astro-island').filter(node =>
				String(node.properties['component-url']).includes('/NavigationItems.'),
			),
			'Site navigation',
		)
		const serialized: string[] = []

		JSON.parse(String(island.properties.props), (key: string, value: unknown) => {
			if (key === 'href' && Array.isArray(value)) {
				const tuple: unknown[] = value

				if (tuple[0] === 0 && typeof tuple[1] === 'string') {
					serialized.push(tuple[1])
				}
			}

			return value
		})
		expect(linkDestinations(island).length).toBeGreaterThan(0)
		expect(serialized.sort()).toEqual(linkDestinations(island).sort())
	})
})

describe('sitemap', () => {
	it('includes every collection route', () => {
		const urls = sitemapUrls(dist)

		for (const route of collectionRoutes) {
			expect(urls, route).toContain(route)
		}
	})
})
