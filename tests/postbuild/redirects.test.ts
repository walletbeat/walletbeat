import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { type HastNode, htmlToHast } from 'satteri'
import { describe, expect, it } from 'vitest'

import { getRepositoryRoot } from '@/utils/codebase'

import { elements, sitemapUrls } from './hast-utils'
import { redirects } from './redirects-map'

const repo = getRepositoryRoot()
const dist = process.env.DIST_DIR ?? join(repo, 'dist')

/** Strip any query string and fragment from a URL. */
const stripSuffix = (url: string): string => url.split(/[?#]/, 1)[0]

/** Normalize a site-internal pathname to trailing-slash directory form. */
const normalizePathname = (pathname: string): string =>
	'/' + stripSuffix(pathname).replace(/^\/+/, '').replace(/\/?$/, '/')

/** Dist-relative file path of the document serving a site-internal pathname. */
const documentFile = (pathname: string): string =>
	stripSuffix(pathname).replace(/^\/+/, '').replace(/\/?$/, '/') + 'index.html'

/**
 * Extract the target of a `<meta http-equiv="refresh">` content value — the
 * part after `<delay>;url=` — or null when the value has no `url` directive.
 */
function refreshTarget(content: string): string | null {
	const separator = content.indexOf(';')

	if (separator === -1) {
		return null
	}

	const directive = content.slice(separator + 1).trim()
	const equals = directive.indexOf('=')

	if (equals === -1 || directive.slice(0, equals).trim().toLowerCase() !== 'url') {
		return null
	}

	return directive
		.slice(equals + 1)
		.trim()
		.replace(/^(['"])(.*)\1$/, '$2')
}

type PageFacts = {
	redirectTarget: string | null
	internalLinks: string[]
	scriptCount: number
}

/** Parsed link/redirect facts, keyed by dist-relative HTML file path. */
const pageFactsCache = new Map<string, PageFacts>()

const pageFacts = (distRelativePath: string): PageFacts => {
	let facts = pageFactsCache.get(distRelativePath)

	if (facts === undefined) {
		const tree = htmlToHast(readFileSync(join(dist, distRelativePath), 'utf8'))

		facts = {
			redirectTarget: documentRedirectTarget(tree),
			internalLinks: elements(tree)
				.map(node => node.properties.href)
				.filter(
					(href): href is string =>
						typeof href === 'string' && href.startsWith('/') && !href.startsWith('//'),
				)
				.map(stripSuffix)
				.filter(pathname => pathname !== ''),
			scriptCount: elements(tree, 'script').length,
		}
		pageFactsCache.set(distRelativePath, facts)
	}

	return facts
}

/**
 * The redirect target declared by a document's meta refresh tag, or null when
 * the document is not a redirect stub. In a static build the meta refresh tag
 * is the only redirect mechanism, so its presence is what makes a document a
 * redirect stub.
 */
const documentRedirectTarget = (tree: HastNode): string | null => {
	for (const meta of elements(tree, 'meta')) {
		if (String(meta.properties.httpEquiv).toLowerCase() !== 'refresh') {
			continue
		}

		const target = refreshTarget(String(meta.properties.content ?? ''))

		if (target !== null) {
			return target
		}
	}

	return null
}

/** All built HTML files, as dist-relative paths using `/` separators. */
const htmlFiles: string[] = readdirSync(dist, { recursive: true, withFileTypes: true })
	.filter(file => file.isFile() && file.name.endsWith('.html'))
	.map(file => relative(dist, join(file.parentPath, file.name)).split(sep).join('/'))

/**
 * Dist-relative file paths a site-internal pathname may resolve to, most
 * specific first. Page routes are directories with an `index.html`; assets are
 * files at their own path.
 */
function candidateFiles(pathname: string): string[] {
	const path = stripSuffix(pathname).replace(/^\/+/, '')
	const indexFile = path === '' ? 'index.html' : path.replace(/\/?$/, '/') + 'index.html'

	if (/\.[a-z0-9]+$/i.test(path)) {
		return [path]
	}

	return [indexFile, path]
}

type Resolution =
	| { kind: 'found'; file: string }
	| { kind: 'redirect'; file: string; target: string }
	| { kind: 'missing' }

/**
 * Resolve a site-internal pathname against the built output. Redirect stubs
 * are a terminal resolution result here: following them is the caller's
 * decision, so that chains surface as distinct outcomes rather than being
 * flattened away.
 */
function resolvePathname(pathname: string): Resolution {
	for (const file of candidateFiles(pathname)) {
		const absolute = join(dist, file)

		if (!existsSync(absolute) || !statSync(absolute).isFile()) {
			continue
		}

		if (!file.endsWith('.html')) {
			return { kind: 'found', file }
		}

		const target = pageFacts(file).redirectTarget

		if (target !== null) {
			return { kind: 'redirect', file, target }
		}

		return { kind: 'found', file }
	}

	return { kind: 'missing' }
}

describe('static redirect stubs', () => {
	it('declares at least one redirect in astro.config.mjs', () => {
		// Guards against the config import silently yielding an empty map,
		// which would vacuously pass every other assertion in this file.
		expect(Object.keys(redirects).length).toBeGreaterThan(0)
	})

	it('emits a compile-time redirect stub document for every declared redirect', () => {
		for (const [source, target] of Object.entries(redirects)) {
			const file = documentFile(source)

			expect(existsSync(join(dist, file)), `${source} has no built document`).toBe(true)

			const facts = pageFacts(file)

			// The meta refresh tag is the redirect: a static deployment sends no
			// Location header, so it must forward to the declared target.
			expect(facts.redirectTarget, `${source} meta refresh target`).toBe(target)

			// A static deployment forwards through the meta refresh tag alone; any
			// script would mean the redirect is resolved at runtime.
			expect(facts.scriptCount, `${source} must not contain scripts`).toBe(0)
		}
	})

	it('redirects only to real built pages, never to missing pages or other redirects', () => {
		const sources = new Set(Object.keys(redirects).map(normalizePathname))

		for (const [source, target] of Object.entries(redirects)) {
			// The no-404 invariant is only machine-checkable for site-internal
			// targets; an external target would escape it entirely.
			expect(
				target.startsWith('/') && !target.startsWith('//'),
				`${source} target ${target} is not site-internal`,
			).toBe(true)
			expect(normalizePathname(target), `${source} redirects to itself`).not.toBe(
				normalizePathname(source),
			)
			expect(
				sources.has(normalizePathname(target)),
				`${source} chains through ${target}, itself a declared redirect`,
			).toBe(false)

			const resolution = resolvePathname(target)

			expect(resolution.kind, `${source} target ${target} resolves to ${resolution.kind}`).toBe(
				'found',
			)
		}
	})

	it('excludes redirect sources from the sitemap and includes their targets', () => {
		const urls = sitemapUrls(dist)

		for (const [source, target] of Object.entries(redirects)) {
			expect(urls, source).not.toContain(source)
			expect(urls, target).toContain(target)
		}
	})

	it('has no redirect stub documents in the output beyond the declared redirects', () => {
		const declaredStubs = new Set(Object.keys(redirects).map(documentFile))
		const stray: string[] = []

		for (const file of htmlFiles) {
			if (pageFacts(file).redirectTarget !== null && !declaredStubs.has(file)) {
				stray.push(file)
			}
		}

		expect(stray, 'redirect stubs without a matching astro.config.mjs entry').toEqual([])
	})
})

describe('internal link termination', () => {
	it('resolves every internal href to a real document directly or through exactly one redirect', () => {
		const failures: string[] = []
		let internalHrefCount = 0
		let redirectHopCount = 0

		for (const file of htmlFiles) {
			const route = '/' + file

			for (const pathname of pageFacts(file).internalLinks) {
				internalHrefCount++
				const resolution = resolvePathname(pathname)

				if (resolution.kind === 'missing') {
					failures.push(`${route} links to ${pathname}, which has no built document`)
					continue
				}

				if (resolution.kind !== 'redirect') {
					continue
				}

				redirectHopCount++
				const hopTarget = stripSuffix(resolution.target)
				const hop = resolvePathname(hopTarget)

				if (hop.kind === 'missing') {
					failures.push(
						`${route} links to ${pathname}, redirecting to ${hopTarget}, which has no built document`,
					)
				} else if (hop.kind === 'redirect') {
					failures.push(
						`${route} links to ${pathname}, redirecting to ${hopTarget}, itself a redirect (redirect chains are not valid in static hosting)`,
					)
				}
			}
		}

		// Guards against a scan that silently degenerated to matching nothing.
		expect(internalHrefCount).toBeGreaterThan(0)
		// External-record documents intentionally link through redirects. A zero
		// hop count means either the scan degenerated or redirect-reliant content
		// was dropped; missing-document failures above report the latter.
		expect(redirectHopCount).toBeGreaterThan(0)
		expect(failures).toEqual([])
	})
})
