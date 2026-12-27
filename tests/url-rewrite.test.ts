import { describe, expect, it } from 'vitest'

import { crawlRepositoryIndex } from '@/utils/codebase'
import { githubInRepoPath, rewriteUrl } from '@/utils/satteri-url-rewrite-plugin'

const GITHUB = 'https://github.com/walletbeat/walletbeat'
const GRANT_ROUND = '/governance/grants/2025-02-ethereum-foundation-pectra-proactive-grant-round'
const DATA_COLLECTION_DIR = '/resources/docs/wallet-testing/data-collection/'
const repositoryIndex = await crawlRepositoryIndex()

describe('rewriteUrl', () => {
	it.each([
		[
			'nested Markdown to its directory route',
			`${DATA_COLLECTION_DIR}data-collection.md`,
			'/docs/wallet-testing/data-collection/',
		],
		[
			'collection-root Markdown to its own basename route',
			'/resources/docs/css-attribute-authoring.md',
			'/docs/css-attribute-authoring/',
		],
		[
			'Markdown with query string and fragment',
			`${DATA_COLLECTION_DIR}data-collection.md?x=1#section`,
			'/docs/wallet-testing/data-collection/?x=1#section',
		],
		['an Astro page directory to its route', '/src/pages/about/faq/', '/about/faq/'],
		[
			'a public asset to the site root',
			'/public/images/entities/alphabet.svg',
			'/images/entities/alphabet.svg',
		],
		['a collection source root to its index route', '/resources/docs', '/docs/'],
		[
			'a moved Markdown path to its redirect destination',
			'/resources/docs/impact/impact.md',
			'/about/impact/',
		],
		[
			'a moved Markdown path with a fragment',
			'/resources/docs/impact/impact.md#log',
			'/about/impact/#log',
		],
		['an old site path to its redirect destination', '/docs/impact/', '/about/impact/'],
		['a directory without an extension unchanged', GRANT_ROUND, GRANT_ROUND],
		[
			'a served file type at its site URL',
			`${GRANT_ROUND}/proposal/proposal.pdf`,
			`${GRANT_ROUND}/proposal/proposal.pdf`,
		],
	])('maps %s', (_, url, expected) => {
		expect(rewriteUrl(url, '/', repositoryIndex)).toEqual({ url: expected, matched: true })
	})

	it.each([
		[
			'a non-served script',
			`${GRANT_ROUND}/proposal/convert.sh`,
			`${GITHUB}/blob/master${GRANT_ROUND}/proposal/convert.sh`,
		],
		[
			'a non-served script with a line anchor',
			`${GRANT_ROUND}/proposal/convert.sh#L10`,
			`${GITHUB}/blob/master${GRANT_ROUND}/proposal/convert.sh#L10`,
		],
		[
			'a file outside the served trees',
			'/resources/talks/2026-06-eth-berlin/ethereum-day/ethereum-day.pdf',
			`${GITHUB}/blob/master/resources/talks/2026-06-eth-berlin/ethereum-day/ethereum-day.pdf`,
		],
		['a repository root file', '/package.json', `${GITHUB}/blob/master/package.json`],
		[
			'a collection file without an extension',
			'/resources/docs/questionnaire/README',
			`${GITHUB}/blob/master/resources/docs/questionnaire/README`,
		],
		[
			'an Astro page implementation file',
			'/src/pages/about/faq/index.astro',
			`${GITHUB}/blob/master/src/pages/about/faq/index.astro`,
		],
		[
			'a directory outside the served trees',
			'/resources/talks',
			`${GITHUB}/tree/master/resources/talks`,
		],
		[
			'a collection directory with only assets',
			'/resources/docs/contribute/images',
			`${GITHUB}/tree/master/resources/docs/contribute/images`,
		],
		['a non-collection source root', '/public', `${GITHUB}/tree/master/public`],
		[
			'a percent-encoded path, decoded',
			'/resources/files/social-media/threads/2026-01-13%20-%20Walkaway%20Test/cover.png',
			`${GITHUB}/blob/master/resources/files/social-media/threads/2026-01-13 - Walkaway Test/cover.png`,
		],
		[
			'a path with dot segments, normalized',
			'/resources/../package.json',
			`${GITHUB}/blob/master/package.json`,
		],
	])('links %s to GitHub', (_, url, expected) => {
		expect(rewriteUrl(url, '/', repositoryIndex)).toEqual({ url: expected, matched: true })
	})

	it('resolves a relative link against its source directory before classifying it', () => {
		expect(
			rewriteUrl(
				'../../../../resources/talks/2026-06-eth-berlin/ethereum-day/ethereum-day.pdf',
				DATA_COLLECTION_DIR,
				repositoryIndex,
			),
		).toEqual({
			url: `${GITHUB}/blob/master/resources/talks/2026-06-eth-berlin/ethereum-day/ethereum-day.pdf`,
			matched: true,
		})
	})

	it.each([
		['a site route implemented outside the Markdown collections', '/news/'],
		['a deleted Markdown file', '/deleted-long-ago/file.md'],
		['a deleted non-served file', '/deleted-long-ago/file.sh'],
		[
			'a deleted non-served file inside the docs collection',
			'/resources/docs/deleted-long-ago/file.sh',
		],
		[
			'a deleted non-served file inside the governance collection',
			'/governance/deleted-long-ago/file.sh',
		],
		['a git-ignored dependency artifact', '/node_modules/.pnpm/lock.yaml'],
		['a git-ignored build artifact', '/dist/about/index.html'],
	])('passes %s through unmatched', (_, url) => {
		expect(rewriteUrl(url, '/', repositoryIndex)).toEqual({ url, matched: false })
	})
})

describe('githubInRepoPath', () => {
	it.each([
		[
			'a blob URL',
			`${GITHUB}/blob/beta/resources/docs/impact/impact.md`,
			'/resources/docs/impact/impact.md',
		],
		['a tree URL', `${GITHUB}/tree/beta/resources/talks`, '/resources/talks'],
		[
			'a blob URL on a branch containing slashes',
			`${GITHUB}/blob/feature/docs/resources/docs/impact/impact.md`,
			'/resources/docs/impact/impact.md',
		],
		[
			'a section anchor',
			`${GITHUB}/blob/master/governance/treasury/treasury-transparency.md#L10`,
			'/governance/treasury/treasury-transparency.md#L10',
		],
		[
			'a fragment on a root file',
			`${GITHUB}/blob/master/package.json#license`,
			'/package.json#license',
		],
	])('extracts the in-repo path from %s', (_, url, expected) => {
		expect(githubInRepoPath(url, repositoryIndex)).toBe(expected)
	})

	it.each([
		['the repository root URL', GITHUB],
		['a non-GitHub URL', 'https://beta.walletbeat.eth.limo/about/'],
		[
			'a URL whose branch/path boundary is ambiguous',
			`${GITHUB}/blob/feature/governance/resources/docs/impact/impact.md`,
		],
	])('returns null for %s', (_, url) => {
		expect(githubInRepoPath(url, repositoryIndex)).toBe(null)
	})
})
