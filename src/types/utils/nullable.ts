export type NullableObject = object | null

export type Nullable<T extends NullableObject> = { [K in keyof T]: T[K] | null } | null

export type NonNull<T extends NullableObject> = { [K in keyof T]: Exclude<T[K], null> }

/** Throws if `value` is `null`, narrowing it to non-null otherwise. */
export function assertNonNull<T>(value: T | null): asserts value is NonNullable<T> {
	if (value === null) {
		throw new Error('Unexpected null value')
	}
}

/** Returns `value` as non-null, or throws if it is `null`. */
export function ensureNonNull<T>(value: T | null): T {
	assertNonNull(value)

	return value
}

export function isNonNull<T extends NullableObject>(obj: Nullable<T>): obj is NonNull<T> {
	if (obj === null) {
		return false
	}

	return !Object.values(obj).includes(null)
}
