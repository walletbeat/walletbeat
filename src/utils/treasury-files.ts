import path from 'node:path'

import { getRepositoryRoot } from '@/utils/codebase'

/** Treasury data and report files, relative to the repository root. */
export const treasuryFiles = {
	addresses: 'governance/treasury/addresses.tsv',
	addressRecords: 'governance/treasury/address-records.tsv',
	blockData: 'governance/treasury/block-data.tsv',
	donations: 'governance/treasury/donations.json',
	expensesBreakdown: 'governance/treasury/treasury-expenses-breakdown.svg',
	expensesOverTime: 'governance/treasury/treasury-expenses-over-time.svg',
	operations: 'governance/treasury/treasury-operations.tsv',
	priceData: 'governance/treasury/price-data.tsv',
	transparencyReport: 'governance/treasury/treasury-transparency.md',
} as const

/** Absolute path of one of the `treasuryFiles`. */
export function treasuryFilePath(file: keyof typeof treasuryFiles): string {
	return path.join(getRepositoryRoot(), treasuryFiles[file])
}
