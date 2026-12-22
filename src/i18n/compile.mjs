import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { compile } from '@inlang/paraglide-js'

const NON_DEFAULT_LOCALES = ['zh-Hans', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'id', 'ur', 'ru', 'de']

export const paraglideUrlPatterns = [
	{
		pattern: '/:path(.*)?',
		localized: [
			...NON_DEFAULT_LOCALES.map(
				locale => /** @type {[string, string]} */ ([locale, `/${locale}/:path(.*)?`]),
			),
			/** @type {[string, string]} */ (['en', '/:path(.*)?']),
		],
	},
]

/**
 * Recursively find the latest file modification timestamp under `dir`.
 * @param {string} dir
 * @returns {number}
 */
function latestMtimeMs(dir) {
	let latest = 0

	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const fullPath = resolve(dir, entry.name)

		if (entry.isDirectory()) {
			latest = Math.max(latest, latestMtimeMs(fullPath))
		} else if (entry.isFile()) {
			latest = Math.max(latest, statSync(fullPath).mtimeMs)
		}
	}

	return latest
}

/**
 * Compile Paraglide JS message functions and runtime into `src/generated/paraglide`.
 * Uses a fast mtime check so repeated `astro.config.mjs` evaluations stay cheap.
 *
 * @param {string} rootDir
 */
export async function ensureParaglideCompiled(rootDir) {
	const i18nDir = resolve(rootDir, 'src', 'i18n')
	const projectDir = resolve(i18nDir, 'project.inlang')
	const messagesDir = resolve(i18nDir, 'messages')
	const outdir = resolve(rootDir, 'src', 'generated', 'paraglide')
	const markerFile = resolve(outdir, 'messages.js')
	const runtimeFile = resolve(outdir, 'runtime.js')

	if (existsSync(markerFile) && existsSync(runtimeFile)) {
		const outMtime = Math.min(statSync(markerFile).mtimeMs, statSync(runtimeFile).mtimeMs)
		const srcMtime = Math.max(latestMtimeMs(projectDir), latestMtimeMs(messagesDir))

		if (outMtime > srcMtime) {
			return
		}
	}

	await compile({
		project: projectDir,
		outdir,
		outputStructure: 'message-modules',
		emitTsDeclarations: true,
		emitGitIgnore: false,
		emitPrettierIgnore: false,
		emitReadme: false,
		includeEslintDisableComment: true,
		strategy: ['url', 'globalVariable', 'baseLocale'],
		isServer: "typeof window === 'undefined'",
		isDevelopment: 'false',
		urlPatterns: paraglideUrlPatterns,
	})

	// Paraglide emits TypeScript `export type` aliases alongside the original
	// JSDoc `@typedef` comments, which triggers `ts(80009)` hints in `astro check`.
	for (const dtsName of ['runtime.d.ts', 'server.d.ts']) {
		const dtsPath = resolve(outdir, dtsName)

		if (existsSync(dtsPath)) {
			const cleaned = readFileSync(dtsPath, 'utf8').replace(
				/\/\*\*(?:(?!\*\/)[\s\S])*?@typedef(?:(?!\*\/)[\s\S])*?\*\/\s*/g,
				'',
			)

			writeFileSync(dtsPath, cleaned, 'utf8')
		}
	}
}
