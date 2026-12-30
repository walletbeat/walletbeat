import * as fs from 'node:fs/promises'
import * as path from 'node:path'

import { describe, expect, it } from 'vitest'

import { MARKDOWN_ASTRO_COLLECTIONS } from '@/constants/rendered-collections'
import { isRepoRelativeLink } from '@/schema/url'
import { assertStringHasPrefix } from '@/types/utils/text'
import {
	CodebaseEntryType,
	commonExclusions,
	crawlCodebase,
	crawlRepositoryIndex,
	getRepositoryRoot,
	GitIgnoredFiles,
	normalizePath,
} from '@/utils/codebase'
import { type ExtractedLink, extractMarkdownLinks } from '@/utils/markdown-utils'
import { githubInRepoPath } from '@/utils/satteri-url-rewrite-plugin'

import { grammarLint } from './utils/grammar'
import { GRAMMAR_CHECK_WHITELIST } from './utils/markdown-grammar-whitelist'

/**
 * Repo-root-relative directories whose markdown files are rendered as site
 * pages (content collections). Links between these files must be
 * repo-root-relative, not GitHub blob/tree URLs, so that they resolve to the
 * on-site rendered HTML version during static generation.
 */
const RENDERED_MARKDOWN_DIRS = Object.values(MARKDOWN_ASTRO_COLLECTIONS).map(c =>
	assertStringHasPrefix(c.repoDir, '/').slice(1),
)

/**
 * Repo-root-relative directories whose markdown files are externally submitted,
 * received or decided records. Their prose is not rewritten for site grammar
 * rules, but their links are maintained like every other Markdown file.
 */
const EXTERNAL_RECORD_MARKDOWN_DIRS: ReadonlyArray<string> = [
	'governance/grants',
	'governance/minutes',
]

const isExternalRecordMarkdownFile = (filePath: string): boolean =>
	EXTERNAL_RECORD_MARKDOWN_DIRS.some(dir => filePath.startsWith(dir + '/'))

/** Whether a repo-root-relative path refers to a rendered markdown file. */
function isRenderedMarkdownPath(repoPath: string): boolean {
	if (!repoPath.endsWith('.md')) {
		return false
	}

	return RENDERED_MARKDOWN_DIRS.some(dir => repoPath.startsWith(dir + '/'))
}

/**
 * Repo-root-relative directories of standalone written content (threads,
 * articles, posts) whose assets live next to the markdown that uses them.
 * Every non-markdown file in a directory of these trees must be linked from a
 * markdown file in that same directory, so unused assets do not pile up.
 */
const COLOCATED_ASSET_DIRS: string[] = ['resources/files/social-media']

/**
 * Resolve an in-repo link found in a markdown file to a repo-root-relative
 * path, with query parameters and hash fragments removed. Absolute links are
 * relative to the repository root; other links are relative to the markdown
 * file's directory.
 */
