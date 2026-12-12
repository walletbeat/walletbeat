import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { parseAddressRecordsTsv, serializeAddressRecordsTsv } from '@/lib/address-records'
import { treasuryFilePath } from '@/utils/treasury-files'

const content = readFileSync(treasuryFilePath('addressRecords'), 'utf-8')

describe('address records', () => {
	it('is in the exact form that the address records tool writes', () => {
		expect(
			serializeAddressRecordsTsv(parseAddressRecordsTsv(content)),
			'Run `pnpm collect:address-records` to regenerate the address records.',
		).toBe(content)
	})
})
