import { describe, expect, it } from 'vitest'

import { repositoryTreasuryConfig } from '@/tools/treasury-markdown-updater/treasury-markdown-updater-config'
import { treasuryMarkdownUpdate } from '@/tools/treasury-markdown-updater/treasury-markdown-updater-lib'
import { trimWhitespacePrefix } from '@/types/utils/text'

describe('treasury operations transparency', () => {
	describe('markdown report', () => {
		it('matches TSV contents', async () => {
			try {
				await treasuryMarkdownUpdate(repositoryTreasuryConfig({ quiet: true, test: true }))
			} catch (e) {
				expect(e).toSatisfy(
					e => e === undefined,
					trimWhitespacePrefix(`
						Markdown-formatted treasury transparency report is out of date relative to TSV data. Run \`pnpm fix\` to automatically fix this.
					`),
				)
			}
		})
	})
})
