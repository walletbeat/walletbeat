import { m } from '@/generated/paraglide/messages'
import {
	baseLocale,
	getLocale,
	getTextDirection,
	locales,
	setLocale,
} from '@/generated/paraglide/runtime'
import { Rating } from '@/schema/attributes'

export { baseLocale, getLocale, getTextDirection, locales, m, setLocale }

export const SUPPORTED_LOCALES = locales

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = baseLocale

export const NON_DEFAULT_LOCALES = SUPPORTED_LOCALES.filter(
	(locale): locale is Exclude<Locale, 'en'> => locale !== DEFAULT_LOCALE,
)

export interface LocaleInfo {
	readonly code: Locale
	readonly dir: 'ltr' | 'rtl'
	readonly ogLocale: string
	readonly hasSpMonoriumCoverage: boolean
}

export const LOCALE_METADATA: Record<Locale, LocaleInfo> = {
	en: {
		code: 'en',
		dir: 'ltr',
		ogLocale: 'en_US',
		hasSpMonoriumCoverage: true,
	},
	'zh-Hans': {
		code: 'zh-Hans',
		dir: 'ltr',
		ogLocale: 'zh_CN',
		hasSpMonoriumCoverage: false,
	},
	hi: {
		code: 'hi',
		dir: 'ltr',
		ogLocale: 'hi_IN',
		hasSpMonoriumCoverage: false,
	},
	es: {
		code: 'es',
		dir: 'ltr',
		ogLocale: 'es_ES',
		hasSpMonoriumCoverage: true,
	},
	ar: {
		code: 'ar',
		dir: 'rtl',
		ogLocale: 'ar_AR',
		hasSpMonoriumCoverage: false,
	},
	fr: {
		code: 'fr',
		dir: 'ltr',
		ogLocale: 'fr_FR',
		hasSpMonoriumCoverage: true,
	},
	bn: {
		code: 'bn',
		dir: 'ltr',
		ogLocale: 'bn_BD',
		hasSpMonoriumCoverage: false,
	},
	pt: {
		code: 'pt',
		dir: 'ltr',
		ogLocale: 'pt_PT',
		hasSpMonoriumCoverage: true,
	},
	id: {
		code: 'id',
		dir: 'ltr',
		ogLocale: 'id_ID',
		hasSpMonoriumCoverage: true,
	},
	ur: {
		code: 'ur',
		dir: 'rtl',
		ogLocale: 'ur_PK',
		hasSpMonoriumCoverage: false,
	},
	ru: {
		code: 'ru',
		dir: 'ltr',
		ogLocale: 'ru_RU',
		hasSpMonoriumCoverage: false,
	},
	de: {
		code: 'de',
		dir: 'ltr',
		ogLocale: 'de_DE',
		hasSpMonoriumCoverage: true,
	},
}

const localeSet = new Set<string>(SUPPORTED_LOCALES)

export function isLocale(value: string | undefined | null): value is Locale {
	return typeof value === 'string' && localeSet.has(value)
}

export function getLocaleNativeName(locale: Locale): string {
	return m.locale_nativeName({}, { locale })
}

/**
 * Resolve the active locale from `Astro.currentLocale` or an exact BCP 47 path prefix.
 * Case-sensitive: `/zh-hans/` does not match `zh-Hans`.
 */
export function resolveLocale(astroCurrentLocale?: string, pathname?: string): Locale {
	if (isLocale(astroCurrentLocale)) {
		return astroCurrentLocale
	}

	if (pathname !== undefined) {
		const firstSegment = pathname.split('/').find(segment => segment.length > 0)

		if (isLocale(firstSegment)) {
			return firstSegment
		}
	}

	return DEFAULT_LOCALE
}

export function getLocalizedHomePath(locale: Locale): string {
	return locale === DEFAULT_LOCALE ? '/' : `/${locale}/`
}

/**
 * Build a language-switch href keeping the untranslated remainder path, query, and hash.
 * Works purely from paths so static `<a href>` links function with JavaScript disabled.
 */
