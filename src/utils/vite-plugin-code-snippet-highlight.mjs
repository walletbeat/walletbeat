import * as fs from 'node:fs/promises'
import * as path from 'node:path'

import * as shiki from 'shiki'

/**
 * Vite plugin turning `.snippet` file imports (stored code snippets, see
 * src/tools/code-snippet-collector/) into modules whose default export is an
 * array of `SnippetRow`s (see src/schema/code-snippets.ts): one per code line
 * plus a `['gap']` divider between non-adjacent segments, each line
 * syntax-highlighted with Shiki at build time. Highlighting at build time
 * keeps Shiki (and its grammars) out of the client bundle while producing
 * identical output for server-side rendering and client hydration.
 *
 * The language comes from the source file's extension, which the snippet
 * naming scheme keeps right after the line range and before the `.snippet`
 * suffix (e.g. `...--Wallet.L2232-L2242.ts.snippet` → `ts`). Source files
 * without an extension (e.g. `...--LICENSE.L1-L3.snippet`) are plain text.
 */

/**
 * Shiki themes used for all snippets
 */
const themes = { light: 'github-light', dark: 'github-dark' }

/** @typedef {import('shiki').BundledLanguage | 'text'} SnippetLanguage */

/**
 * Snippet source file extension → Shiki language identifier.
 * @satisfies {Record<string, SnippetLanguage>}
 */
const extensionToLanguage = {
	c: 'c',
	cjs: 'javascript',
	cpp: 'cpp',
	css: 'css',
	example: 'text',
	go: 'go',
	graphql: 'graphql',
	h: 'c',
	html: 'html',
	java: 'java',
	js: 'javascript',
	json: 'json',
	jsx: 'jsx',
	kt: 'kotlin',
	lock: 'text',
	md: 'markdown',
	mjs: 'javascript',
	ps1: 'powershell',
	py: 'python',
	rb: 'ruby',
	rs: 'rust',
	sh: 'shellscript',
	sol: 'solidity',
	swift: 'swift',
	toml: 'toml',
	ts: 'typescript',
	tsx: 'tsx',
	vue: 'vue',
	xml: 'xml',
	yaml: 'yaml',
	yml: 'yaml',
}

const paletteId = 'virtual:code-snippet-colors.css'

/** @param {ReadonlySet<SnippetLanguage>} languages */
async function createSnippetHighlighter(languages) {
	const highlighter = await shiki.createHighlighter({
		langs: [...languages].sort(),
		themes: Object.values(themes),
	})
	const light = highlighter.getTheme(themes.light)
	const dark = highlighter.getTheme(themes.dark)

	// Derive stable class names before Vite loads any snippets. The GitHub
	// themes list corresponding rules in the same order. Only exact color
	// pairs use a class, so unmatched rules can still render inline.
	const palette = new Map([[`${light.fg},${dark.fg}`.toUpperCase(), 'syntax']])

	light.settings.forEach(({ settings }, i) => {
		const other = dark.settings[i]?.settings.foreground

		if (settings.foreground === undefined || other === undefined) {
			return
		}

		const pair = `${settings.foreground},${other}`.toUpperCase()

		if (!palette.has(pair)) {
			palette.set(pair, `s${palette.size}`)
		}
	})

	return { highlighter, palette }
}

/**
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
	return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

/**
 * The line ranges and optional source extension at the end of a snippet file
 * name, as produced by `snippetFileName` in src/schema/code-snippets.ts. The
 * line ranges are the canonical (column-free) form of `lineFragmentRegExp` in
 * src/schema/url.ts.
 */
const snippetFileNameSuffix =
	/\.L\d+(?:-L\d+)?(?:,L\d+(?:-L\d+)?)*(?:\.(?<extension>[^.]+))?\.snippet$/

/**
 * The Shiki language for a snippet file path. Source files without an
 * extension are plain text. Throws for any extension not present in
 * `extensionToLanguage`, since that's either a typo or a new extension that
 * needs to be classified there (as a real language, or as `'text'` if it
 * shouldn't be highlighted).
 *
 * @param {string} filePath
 * @returns {SnippetLanguage}
 */
