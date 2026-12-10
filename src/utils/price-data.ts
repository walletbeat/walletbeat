import { assertCalendarDate, type CalendarDate, dateCompare } from '@/types/date'
import { Enum } from '@/utils/enum'
import { parseTSV, serializeTSV } from '@/utils/tsv'

/** One row of `governance/treasury/price-data.tsv`: the price of one unit of `Asset` on `Date`. */
export interface PriceDataRow {
	Date: CalendarDate
	Asset: string
	Value: string
	Denomination: string
}

/** Columns of the price data TSV file, in order. */
const priceDataColumns = new Enum<keyof PriceDataRow>({
	Date: true,
	Asset: true,
	Value: true,
	Denomination: true,
})

/** Normalize an asset symbol (e.g., WETH → ETH) for price lookups. */
export function normalizeAsset(asset: string): string {
	if (asset === 'WETH') {
		return 'ETH'
	}

	return asset
}

/** Key used to index price entries: "YYYY-MM-DD|ASSET" */
export function priceKey(date: CalendarDate, asset: string): string {
	return `${date}|${asset}`
}

/** Parse the contents of a price data TSV file into a Map keyed by `priceKey`. */
export function parsePriceData(content: string): Map<string, PriceDataRow> {
	return new Map(
		parseTSV(content, priceDataColumns).map(row => {
			const date = assertCalendarDate(row.Date)

			return [priceKey(date, row.Asset), { ...row, Date: date }]
		}),
	)
}

/** Serialize price data to the TSV form that `parsePriceData` reads, sorted by date then asset. */
export function serializePriceData(rows: Iterable<PriceDataRow>): string {
	return serializeTSV(
		priceDataColumns,
		[...rows].toSorted((a, b) => dateCompare(a.Date, b.Date) || a.Asset.localeCompare(b.Asset)),
	)
}