export function getLocaleSwitchHref(
	pathname: string,
	currentLocale: Locale,
	targetLocale: Locale,
): string {
	let remainder = pathname.startsWith('/') ? pathname : `/${pathname}`

	if (currentLocale !== DEFAULT_LOCALE) {
		const prefix = `/${currentLocale}`

		if (remainder === prefix || remainder === `${prefix}/`) {
			remainder = '/'
		} else if (remainder.startsWith(`${prefix}/`)) {
			remainder = remainder.slice(prefix.length)
		}
	}

	if (targetLocale === DEFAULT_LOCALE) {
		return remainder
	}

	return remainder === '/' ? `/${targetLocale}/` : `/${targetLocale}${remainder}`
}

export type HeroTokenRole = 'link1' | 'link2' | 'muted' | 'punctuation'

export interface HeroToken {
	readonly role: HeroTokenRole
	readonly text: string
}

function isHeroTokenRole(value: string): value is HeroTokenRole {
	return value === 'link1' || value === 'link2' || value === 'muted' || value === 'punctuation'
}

export function getHeroTokens(locale: Locale): HeroToken[] {
	const raw = m.hero_tokens({}, { locale })

	return raw.split('|').map(part => {
		const separatorIndex = part.indexOf(':')

		if (separatorIndex === -1) {
			throw new Error(`Invalid hero token in ${locale}: ${part}`)
		}

		const role = part.slice(0, separatorIndex)
		const text = part.slice(separatorIndex + 1)

		if (!isHeroTokenRole(role)) {
			throw new Error(`Invalid hero token role "${role}" in ${locale}`)
		}

		return { role, text }
	})
}

export interface HeroStylization {
	/**
	 * Token indices grouped into nowrap display lines, in logical order. The
	 * final group always ends with the punctuation token.
	 */
	readonly lines: readonly (readonly number[])[]
	/** Scale of the oversized question glyph relative to the phrase. */
	readonly questionScale: number
	/** Logical inline gap between the phrase and the question glyph, in em. */
	readonly questionGap: number
	/** Rotation of the question glyph; mirrored for RTL locales. */
	readonly questionRotate: number
	/** Line height of the heading; Nastaliq needs a taller measure. */
	readonly leading: number
	/** Whether cap-height trimming is safe for the script. */
	readonly trim: boolean
	/** Font stack for the heading when SP Monorium lacks the script. */
	readonly face: string
}

const SP_MONORIUM_FACE =
	'var(--fontFamily-spMonorium), var(--fontFamily-spaceGrotesk), system-ui, sans-serif'

const LATIN_STYLIZATION = {
	questionScale: 1.08,
	questionGap: 0.21,
	questionRotate: 14,
	leading: 1.1,
	trim: true,
	face: SP_MONORIUM_FACE,
} as const

const HERO_STYLES: Record<Exclude<Locale, 'en'>, HeroStylization> = {
	es: {
		...LATIN_STYLIZATION,
		lines: [
			[0, 1, 2],
			[3, 4, 5],
		],
	},
	fr: {
		...LATIN_STYLIZATION,
		lines: [
			[0, 1],
			[2, 3, 4],
		],
	},
	pt: {
		...LATIN_STYLIZATION,
		lines: [
			[0, 1],
			[2, 3, 4],
		],
	},
	id: {
		...LATIN_STYLIZATION,
		lines: [
			[0, 1],
			[2, 3],
		],
	},
	de: {
		...LATIN_STYLIZATION,
		lines: [
			[0, 1],
			[2, 3],
		],
	},
	'zh-Hans': {
		lines: [
			[0, 1],
			[2, 3],
		],
		questionScale: 1.08,
		questionGap: 0.21,
		questionRotate: 14,
		leading: 1.2,
		trim: false,
		face: "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif",
	},
	hi: {
		lines: [
			[0, 1, 2],
			[3, 4],
		],
		questionScale: 1.08,
		questionGap: 0.21,
		questionRotate: 14,
		leading: 1.2,
		trim: false,
		face: "'Kohinoor Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif",
	},
	ar: {
		lines: [
			[0, 1],
			[2, 3],
		],
		questionScale: 1.28,
		questionGap: 0.21,
		questionRotate: -14,
		leading: 1.2,
		trim: false,
		face: "'Geeza Pro', 'Noto Sans Arabic', 'Segoe UI', Tahoma, sans-serif",
	},
	bn: {
		lines: [
			[0, 1],
			[2, 3],
		],
		questionScale: 1.08,
		questionGap: 0.21,
		questionRotate: 14,
		leading: 1.2,
		trim: false,
		face: "'Kohinoor Bangla', 'Noto Sans Bengali', 'Nirmala UI', sans-serif",
	},
	ur: {
		lines: [
			[0, 1],
			[2, 3],
		],
		questionScale: 1.28,
		questionGap: 0.21,
		questionRotate: -14,
		leading: 1.3,
		trim: false,
		face: "'Noto Nastaliq Urdu', 'Geeza Pro', 'Noto Sans Arabic', Tahoma, sans-serif",
	},
	ru: {
		lines: [
			[0, 1],
			[2, 3],
		],
		questionScale: 1.08,
		questionGap: 0.21,
		questionRotate: 14,
		leading: 1.1,
		trim: false,
		face: 'var(--fontFamily-spaceGrotesk), system-ui, sans-serif',
	},
}