export function snippetLanguage(filePath) {
	const match = snippetFileNameSuffix.exec(path.basename(filePath))

	if (match === null) {
		throw new Error(`Not a code snippet file name: ${filePath}`)
	}

	const extension = match.groups?.extension

	if (extension === undefined) {
		return 'text'
	}

	if (!Object.hasOwn(extensionToLanguage, extension)) {
		throw new Error(
			`Unknown snippet extension "${extension}" in ${filePath}. Add it to extensionToLanguage in src/utils/vite-plugin-code-snippet-highlight.mjs (as 'text' if it shouldn't be highlighted).`,
		)
	}

	return extensionToLanguage[/** @type {keyof typeof extensionToLanguage} */ (extension)]
}

/**
 * @param {ReadonlySet<string>} files
 */
export function codeSnippetHighlight(files) {
	// Embedded grammars can change how another language is tokenized. Load
	// the languages used by the repository before highlighting the first file
	// so Vite's import order cannot change the colors inside Markdown.
	const loadedLanguages = new Set(
		[...files].filter(file => file.endsWith('.snippet')).map(snippetLanguage),
	)
	/** @type {ReturnType<typeof createSnippetHighlighter> | undefined} */
	let highlighterPromise
	const getHighlighter = () => (highlighterPromise ??= createSnippetHighlighter(loadedLanguages))

	// Vite is a transitive dependency, so use the plugin type exported by Astro.
	/** @satisfies {NonNullable<NonNullable<import('astro').AstroUserConfig['vite']>['plugins']>[number]} */
	const plugin = {
		name: 'walletbeat:code-snippet-highlight',
		enforce: 'pre',
		/** @param {string} id */
		resolveId(id) {
			return id === paletteId ? `\0${paletteId}` : null
		},
		/**
		 * @param {string} id
		 * @returns {Promise<string | null>}
		 */
		async load(id) {
			const [filePath] = id.split('?')

			if (filePath === `\0${paletteId}`) {
				const { palette } = await getHighlighter()

				return [...palette]
					.map(([pair, name]) => `.code-snippet .${name}{color:light-dark(${pair})}`)
					.join('\n')
			}

			if (!filePath.endsWith('.snippet')) {
				return null
			}

			/** @type {import('../schema/code-snippets').StoredSnippetContent} */
			// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
			const content = JSON.parse(await fs.readFile(filePath, 'utf8'))
			const language = snippetLanguage(filePath)
			const { highlighter, palette } = await getHighlighter()

			// A new snippet can introduce a language while the dev server is running.
			if (!loadedLanguages.has(language)) {
				await highlighter.loadLanguage(language)
				loadedLanguages.add(language)
			}

			/** @type {import('../schema/code-snippets').SnippetRow[]} */
			const rows = []

			content.segments.forEach((segment, segmentIndex) => {
				if (segmentIndex > 0) {
					rows.push(['gap'])
				}

				const tokenLines = highlighter.codeToTokensWithThemes(segment.lines.join('\n'), {
					lang: language,
					themes,
					tokenizeTimeLimit: 0,
				})

				tokenLines.forEach((lineTokens, lineIndex) => {
					const lineNumber = segment.startLine + lineIndex
					const html = lineTokens
						.map(token => {
							const light = token.variants.light?.color
							const dark = token.variants.dark?.color

							const text = escapeHtml(token.content)
							const pair = `${light ?? 'inherit'},${dark ?? 'inherit'}`
							const name = palette.get(pair)

							if (name === 'syntax' || (light === undefined && dark === undefined)) {
								return text
							}

							// Generated class names are alphanumeric. Omitting the quotes
							// avoids escaping them in both JSON and the island's HTML.
							return name === undefined
								? `<span style="color:light-dark(${pair})">${text}</span>`
								: `<span class=${name}>${text}</span>`
						})
						.join('')

					const highlighted = content.highlightRanges.some(
						range => lineNumber >= range.first && lineNumber <= range.last,
					)

					rows.push([language === 'text' ? 'text' : 'code', lineNumber, highlighted, html])
				})
			})

			return `export default ${JSON.stringify(rows)}\n`
		},
	}

	return plugin
}
