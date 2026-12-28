import { mkdtempDisposable, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import type { StoredSnippetContent } from '@/schema/code-snippets'
import {
	checkSnippets,
	findSnippetOccurrences,
} from '@/tools/code-snippet-collector/code-snippet-collector-lib'
import { getRepositoryRoot } from '@/utils/codebase'
import {
	codeSnippetHighlight,
	snippetLanguage,
} from '@/utils/vite-plugin-code-snippet-highlight.mjs'

describe('code snippets', () => {
	it('has stored snippet files in sync with wallet data references', async () => {
		const problems = await checkSnippets(getRepositoryRoot())

		if (problems.length > 0) {
			throw new Error(
				`Stored code snippet files are out of sync with wallet data references:
				Run pnpm fix to sync code snippets`,
			)
		}

		expect(problems).toHaveLength(0)
	})

	it('has a highlighting language for every snippet referenced by wallet data', () => {
		for (const occurrence of findSnippetOccurrences(getRepositoryRoot())) {
			expect(() => snippetLanguage(occurrence.snippetPath), occurrence.url).not.toThrow()
		}
	})

	it('keeps embedded HTML in Markdown escaped and highlighted independently of import order', async () => {
		await using directory = await mkdtempDisposable(join(tmpdir(), 'walletbeat-snippets-'))
		const markdown = join(directory.path, 'README.L1.md.snippet')
		const vue = join(directory.path, 'Component.L1.vue.snippet')
		const files = new Set([markdown, vue])
		const snippet: StoredSnippetContent = {
			highlightRanges: [{ first: 1, last: 1 }],
			segments: [{ lines: ['<sub>A & B</sub>'], startLine: 1 }],
		}

		await Promise.all([...files].map(file => writeFile(file, JSON.stringify(snippet))))

		// Vue also registers the grammar for HTML embedded in Markdown.
		const plugin = codeSnippetHighlight(files)
		const first = await plugin.load(markdown)

		expect(first).toContain('<span')
		expect(first).toContain('&lt;')
		expect(first).toContain('&amp;')
		await plugin.load(vue)
		expect(await plugin.load(markdown)).toBe(first)
	})
})
