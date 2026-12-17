import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { HastNode } from 'satteri'

export type Element = Extract<HastNode, { type: 'element' }>

/** All element nodes in a hast tree, optionally filtered by tag name. */
export const elements = (node: HastNode, tag?: string): Element[] => [
	...(node.type === 'element' && (tag === undefined || node.tagName === tag) ? [node] : []),
	...(node.type === 'element' || node.type === 'root'
		? node.children.flatMap(child => elements(child, tag))
		: []),
]

/** Pathnames listed in the built sitemap XML files. */
export const sitemapUrls = (dist: string): string[] =>
	readdirSync(dist)
		.filter(name => /^sitemap-\d+\.xml$/.test(name))
		.flatMap(name =>
			Array.from(
				readFileSync(join(dist, name), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g),
				match => new URL(match[1]).pathname,
			),
		)
