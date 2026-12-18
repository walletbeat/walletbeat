import { z } from 'astro/zod'
import type { CollectionEntry } from 'astro:content'
import { describe, expect, it } from 'vitest'

import { docSchema } from '@/content.config'
import { wbIconEmojiSequences, wbIconIDsByEmoji } from '@/styles/wbicons'
import {
	buildCollectionPages,
	flattenCollectionPages,
	isVisibleInNavigation,
} from '@/utils/collection-utils'

const entry = (
	id: string,
	data: Partial<z.input<typeof docSchema>> = {},
): CollectionEntry<'docs'> => ({
	id,
	collection: 'docs',
	data: docSchema.parse({ title: id, ...data }),
})

const shownSlugs = (
	entries: CollectionEntry<'docs'>[],
	{
		collection = 'docs',
		currentHref = '/',
	}: { collection?: 'docs' | 'about' | 'governance'; currentHref?: string } = {},
) =>
	flattenCollectionPages(buildCollectionPages(entries, collection))
		.filter(page => isVisibleInNavigation(page, currentHref))
		.map(page => page.slug)
		.sort()

describe('isVisibleInNavigation', () => {
	it('shows opted-in pages and their ancestors only', () => {
		expect(
			shownSlugs([
				entry('guide/setup/setup', { isAlwaysVisibleInNavigation: true }),
				entry('guide/other/other'),
				entry('guide/titled/titled', { shortTitle: 'Titled' }),
				entry('guide/declined/declined', { isAlwaysVisibleInNavigation: false }),
				entry('solo'),
				entry('tree/deep/leaf/leaf', { isAlwaysVisibleInNavigation: true }),
			]),
		).toEqual(['', 'guide', 'guide/setup', 'tree', 'tree/deep', 'tree/deep/leaf'])
	})

	it('does not treat a short title as an opt-in', () => {
		expect(shownSlugs([entry('a/a'), entry('b/b', { shortTitle: 'B' })])).toEqual([])
	})

	it('shows the current page and its ancestors regardless of opt-in, but not their siblings', () => {
		expect(
			shownSlugs([entry('a/b/c/c'), entry('a/b/d/d'), entry('a/e/e')], {
				currentHref: '/docs/a/b/c/',
			}),
		).toEqual(['', 'a', 'a/b', 'a/b/c'])
	})

	it('shows a statically implemented page only when its definition opts in', () => {
		expect(shownSlugs([], { collection: 'about' })).toEqual(['', 'faq'])
	})
})

describe('frontmatter icon', () => {
	it('has a distinct emoji for every wbicons icon', () => {
		expect(wbIconIDsByEmoji.size).toBe(Object.keys(wbIconEmojiSequences).length)
	})

	it.each(Object.values(wbIconEmojiSequences))('passes the emoji %s through unchanged', emoji => {
		expect(docSchema.parse({ title: 'T', icon: emoji }).icon).toBe(emoji)
	})

	it.each(['🤖', 'code_repository', ''])('rejects %j, which is not a wbicons emoji', icon => {
		expect(docSchema.safeParse({ title: 'T', icon }).success).toBe(false)
	})
})
