import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { defineCollection } from 'astro:content'

import {
	MARKDOWN_ASTRO_COLLECTIONS,
	type MarkdownAstroCollection,
} from './constants/rendered-collections.ts'
import { type WBIconEmoji, wbIconIDsByEmoji } from './styles/wbicons.ts'
import { remap } from './types/utils/remap.ts'

export const docSchema = z.object({
	title: z.string(),
	description: z.string().nullable().default(null),
	isAlwaysVisibleInNavigation: z.boolean().default(false),
	shortTitle: z.string().nullable().default(null),
	icon: z
		.custom<WBIconEmoji>(value => typeof value === 'string' && wbIconIDsByEmoji.has(value))
		.nullable()
		.default(null),
	order: z.number().nullable().default(null),
})

export const collections = remap(
	MARKDOWN_ASTRO_COLLECTIONS,
	(_, { repoDir }: MarkdownAstroCollection) =>
		defineCollection({
			loader: glob({
				base: `.${repoDir}`,
				pattern: '**/*.md',
				generateId: ({ entry }) => entry.slice(0, -3),
				retainBody: false,
			}),
			schema: docSchema,
		}),
)
