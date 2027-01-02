import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { create as createFont } from 'fontkitten'
import { describe, expect, it } from 'vitest'

import { allWallets } from '@/data/wallets'
import {
	DEFAULT_LOCALE,
	getHeroStylization,
	getHeroTokens,
	getLocaleSwitchHref,
	getLocalizedHomePath,
	isLocale,
	LOCALE_METADATA,
	m,
	NON_DEFAULT_LOCALES,
	resolveLocale,
	splitTemplateSlots,
	SUPPORTED_LOCALES,
} from '@/i18n'
import { getRepositoryRoot } from '@/utils/codebase'

const PLACEHOLDER_RE = /\{([A-Za-z0-9_]+)\}/g

describe('i18n locale contract', () => {
	it('defines the twelve supported locales with unprefixed English default', () => {
		expect(DEFAULT_LOCALE).toBe('en')
		expect(SUPPORTED_LOCALES).toHaveLength(12)
		expect(NON_DEFAULT_LOCALES).toHaveLength(11)
		expect(getLocalizedHomePath('en')).toBe('/')
		expect(getLocalizedHomePath('zh-Hans')).toBe('/zh-Hans/')
		expect(getLocalizedHomePath('ar')).toBe('/ar/')
		expect(getLocalizedHomePath('ur')).toBe('/ur/')
	})

	it('marks only Arabic and Urdu as RTL', () => {
		for (const locale of SUPPORTED_LOCALES) {
			const expectedDir = locale === 'ar' || locale === 'ur' ? 'rtl' : 'ltr'

			expect(LOCALE_METADATA[locale].dir).toBe(expectedDir)
		}
	})

	it('resolves exact BCP 47 prefixes case-sensitively without alias matching', () => {
		expect(resolveLocale(undefined, '/')).toBe('en')
		expect(resolveLocale(undefined, '/metamask/')).toBe('en')
		expect(resolveLocale(undefined, '/zh-Hans/')).toBe('zh-Hans')
		expect(resolveLocale(undefined, '/zh-hans/')).toBe('en')
		expect(resolveLocale(undefined, '/en/')).toBe('en')
		expect(resolveLocale('es', '/es/')).toBe('es')
		expect(isLocale('zh-Hans')).toBe(true)
		expect(isLocale('zh-hans')).toBe(false)
	})

	it('preserves untranslated remainder paths when switching locales', () => {
		expect(getLocaleSwitchHref('/', 'en', 'es')).toBe('/es/')
		expect(getLocaleSwitchHref('/es/', 'es', 'en')).toBe('/')
		expect(getLocaleSwitchHref('/es/', 'es', 'zh-Hans')).toBe('/zh-Hans/')
		expect(getLocaleSwitchHref('/metamask/', 'en', 'ar')).toBe('/ar/metamask/')
		expect(getLocaleSwitchHref('/ar/metamask/', 'ar', 'en')).toBe('/metamask/')
	})

	it('uses the special error document only at the locale root', () => {
		for (const locale of NON_DEFAULT_LOCALES) {
			expect(getLocaleSwitchHref('/404.html', 'en', locale)).toBe(`/${locale}/404/`)
			expect(getLocaleSwitchHref(`/${locale}/404/`, locale, 'en')).toBe('/404.html')
			expect(getLocaleSwitchHref(`/${locale}/wallet/eip/404/`, locale, 'en')).toBe(
				'/wallet/eip/404/',
			)
		}
	})

	it('has no prefix collision with any wallet ID', () => {
		const walletIds = new Set(Object.values(allWallets).map(wallet => wallet.metadata.id))

		for (const locale of SUPPORTED_LOCALES) {
			expect(walletIds.has(locale)).toBe(false)
		}
	})
})

function isStringRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseCatalogFile(filePath: string): Record<string, unknown> {
	const parsed: unknown = JSON.parse(readFileSync(filePath, 'utf8'))

	if (!isStringRecord(parsed)) {
		throw new Error(`Expected JSON object in ${filePath}`)
	}

	return parsed
}