function resolveMarkdownLink(markdownFilePath: string, url: string): string {
	const resolvedPath = url.startsWith('/')
		? normalizePath(url.replace(/^\//, ''))
		: normalizePath(path.join(path.dirname(markdownFilePath), url))

	return resolvedPath.replace(/^\/?/, '').split(/[?#]/)[0]
}

describe('markdown files', async () => {
	const repositoryIndex = await crawlRepositoryIndex()
	const allMarkdownFiles: string[] = []
	const linksByFile = new Map<string, ExtractedLink[]>()

	/** Links in the given Markdown file, parsed at most once per file. */
	const markdownFileLinks = async (filePath: string): Promise<ExtractedLink[]> => {
		let links = linksByFile.get(filePath)

		if (links === undefined) {
			links = extractMarkdownLinks(
				await fs.readFile(path.join(getRepositoryRoot(), filePath), 'utf-8'),
			)
			linksByFile.set(filePath, links)
		}

		return links
	}

	await crawlCodebase({
		ignore: commonExclusions,
		baseTraversalFn: entry => {
			if (entry.type === CodebaseEntryType.FILE && entry.path.endsWith('.md')) {
				allMarkdownFiles.push(entry.path)
			}
		},
	})

	it('found at least one markdown file', () => {
		expect(allMarkdownFiles.length).toBeGreaterThan(0)
	})

	for (const filePath of allMarkdownFiles) {
		describe(filePath, async () => {
			const absPath = path.join(getRepositoryRoot(), filePath)
			const content = await fs.readFile(absPath, 'utf-8')

			if (!GRAMMAR_CHECK_WHITELIST.has(filePath) && !isExternalRecordMarkdownFile(filePath)) {
				it('has correct grammar', async () => {
					await grammarLint(content, { language: 'markdown' })
				})
			}

			it('has correct links', async () => {
				const links = await markdownFileLinks(filePath)

				for (const { url, line } of links) {
					if (!isRepoRelativeLink(url)) {
						continue
					}

					const resolvedPath = resolveMarkdownLink(filePath, url)

					// Check the resolved path doesn't escape the repository root.
					expect(resolvedPath).toSatisfy(
						(p: string) => !p.startsWith('..'),
						`Link to ${url} (line ${line}) escapes repository root directory`,
					)

					// Check if file exists directly or as a directory.
					// It might be a .md, .astro, .html, etc., or a directory.
					const absResolved = path.join(getRepositoryRoot(), resolvedPath)
					let exists = false

					try {
						const stat = await fs.stat(absResolved)

						exists = stat.isFile() || stat.isDirectory()
					} catch {
						// File doesn't exist
					}

					expect(exists).toSatisfy(
						v => v === true,
						`Path '${resolvedPath}' (linked on line ${line}) does not exist in the repository or is not a valid file`,
					)
				}
			})
		})
	}

	describe('rendered markdown files link to in-repo rendered markdown via repo-root-relative paths', () => {
		it('rejects GitHub blob/tree links to rendered markdown files', async () => {
			const renderedMarkdownFiles = allMarkdownFiles.filter(filePath =>
				RENDERED_MARKDOWN_DIRS.some(dir => filePath.startsWith(dir + '/')),
			)

			const violations: string[] = []

			for (const filePath of renderedMarkdownFiles) {
				const links = await markdownFileLinks(filePath)

				for (const { url, line } of links) {
					const githubPath = githubInRepoPath(url, repositoryIndex)
					const repoPath = githubPath?.replace(/^\//, '').split(/[?#]/, 1)[0] ?? null

					if (repoPath !== null && isRenderedMarkdownPath(repoPath)) {
						violations.push(
							`${filePath}:${line} links to ${url} (a rendered markdown file) via GitHub; use a repo-root-relative link instead (e.g. /${repoPath})`,
						)
					}
				}
			}

			expect(violations).toEqual([])
		})
	})

	describe('colocated assets are linked from markdown in the same directory', () => {
		it('found at least one colocated asset directory', () => {
			expect(
				COLOCATED_ASSET_DIRS.every(dir =>
					allMarkdownFiles.some(filePath => filePath.startsWith(`${dir}/`)),
				),
			).toBe(true)
		})

		it('has no unreferenced files', async () => {
			const isInColocatedAssetDir = (p: string): boolean =>
				COLOCATED_ASSET_DIRS.some(dir => p.startsWith(`${dir}/`))
			const linkedFiles = new Set<string>()

			for (const filePath of allMarkdownFiles.filter(isInColocatedAssetDir)) {
				for (const { url } of await markdownFileLinks(filePath)) {
					if (!isRepoRelativeLink(url)) {
						continue
					}

					const resolvedPath = resolveMarkdownLink(filePath, url)

					if (path.dirname(resolvedPath) === path.dirname(filePath)) {
						linkedFiles.add(resolvedPath)
					}
				}
			}

			const unreferencedFiles: string[] = []

			await crawlCodebase({
				ignore: [
					'.git',
					await GitIgnoredFiles(),
					p =>
						!(
							isInColocatedAssetDir(p) ||
							COLOCATED_ASSET_DIRS.some(dir => `${dir}/`.startsWith(`${p}/`))
						),
				],
				baseTraversalFn: entry => {
					if (
						entry.type === CodebaseEntryType.FILE &&
						!entry.path.endsWith('.md') &&
						!linkedFiles.has(entry.path)
					) {
						unreferencedFiles.push(entry.path)
					}
				},
			})

			expect(
				unreferencedFiles.sort(),
				'These files are not linked from any markdown file in their directory; ' +
					'delete them or link to them.',
			).toEqual([])
		})
	})
})
