import { getEnsName as getName } from '@wagmi/core'
import { mainnet } from '@wagmi/core/chains'

import { assertCalendarDate, type CalendarDate, today } from '@/types/date'
import {
	assertErc55Address,
	type Erc55Address,
	isErc55Address,
} from '@/types/utils/ethereum-address'
import { Enum } from '@/utils/enum'
import type { MainnetConfig } from '@/utils/helios-rpc'
import { parseTSV, serializeTSV } from '@/utils/tsv'

/** Name services that map an address to a primary name. */
export enum NameService {
	/** Ethereum Name Service (`.eth` and other ENS names). */
	ENS = 'ENS',
	/** Gwei Name Service (`.gwei` names). */
	GNS = 'GNS',
}

/** All name services, in the order in which to prefer their names for display. */
export const nameServices = new Enum<NameService>({
	[NameService.ENS]: true,
	[NameService.GNS]: true,
})

/** Columns of the address records TSV file, in order. */
const addressRecordColumns = new Enum<'Address' | 'LastChecked' | 'EnsName' | 'GweiName'>({
	Address: true,
	LastChecked: true,
	EnsName: true,
	GweiName: true,
})

interface NameServiceInfo {
	/** Column of the address records TSV file that holds this service's name. */
	column: 'EnsName' | 'GweiName'
	/**
	 * ENS-compatible universal resolver to do reverse lookups through, or
	 * `null` for the default ENS universal resolver.
	 */
	universalResolver: Erc55Address | null
}

const nameServiceInfo: Record<NameService, NameServiceInfo> = {
	[NameService.ENS]: { column: 'EnsName', universalResolver: null },
	[NameService.GNS]: {
		column: 'GweiName',
		// `GnsUniversalResolver`: https://gh.hhj520.top/lucadonnoh/gwei-names#readme
		universalResolver: assertErc55Address('0xD658131FFB6D732335d37f199374289F1b31564F'),
	},
}

/** Display data about one address, as of `lastChecked`. */
export interface AddressRecord {
	/** UTC date on which the names were last looked up. */
	lastChecked: CalendarDate
	/** Primary name of the address in each name service, or `null` if it has none. */
	names: Record<NameService, string | null>
}

/** Known address records, keyed by address. */
export type AddressRecords = Map<Erc55Address, AddressRecord>

/** Parse the contents of an address records TSV file. An empty name cell means no name. */
export function parseAddressRecordsTsv(content: string): AddressRecords {
	const records: AddressRecords = new Map()

	parseTSV(content, addressRecordColumns).forEach((row, index) => {
		if (!isErc55Address(row.Address)) {
			throw new Error(`Invalid address on line ${index + 2}: ${row.Address}`)
		}

		if (records.has(row.Address)) {
			throw new Error(`Duplicate address record for ${row.Address} on line ${index + 2}`)
		}

		const names = nameServices.fullRecord<string | null>({}, null)

		for (const service of nameServices.items) {
			const name = row[nameServiceInfo[service].column]

			names[service] = name === '' ? null : name
		}

		records.set(row.Address, { lastChecked: assertCalendarDate(row.LastChecked), names })
	})

	return records
}

/** Serialize address records to the TSV form that `parseAddressRecordsTsv` reads. */
export function serializeAddressRecordsTsv(records: AddressRecords): string {
	const rows = [...records.entries()]
		.toSorted(([a], [b]) => a.localeCompare(b))
		.map(([address, record]) => {
			const row = addressRecordColumns.fullRecord<string>(
				{ Address: address, LastChecked: record.lastChecked },
				'',
			)

			for (const service of nameServices.items) {
				row[nameServiceInfo[service].column] = record.names[service] ?? ''
			}

			return row
		})

	return serializeTSV(addressRecordColumns, rows)
}

/** Look up the current record of `address` on Ethereum mainnet. */
export async function lookUpAddressRecord(
	config: MainnetConfig,
	address: Erc55Address,
): Promise<AddressRecord> {
	const names = nameServices.fullRecord<string | null>({}, null)

	for (const service of nameServices.items) {
		const { universalResolver } = nameServiceInfo[service]

		names[service] = await getName(config, {
			chainId: mainnet.id,
			address,
			universalResolverAddress: universalResolver ?? undefined,
		})
	}

	return { lastChecked: today(), names }
}

/** Name to show for `address`: its preferred primary name, or `null` if it has none. */
export function addressDisplayName(records: AddressRecords, address: Erc55Address): string | null {
	const names = records.get(address)?.names

	if (names === undefined) {
		return null
	}

	return nameServices.items.map(service => names[service]).find(name => name !== null) ?? null
}