describe('i18n message catalogs', () => {
	const messagesDir = join(getRepositoryRoot(), 'src', 'i18n', 'messages')
	const files = readdirSync(messagesDir).filter(file => file.endsWith('.json'))
	const catalogs = new Map<string, Record<string, unknown>>(
		files.map(file => [file.replace(/\.json$/, ''), parseCatalogFile(join(messagesDir, file))]),
	)

	it('provides identical keys and matching placeholders across all twelve locales', () => {
		const base = catalogs.get('en')

		expect(base).toBeDefined()

		const baseKeys = Object.keys(base ?? {}).sort()

		for (const locale of SUPPORTED_LOCALES) {
			const entry = catalogs.get(locale)

			expect(entry, `Missing message catalog for ${locale}`).toBeDefined()
			expect(Object.keys(entry ?? {}).sort()).toEqual(baseKeys)

			for (const key of baseKeys) {
				const baseVal = base?.[key]
				const locVal = entry?.[key]

				expect(typeof locVal).toBe('string')
				expect(String(locVal).trim().length).toBeGreaterThan(0)

				const baseVars = Array.from(
					String(baseVal).matchAll(PLACEHOLDER_RE),
					match => match[1],
				).sort()
				const locVars = Array.from(
					String(locVal).matchAll(PLACEHOLDER_RE),
					match => match[1],
				).sort()

				expect(locVars, `Placeholder mismatch in ${locale}.${key}`).toEqual(baseVars)
			}
		}
	})

	it('keeps each link exactly once when translators reorder the text', () => {
		const links = {
			hero_intro1_lead: ['brand', 'hardware', 'software', 'standards'],
			hero_intro2_lead: ['criteria', 'impact', 'news', 'ratings', 'tools', 'values'],
			footer_madeByTemplate: ['contributors'],
		}

		for (const [locale, catalog] of catalogs) {
			for (const [key, expected] of Object.entries(links)) {
				const slots = splitTemplateSlots(String(catalog[key])).flatMap(segment =>
					segment.kind === 'slot' ? [segment.name] : [],
				)

				expect(slots.sort(), `Link targets in ${locale}.${key}`).toEqual(expected)
			}
		}
	})

	it('keeps each complete question in logical order across both phrase groups', () => {
		for (const locale of SUPPORTED_LOCALES) {
			const style = getHeroStylization(locale)
			const tokens = getHeroTokens(locale)

			expect(style.lines.flat(), locale).toEqual(tokens)
			expect(style.lines, locale).toHaveLength(2)

			for (const line of style.lines) {
				expect(
					line.some(token => token.role !== 'punctuation'),
					locale,
				).toBe(true)
			}

			expect(style.hasOpeningMark, locale).toBe(tokens[0]?.role === 'punctuation')
			expect(style.lines.at(-1)?.at(-1)?.role, locale).toBe('punctuation')
			expect(
				tokens.slice(1, -1).some(token => token.role === 'punctuation'),
				locale,
			).toBe(false)
		}
	})

	it('preserves native punctuation and the accessible heading in logical token order', () => {
		for (const locale of SUPPORTED_LOCALES) {
			const tokens = getHeroTokens(locale)
			const heading = tokens.map(token => token.separator + token.text).join('')

			expect(
				tokens.every(token => token.text.trim().length > 0),
				locale,
			).toBe(true)
			expect(heading, `Accessible heading in ${locale}`).toBe(m.hero_accessibleName({}, { locale }))
			expect(m.hero_title({}, { locale }), `Page title in ${locale}`).toContain(heading)
			expect(
				tokens.filter(token => token.role === 'link1'),
				`Who link in ${locale}`,
			).toHaveLength(1)
			expect(
				tokens.filter(token => token.role === 'link2'),
				`Wallet link in ${locale}`,
			).toHaveLength(1)
			expect(tokens.filter(token => token.role === 'punctuation').map(token => token.text)).toEqual(
				locale === 'es'
					? ['¿', '?']
					: [
							locale === 'zh-Hans'
								? '\uff1f'
								: locale === 'ar' || locale === 'ur'
									? '\u061f'
									: locale === 'fr'
										? '\u202f?'
										: '?',
						],
			)
		}
	})

	it('reserves each mark and mirrors the same tilt for RTL', () => {
		const english = getHeroStylization('en')

		expect(english.questionAngle).toBe(19)

		for (const locale of SUPPORTED_LOCALES) {
			const style = getHeroStylization(locale)
			const { dir, hasSpMonoriumCoverage } = LOCALE_METADATA[locale]
			const marks = getHeroTokens(locale).filter(token => token.role === 'punctuation')

			expect(style.questionAngle, locale).toBe(
				dir === 'rtl' ? -english.questionAngle : english.questionAngle,
			)
			expect(style.useSpMark, locale).toBe(marks.at(-1)?.text.trim() === '?')

			if (style.stacked === null) {
				expect(style.inlineAt, locale).toBe(0)
				expect(style.headingWidth, locale).toBeGreaterThanOrEqual(
					style.inline + marks.length * style.inlineMark,
				)
				continue
			}

			expect(style.headingWidth - style.stacked, locale).toBeCloseTo(
				marks.length * style.stackedMark,
			)
			expect(style.inlineAt - style.inline, locale).toBeGreaterThanOrEqual(
				marks.length * style.inlineMark,
			)
			expect(style.inlineAt, locale).toBeGreaterThan(style.headingWidth)
			expect(style.font === null, locale).toBe(hasSpMonoriumCoverage)
		}
	})

	it('covers the displayed heading and punctuation with the bundled fonts', () => {
		const readFont = (path: string, leading?: number) => {
			const font = createFont(readFileSync(join(getRepositoryRoot(), path)))

			if (font.isCollection) {
				throw new Error(`Expected one font in ${path}`)
			}

			// Oversized font metrics let the next line intercept clicks on the first.
			if (leading !== undefined) {
				const line = leading * font.unitsPerEm
				const { typoAscender, typoDescender, typoLineGap } = font['OS/2']

				expect(font.ascent - font.descent + font.lineGap, path).toBeLessThanOrEqual(line)
				expect(typoAscender - typoDescender + typoLineGap, path).toBeLessThanOrEqual(line)
			}

			return new Set(font.characterSet.map(point => String.fromCodePoint(point)))
		}
		const monorium = readFont('src/assets/fonts/sp-monorium-regular.woff2')

		for (const locale of SUPPORTED_LOCALES) {
			const style = getHeroStylization(locale)
			const face = style.font
				? readFont(`public/fonts/hero/${style.font.script.toLowerCase()}.woff2`, style.leading)
				: monorium

			for (const token of style.lines.flat()) {
				const glyphs = token.role === 'punctuation' && style.useSpMark ? monorium : face
				const text = locale === 'ru' ? token.text.toUpperCase() : token.text

				expect(
					[...text.trim()].filter(char => !glyphs.has(char)),
					locale,
				).toEqual([])
			}
		}
	})
})
