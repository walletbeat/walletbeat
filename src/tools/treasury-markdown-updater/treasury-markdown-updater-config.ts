import { treasuryFilePath } from '@/utils/treasury-files'

import type { TreasuryMarkdownUpdaterConfig } from './treasury-markdown-updater-lib'

/** Config that reads and writes the treasury files in this repository. */
export function repositoryTreasuryConfig(options: {
	quiet: boolean
	test: boolean
}): TreasuryMarkdownUpdaterConfig {
	return {
		addressesPath: treasuryFilePath('addresses'),
		donationsPath: treasuryFilePath('donations'),
		expensesOverTimePath: treasuryFilePath('expensesOverTime'),
		expensesBreakdownPath: treasuryFilePath('expensesBreakdown'),
		operationsPath: treasuryFilePath('operations'),
		outputPath: treasuryFilePath('transparencyReport'),
		priceDataPath: treasuryFilePath('priceData'),
		...options,
	}
}
