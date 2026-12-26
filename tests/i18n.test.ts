import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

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

	it('defines valid hero token sequences and intro templates for every locale', () => {
		for (const locale of SUPPORTED_LOCALES) {
			const tokens = getHeroTokens(locale)

			expect(tokens.some(token => token.role === 'link1')).toBe(true)
			expect(tokens.some(token => token.role === 'link2')).toBe(true)
			expect(tokens.some(token => token.role === 'punctuation')).toBe(true)

			const footerSlots = splitTemplateSlots(
				m.footer_madeByTemplate({ contributors: '{contributors}' }, { locale }),
			)

			expect(
				footerSlots.some(segment => segment.kind === 'slot' && segment.name === 'contributors'),
			).toBe(true)
		}
	})

	it('groups every localized hero token exactly once, ending on the punctuation', () => {
		for (const locale of NON_DEFAULT_LOCALES) {
			const tokens = getHeroTokens(locale)
			const stylization = getHeroStylization(locale)
			const indices = stylization.lines.flat()

			expect(
				[...indices].sort((a, b) => a - b),
				`Token coverage in ${locale}`,
			).toEqual(tokens.map((_, index) => index))
			expect(stylization.lines.at(-1)?.at(-1), `Trailing question in ${locale}`).toBe(
				tokens.length - 1,
			)
			expect(tokens.at(-1)?.role, `Question token in ${locale}`).toBe('punctuation')
			expect(Math.abs(stylization.questionRotate), `Question lean in ${locale}`).toBe(14)
			expect(stylization.face.length, `Fallback face in ${locale}`).toBeGreaterThan(0)

			const expectedRotate = LOCALE_METADATA[locale].dir === 'rtl' ? -14 : 14

			expect(stylization.questionRotate, `Mirrored lean in ${locale}`).toBe(expectedRotate)
		}
	})
})