/** The localized hero mirrors the English composition without encoding its word order. */
export function getHeroStylization(locale: Exclude<Locale, 'en'>): HeroStylization {
	return HERO_STYLES[locale]
}

export type TemplateSegment =
	| { readonly kind: 'text'; readonly value: string }
	| { readonly kind: 'slot'; readonly name: string }

/**
 * Split a `{slot}` template into ordered text and slot segments so `.astro`
 * components can render real `<a>` elements in any language's word order.
 */
export function splitTemplateSlots(template: string): TemplateSegment[] {
	const segments: TemplateSegment[] = []
	const re = /\{([A-Za-z0-9_]+)\}/g
	let lastIndex = 0

	for (const match of template.matchAll(re)) {
		const index = match.index ?? 0

		if (index > lastIndex) {
			segments.push({ kind: 'text', value: template.slice(lastIndex, index) })
		}

		const name = match[1]

		if (name) {
			segments.push({ kind: 'slot', name })
		}

		lastIndex = index + match[0].length
	}

	if (lastIndex < template.length) {
		segments.push({ kind: 'text', value: template.slice(lastIndex) })
	}

	return segments
}

export function localizedRatingLabel(rating: Rating, locale?: Locale): string {
	const options = locale ? { locale } : undefined

	switch (rating) {
		case Rating.PASS:
			return m.ratings_PASS({}, options)
		case Rating.PARTIAL:
			return m.ratings_PARTIAL({}, options)
		case Rating.FAIL:
			return m.ratings_FAIL({}, options)
		case Rating.UNRATED:
			return m.ratings_UNRATED({}, options)
		case Rating.EXEMPT:
			return m.ratings_EXEMPT({}, options)
	}
}

export function localizedStageLabel(stageId: string, fallback: string, locale?: Locale): string {
	const options = locale ? { locale } : undefined

	switch (stageId) {
		case 'stage:0':
		case '0':
			return m.stages_stage0({}, options)
		case 'stage:0.5':
		case '0.5':
			return m.stages_stage0_5({}, options)
		case 'stage:1':
		case '1':
			return m.stages_stage1({}, options)
		case 'stage:2':
		case '2':
			return m.stages_stage2({}, options)
		default:
			return fallback
	}
}

export function localizedAttributeGroupName(
	groupId: string,
	fallback: string,
	locale?: Locale,
): string {
	const options = locale ? { locale } : undefined

	switch (groupId) {
		case 'security':
			return m.groups_security({}, options)
		case 'privacy':
			return m.groups_privacy({}, options)
		case 'selfSovereignty':
			return m.groups_selfSovereignty({}, options)
		case 'transparency':
			return m.groups_transparency({}, options)
		case 'ecosystem':
			return m.groups_ecosystem({}, options)
		case 'maintenance':
			return m.groups_maintenance({}, options)
		default:
			return fallback
	}
}
