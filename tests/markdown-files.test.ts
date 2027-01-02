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
import { extractMarkdownLinks } from '@/utils/markdown-utils'
import { githubInRepoPath, rewriteRepositoryUrl } from '@/utils/satteri-url-rewrite-plugin'

import { redirects } from './postbuild/redirects-map'
import { grammarLint, grammarLintMessages } from './utils/grammar'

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
const EXTERNAL_RECORD_MARKDOWN_DIRS = ['governance/grants', 'governance/minutes'] as const

// A nested Markdown file shares its directory's route. Only these moved files
// are valid references in frozen records, not arbitrary filenames on that route.
const MOVED_MARKDOWN_SOURCES = new Set([
	'resources/docs/impact/impact.md',
	'resources/docs/social-proof/social-proof.md',
])

const isExternalRecordMarkdownFile = (filePath: string): boolean =>
	EXTERNAL_RECORD_MARKDOWN_DIRS.some(dir => filePath.startsWith(dir + '/'))

/** Whether a repo-root-relative path refers to a rendered markdown file. */
const isRenderedMarkdownPath = (repoPath: string) =>
	repoPath.endsWith('.md') && RENDERED_MARKDOWN_DIRS.some(dir => repoPath.startsWith(dir + '/'))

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

/**
 * Markdown files that are allowed to fail grammar checks.
 */
const GRAMMAR_CHECK_WHITELIST: Set<string> = new Set([
	'governance/decisions/2025/walletbeat-hosting.md',
	'governance/decisions/2026/1ts-security-benchmark/discussion-archive/wallet-security-benchmark-discussion.md',
	'governance/roadmap/2025/2025-roadmap.md',
	'governance/treasury/treasury-transparency.md',
	'public/references/wallets/coinbase-wallet/2026-02-23-questionnaire.md',
	'public/references/wallets/rainbow/2026-04-22-questionnaire.md',
	'resources/docs/features/features.md',
	'resources/files/community-partner-applications/2026-dappcon.md',
	'resources/talks/2026-06-eth-berlin/brew-berlin/proposal.md',
	'resources/talks/2026-06-eth-berlin/dappcon/outline.md',
	'resources/talks/2026-06-eth-berlin/dappcon/proposal.md',
	'resources/talks/2026-06-eth-berlin/ethereum-day/outline.md',
	'resources/talks/2026-06-eth-berlin/ethereum-day/proposal.md',
	'resources/talks/2026-06-eth-berlin/neocypherpunk-summit/outline.md',
	'resources/talks/2026-06-eth-berlin/neocypherpunk-summit/proposal.md',
	'resources/files/grants-applications/2026/octant.md',
	'resources/files/social-media/threads/2026-01-13 - Walkaway Test/thread.md',
	'resources/files/social-media/threads/2026-01-14 - Zeus Wallet/thread.md',
	'resources/files/social-media/threads/2026-01-29 - Bitget Wallet/thread.md',
	'resources/files/social-media/threads/2026-01-30 - Okx Wallet/thread.md',
	'resources/files/social-media/threads/2026-04-22 - Security Best Practices/thread.md',
	'resources/files/social-media/threads/2026-05-15 - Transaction legibility ERC-8213 ERC-7730/thread.md',
])

describe('markdown files', async () => {
	const repositoryIndex = await crawlRepositoryIndex()
	const isMovedSource = (repoPath: string) =>
		MOVED_MARKDOWN_SOURCES.has(repoPath) &&
		Object.hasOwn(redirects, rewriteRepositoryUrl('/' + repoPath, '/', repositoryIndex).url)
	const allMarkdownFiles: string[] = []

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
				const links = extractMarkdownLinks(content)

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
					const exists = await fs
						.stat(absResolved)
						.then(stat => stat.isFile() || stat.isDirectory())
						.catch(
							(error: unknown) =>
								error instanceof Error &&
								'code' in error &&
								error.code === 'ENOENT' &&
								isMovedSource(resolvedPath),
						)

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
				const absPath = path.join(getRepositoryRoot(), filePath)
				const content = await fs.readFile(absPath, 'utf-8')
				const links = extractMarkdownLinks(content)

				for (const { url, line } of links) {
					const githubPath = githubInRepoPath(url, repositoryIndex)
					const repoPath = githubPath?.replace(/^\//, '').split(/[?#]/, 1)[0] ?? null

					if (repoPath !== null && isRenderedMarkdownPath(repoPath) && !isMovedSource(repoPath)) {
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
				const content = await fs.readFile(path.join(getRepositoryRoot(), filePath), 'utf-8')

				for (const { url } of extractMarkdownLinks(content)) {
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

	describe('whitelist only contains files that actually fail', () => {
		for (const whitelistedPath of GRAMMAR_CHECK_WHITELIST) {
			describe(
				whitelistedPath,
				() => {
					it('fails grammar check as it is on the grammar-check exclusion list', async () => {
						const absPath = path.join(getRepositoryRoot(), whitelistedPath)
						const content = await fs.readFile(absPath, 'utf-8')
						const message = await grammarLintMessages(content, { language: 'markdown' })

						expect(message).toSatisfy(m => Array.isArray(m) && m.length > 0, message.join('\n'))
					})
				},
				60000,
			)
		}
	})

	describe('whitelist never grows', () => {
		const whitelistExpectedSizePleaseNeverIncreaseThis = 22 // If you ever find yourself wanting to increase this, you are doing something wrong. Fix the grammar problems instead.

		it('has the expected size', () => {
			expect(GRAMMAR_CHECK_WHITELIST.size).toBe(whitelistExpectedSizePleaseNeverIncreaseThis)
		})
	})
})
