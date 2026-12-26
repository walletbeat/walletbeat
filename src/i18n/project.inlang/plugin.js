const PLACEHOLDER_RE = /\{([A-Za-z0-9_]+)\}/g

/**
 * Parse flat `{name}` message strings into Inlang pattern AST nodes.
 * @param {string} template
 */
function parsePattern(template) {
	/** @type {Array<{ type: 'text', value: string } | { type: 'expression', arg: { type: 'variable-reference', name: string } }>} */
	const pattern = []
	/** @type {Set<string>} */
	const variables = new Set()
	let lastIndex = 0

	for (const match of template.matchAll(PLACEHOLDER_RE)) {
		const index = match.index ?? 0

		if (index > lastIndex) {
			pattern.push({ type: 'text', value: template.slice(lastIndex, index) })
		}

		const name = match[1]

		if (name) {
			variables.add(name)
			pattern.push({
				type: 'expression',
				arg: { type: 'variable-reference', name },
			})
		}

		lastIndex = index + match[0].length
	}

	if (lastIndex < template.length) {
		pattern.push({ type: 'text', value: template.slice(lastIndex) })
	}

	return { pattern, variables }
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export default {
	key: 'walletbeat.inlang.json-catalog',
	/**
	 * @param {{ settings: { locales: string[] } }} args
	 */
	toBeImportedFiles: ({ settings }) =>
		settings.locales.map(locale => ({
			locale,
			path: `./messages/${locale}.json`,
		})),
	/**
	 * @param {{ files: Array<{ locale: string, content: Uint8Array }> }} args
	 */
	importFiles: ({ files }) => {
		/** @type {Map<string, Set<string>>} */
		const bundleVars = new Map()
		/** @type {Array<{ bundleId: string, locale: string }>} */
		const messages = []
		/** @type {Array<{ messageBundleId: string, messageLocale: string, matches: [], pattern: ReturnType<typeof parsePattern>['pattern'] }>} */
		const variants = []

		for (const file of files) {
			/** @type {unknown} */
			const parsed = JSON.parse(new TextDecoder().decode(file.content))

			if (!isRecord(parsed)) {
				continue
			}

			for (const [id, value] of Object.entries(parsed)) {
				if (typeof value !== 'string') {
					continue
				}

				const { pattern, variables } = parsePattern(value)
				let vars = bundleVars.get(id)

				if (!vars) {
					vars = new Set()
					bundleVars.set(id, vars)
				}

				for (const name of variables) {
					vars.add(name)
				}

				messages.push({ bundleId: id, locale: file.locale })
				variants.push({
					messageBundleId: id,
					messageLocale: file.locale,
					matches: [],
					pattern,
				})
			}
		}

		const bundles = Array.from(bundleVars.entries(), ([id, vars]) => ({
			id,
			declarations: Array.from(vars, name => ({
				type: 'input-variable',
				name,
			})),
		}))

		return { bundles, messages, variants }
	},
}
