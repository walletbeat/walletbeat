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

export const LOCALE_STORAGE_KEY = 'walletbeat-locale'

/** Whether the pathname starts with one of the translated locale prefixes. */
export function hasLocalePrefix(pathname: string): boolean {
	const firstSegment = pathname.split('/').find(segment => segment.length > 0)

	return isLocale(firstSegment) && firstSegment !== DEFAULT_LOCALE
}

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

	if (/^\/404(?:\.html|\/index\.html|\/)?$/.test(remainder)) {
		return targetLocale === DEFAULT_LOCALE ? '/404.html' : `/${targetLocale}/404/`
	}

	if (targetLocale === DEFAULT_LOCALE) {
		return remainder
	}

	return remainder === '/' ? `/${targetLocale}/` : `/${targetLocale}${remainder}`
}

export type HeroTokenRole = 'link1' | 'link2' | 'muted' | 'punctuation'

export interface HeroToken {
	readonly role: HeroTokenRole
	readonly separator: string
	readonly text: string
}

function isHeroTokenRole(value: string): value is HeroTokenRole {
	return value === 'link1' || value === 'link2' || value === 'muted' || value === 'punctuation'
}

export function getHeroTokens(locale: Locale): HeroToken[] {
	const raw = m.hero_tokens({}, { locale })
	let followsWord = false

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

		const separator = followsWord && role !== 'punctuation' && locale !== 'zh-Hans' ? ' ' : ''

		followsWord = role !== 'punctuation'

		return { role, separator, text }
	})
}

/** Measurements in em at the heading's base font size. */
interface HeroComposition {
	/** Split the logical token sequence here when the title needs two lines. */
	readonly split: number
	/** Relative type sizes for the two stacked phrases, in reading order. */
	readonly lineSizes?: readonly [number, number]
	/** Width of the wider phrase, or null if the question stays on one line. */
	readonly stacked: number | null
	/** Width of both groups at their inline link and supporting sizes. */
	readonly inline: number
	readonly leading: number
	readonly cap: number
	readonly font: {
		readonly script: string
		readonly adjust: number
		readonly fallback: string
	} | null
}

const latin = { split: 2, cap: 0.8, leading: 1.1, font: null }
const arabic = {
	split: 2,
	cap: 0.74,
	leading: 1.31,
	font: {
		script: 'Arabic',
		adjust: 100,
		fallback: "'Geeza Pro', 'Noto Sans Arabic', Tahoma, sans-serif",
	},
}

// Reserve the wider of the heading and fallback faces, including spacing.
// Chinese fallback glyphs can occupy a full em while the subset loads.
const HERO_STYLES: Record<Locale, HeroComposition> = {
	en: { ...latin, stacked: 7.755, inline: 15.212 },
	es: { ...latin, split: 3, lineSizes: [1.15, 1], stacked: 9.4, inline: 17.96 },
	fr: { ...latin, lineSizes: [1.23, 1], stacked: 11.4, inline: 20.42 },
	pt: { ...latin, lineSizes: [1.19, 1], stacked: 8.2, inline: 15.69 },
	id: { ...latin, lineSizes: [1, 1.26], stacked: 9.9, inline: 17.53 },
	de: { ...latin, lineSizes: [1.19, 1], stacked: 7.65, inline: 14.2 },
	ar: { ...arabic, lineSizes: [1, 1.08], stacked: 3.9, inline: 7.8 },
	ur: { ...arabic, lineSizes: [1.24, 1], stacked: 6.14, inline: 10.74 },
	'zh-Hans': {
		split: 2,
		stacked: null,
		inline: 6.24,
		cap: 0.88,
		leading: 1.2,
		font: {
			script: 'Han',
			adjust: 100,
			fallback: "'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif",
		},
	},
	hi: {
		split: 2,
		lineSizes: [1, 1.08],
		stacked: 5.68,
		inline: 10.39,
		cap: 0.74,
		leading: 1.23,
		font: {
			script: 'Devanagari',
			adjust: 110,
			fallback: "'Kohinoor Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif",
		},
	},
	bn: {
		split: 2,
		lineSizes: [1, 1.09],
		stacked: 6.34,
		inline: 12.58,
		cap: 0.74,
		leading: 1.26,
		font: {
			script: 'Bengali',
			adjust: 110,
			fallback: "'Kohinoor Bangla', 'Noto Sans Bengali', 'Nirmala UI', sans-serif",
		},
	},
	ru: {
		split: 2,
		lineSizes: [1.24, 1],
		stacked: 8.87,
		inline: 15.72,
		cap: 0.8,
		leading: 1.1,
		font: {
			script: 'Cyrillic',
			adjust: 100,
			fallback: 'system-ui, sans-serif',
		},
	},
}

// The artwork's apex and dot are off the optical axis. Fit the whole ink
// outline, including the dot, in the 46 by 80 English frame. Apply the
// rotation once, in SVG coordinates independent of CSS writing direction.
const QUESTION_ANGLE = 19

export function getHeroStylization(locale: Locale) {
	const style = HERO_STYLES[locale]
	const tokens = getHeroTokens(locale)
	const hasOpeningMark = tokens[0]?.role === 'punctuation'
	const rtl = LOCALE_METADATA[locale].dir === 'rtl'
	const questionAngle = rtl ? -QUESTION_ANGLE : QUESTION_ANGLE
	const aspect = 46 / 80
	const frenchSpace = locale === 'fr' ? 0.05 : 0
	const [firstSize, secondSize] = style.lineSizes ?? [1, 1]
	const lineGap = style.leading - style.cap
	const stackedHeight = (firstSize + secondSize) * style.cap + lineGap
	const stackedMark = stackedHeight * 1.08 * aspect + 0.21 + frenchSpace
	const inlineMark = style.cap * 1.12 * 1.28 * aspect + 0.16 + frenchSpace
	const count = hasOpeningMark ? 2 : 1
	const inlineWidth = style.inline + count * inlineMark + 0.08

	return {
		...style,
		firstSize,
		secondSize,
		lines: [tokens.slice(0, style.split), tokens.slice(style.split)],
		hasOpeningMark,
		questionAngle,
		useSpMark: tokens.at(-1)?.text.trim() === '?',
		stackedMark,
		inlineMark,
		headingWidth: style.stacked === null ? inlineWidth : style.stacked + count * stackedMark,
		inlineAt: style.stacked === null ? 0 : inlineWidth,
	}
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
		case 'stage:software-0':
			return m.stages_stage0({}, options)
		case 'stage:software-0-5':
			return m.stages_stage0_5({}, options)
		case 'stage:software-1':
			return m.stages_stage1({}, options)
		case 'stage:software-2':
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
