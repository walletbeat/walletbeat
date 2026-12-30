import * as fs from 'node:fs/promises'
import * as path from 'node:path'

import { describe, expect, it } from 'vitest'

import { getRepositoryRoot } from '@/utils/codebase'

import { grammarLintMessages } from './utils/grammar'
import { GRAMMAR_CHECK_WHITELIST } from './utils/markdown-grammar-whitelist'

describe('markdown grammar check whitelist', () => {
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
