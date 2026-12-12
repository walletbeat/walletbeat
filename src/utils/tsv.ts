import type { Enum } from '@/utils/enum'

/**
 * Parses a TSV string with a header line into one record per data line,
 * keeping only `columns`. Throws if the header lacks any of `columns`.
 * Missing trailing values in a line parse as empty strings.
 */
export function parseTSV<K extends string>(
	content: string,
	columns: Enum<K>,
): Array<Record<K, string>> {
	const [headerLine, ...lines] = content.trim().split('\n')
	const headers = headerLine.split('\t').map(header => header.trim())

	for (const column of columns.items) {
		if (!headers.includes(column)) {
			throw new Error(`TSV header lacks column "${column}": ${JSON.stringify(headers)}`)
		}
	}

	return lines.map(line => {
		const values = line.split('\t')
		const row: Partial<Record<K, string>> = {}

		for (const column of columns.items) {
			row[column] = values[headers.indexOf(column)]?.trim() ?? ''
		}

		return columns.fullRecord(row, '')
	})
}

/**
 * Serializes rows to a TSV string with `columns` (in order) as the header line,
 * and a trailing newline. Values must not contain tabs or newlines.
 */
export function serializeTSV<K extends string>(
	columns: Enum<K>,
	rows: ReadonlyArray<Record<K, string>>,
): string {
	const lines = [columns.items.join('\t')]

	for (const row of rows) {
		const values = columns.items.map(column => row[column])

		if (values.some(value => /[\t\n\r]/.test(value))) {
			throw new Error(`TSV value contains a tab or newline: ${JSON.stringify(values)}`)
		}

		lines.push(values.join('\t'))
	}

	return `${lines.join('\n')}\n`
}
