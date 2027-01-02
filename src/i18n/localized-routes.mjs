import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'

const SKIPPED_PATTERNS = new Set(['', '404'])

/**
 * Astro route patterns and ESM specifiers both use URL separators.
 * @param {string} from
 * @param {string} to
 */
function relativeUrlPath(from, to) {
	return relative(from, to).split(sep).join('/')
}

/**
 * Recursively collect Astro page files below `dir`, as paths relative to `root`.
 * @param {string} root
 * @param {string} dir
 * @returns {string[]}
 */
function collectPages(root, dir) {
	/** @type {string[]} */
	const pages = []

	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const fullPath = resolve(dir, entry.name)

		if (entry.isDirectory()) {
			pages.push(...collectPages(root, fullPath))
		} else if (entry.isFile() && entry.name.endsWith('.astro')) {
			pages.push(relativeUrlPath(root, fullPath))
		}
	}

	return pages.sort()
}

/**
 * Write one Astro entrypoint per page that renders the original page for every
 * non-default locale. The original page reads the active locale from the URL,
 * so its shell, metadata, and language links resolve in the generated route.
 *
 * @param {string} rootDir
 * @returns {Array<{ pattern: string, entrypoint: string }>}
 */
export function getLocalizedRouteMirrors(rootDir) {
	const pagesDir = resolve(rootDir, 'src', 'pages')
	const generatedDir = resolve(rootDir, '.astro', 'localized-pages')
	const i18nImport = relativeUrlPath(generatedDir, resolve(rootDir, 'src', 'i18n', 'index.ts'))

	mkdirSync(generatedDir, { recursive: true })

	return collectPages(pagesDir, pagesDir)
		.filter(page => !page.startsWith('[locale]/'))
		.map(page => {
			const withoutExtension = page.slice(0, -'.astro'.length)
			const pattern = withoutExtension === 'index' ? '' : withoutExtension.replace(/\/index$/, '')

			if (SKIPPED_PATTERNS.has(pattern)) {
				return null
			}

			const source = resolve(pagesDir, page)
			const sourceCode = readFileSync(source, 'utf8')
			const hasStaticPaths = /\bexport\s+(?:async\s+)?(?:function|const)\s+getStaticPaths\b/.test(
				sourceCode,
			)

			const name = withoutExtension.replace(/[^A-Za-z0-9]+/g, '_')
			const entrypoint = resolve(generatedDir, `${name}.astro`)

			const sourceImport = relativeUrlPath(generatedDir, source)
			const staticPaths = hasStaticPaths
				? [
						`import { getStaticPaths as getOriginalStaticPaths } from '${sourceImport}'`,
						`import { NON_DEFAULT_LOCALES } from '${i18nImport}'`,
						'',
						'export async function getStaticPaths(options) {',
						'\tconst paths = await getOriginalStaticPaths(options)',
						'\treturn paths.flatMap(path =>',
						'\t\tNON_DEFAULT_LOCALES.map(locale => ({',
						'\t\t\tparams: { ...path.params, locale },',
						'\t\t\tprops: path.props,',
						'\t\t})),',
						'\t)',
						'}',
					]
				: [
						`import { NON_DEFAULT_LOCALES } from '${i18nImport}'`,
						'',
						'export function getStaticPaths() {',
						'\treturn NON_DEFAULT_LOCALES.map(locale => ({ params: { locale } }))',
						'}',
					]

			const frontmatter = [`import Original from '${sourceImport}'`, ...staticPaths]

			const content = `---\n${frontmatter.join('\n')}\n---\n\n<Original {...Astro.props} />\n`
			const previous = (() => {
				try {
					return readFileSync(entrypoint, 'utf8')
				} catch {
					return null
				}
			})()

			if (previous !== content) {
				writeFileSync(entrypoint, content, 'utf8')
			}

			return {
				pattern: `/[locale]/${pattern}`,
				entrypoint,
			}
		})
		.filter(route => route !== null)
}

/** @returns {import('astro').AstroIntegration} */
export function localizedRoutes() {
	const rootDir = process.cwd()
	const mirrors = getLocalizedRouteMirrors(rootDir)

	return {
		name: 'walletbeat-localized-route-mirrors',
		hooks: {
			'astro:config:setup': ({ injectRoute }) => {
				for (const mirror of mirrors) {
					injectRoute({ pattern: mirror.pattern, entrypoint: mirror.entrypoint })
				}
			},
		},
	}
}
