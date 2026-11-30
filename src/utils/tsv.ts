/**
 * Parses a TSV string into an array of objects.
 * Uses strict typing avoiding 'any'.
 */
export function parseTSV<T>(content: string): T[] {
	const lines = content.trim().split('\n')

	if (lines.length < 2) {
		return []
	} // Header + Data required

	const headers = lines[0].split('\t').map(h => h.trim())
	const result: T[] = []

	for (let i = 1; i < lines.length; i++) {
		const currentLine = lines[i].split('\t')
		const rowData: Record<string, string> = {}

		headers.forEach((header, index) => {
			rowData[header] = currentLine[index] ? currentLine[index].trim() : ''
		})

		// Cast to unknown first to satisfy compiler when casting to generic T
		// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- We assume all lines conform to the schema.
		result.push(rowData as unknown as T)
	}

	return result
}

/**
 * Serializes rows to a TSV string with a header line and a trailing newline.
 * Values must not contain tabs or newlines.
 */
export function serializeTSV<K extends string>(
	columns: readonly K[],
	rows: ReadonlyArray<Record<K, string>>,
): string {
	const lines = [columns.join('\t')]

	for (const row of rows) {
		const values = columns.map(column => row[column])

		if (values.some(value => /[\t\n\r]/.test(value))) {
			throw new Error(`TSV value contains a tab or newline: ${JSON.stringify(values)}`)
		}

		lines.push(values.join('\t'))
	}

	return `${lines.join('\n')}\n`
}
