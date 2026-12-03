import { getErrorMessage } from '@/types/errors'

import { repositoryTreasuryConfig } from './treasury-markdown-updater-config'
import { treasuryMarkdownUpdate } from './treasury-markdown-updater-lib'

const args = process.argv.slice(2)

try {
	await treasuryMarkdownUpdate(
		repositoryTreasuryConfig({ quiet: args.includes('--quiet'), test: args.includes('--test') }),
	)
} catch (error) {
	process.stderr.write(`Error: ${getErrorMessage(error)}\n`)
	process.exit(1)
}
