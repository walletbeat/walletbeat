/** Compare two big integers; usable directly as an `Array.sort` comparator. */
export function compareBigInts(a: bigint, b: bigint): -1 | 0 | 1 {
	return a < b ? -1 : a > b ? 1 : 0
}

/** Whether `value` is a non-negative integer written in decimal digits only, as `bigint.toString()` produces. */
export function isDecimalString(value: unknown): value is string {
	return typeof value === 'string' && /^[0-9]+$/.test(value)
}
