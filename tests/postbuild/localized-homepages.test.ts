import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { htmlToHast } from 'satteri'
import { describe, expect, it } from 'vitest'

import { ratedSoftwareWallets } from '@/data/software-wallets'
import {
	getLocalizedHomePath,
	hasLocalePrefix,
	LOCALE_METADATA,
	m,
	NON_DEFAULT_LOCALES,
	SUPPORTED_LOCALES,
} from '@/i18n'
import { getRepositoryRoot, normalizePath } from '@/utils/codebase'
import { getWalletUrl } from '@/utils/urls'

import { elements } from './hast-utils'
import { redirects } from './redirects-map'

const dist = process.env.DIST_DIR ?? join(getRepositoryRoot(), 'dist')
const reports = Object.values(ratedSoftwareWallets).map(wallet => getWalletUrl(wallet))

it('mirrors every HTML page exactly once per locale and leaves redirect stubs unprefixed', () => {
	const paths = readdirSync(dist, { recursive: true, encoding: 'utf8' })
		.filter(file => file.endsWith('.html'))
		.map(file => `/${normalizePath(file)}`.replace(/\/index\.html$/, '/'))
	const pages = paths.filter(path => !hasLocalePrefix(path) && !Object.hasOwn(redirects, path))
	const expected = NON_DEFAULT_LOCALES.flatMap(locale =>
		pages.map(path => `/${locale}${path === '/404.html' ? '/404/' : path}`),
	)

	expect(paths.filter(hasLocalePrefix).sort()).toEqual(expected.sort())
})

describe('localized homepages before JavaScript runs', () => {
	it.each(SUPPORTED_LOCALES)('links to each language and each wallet report in %s', locale => {
		const path = getLocalizedHomePath(locale)
		const page = htmlToHast(readFileSync(join(dist, path, 'index.html'), 'utf8'))
		const document = elements(page, 'html')[0]
		const heading = elements(page, 'h1')[0]

		expect(document.properties).toMatchObject({ lang: locale, dir: LOCALE_METADATA[locale].dir })
		expect(heading.properties.ariaLabel).toBe(m.hero_accessibleName({}, { locale }))
		expect(
			elements(heading, 'a')
				.map(link => link.properties.href)
				.sort(),
		).toEqual(['#wallet-comparison', '/about/faq/#who-is-behind-walletbeat'])

		const languages = elements(page, 'nav').find(nav => nav.properties.id === 'languages')
		const comparison = elements(page, 'section').find(
			section => section.properties.id === 'wallet-comparison',
		)

		if (!languages || !comparison) {
			throw new Error(`Missing language navigation or comparison on ${path}`)
		}

		const links = elements(languages, 'a')
		const localeToggle = elements(page, 'button').find(
			button => button.properties.id === 'locale-toggle',
		)
		const localeMenu = elements(page, 'div').find(div => div.properties.id === 'locale-menu')

		expect(localeToggle?.properties).toMatchObject({
			ariaLabel: m.nav_languageLabel({}, { locale }),
			popoverTarget: 'locale-menu',
		})
		const menuLinks = localeMenu ? elements(localeMenu, 'a') : []

		expect(menuLinks.map(link => link.properties.hrefLang).sort()).toEqual(
			[...SUPPORTED_LOCALES].sort(),
		)
		expect(languages.properties.tabIndex).toBe(-1)
		expect(comparison.properties.tabIndex).toBe(-1)
		expect(links).toHaveLength(SUPPORTED_LOCALES.length)
		expect(elements(page, 'input').some(input => input.properties.type === 'search')).toBe(false)

		expect(
			links
				.filter(link => link.properties.ariaCurrent === 'page')
				.map(link => link.properties.href),
		).toEqual([path])

		for (const target of SUPPORTED_LOCALES) {
			const link = links.find(item => item.properties.hrefLang === target)

			const expected = {
				lang: target,
				dir: LOCALE_METADATA[target].dir,
				href: getLocalizedHomePath(target),
			}
			const menuLink = menuLinks.find(item => item.properties.hrefLang === target)

			expect(link?.properties).toMatchObject(expected)
			expect(menuLink?.properties).toMatchObject(expected)
		}

		const groups = elements(comparison, 'details')
		const destinations = groups.flatMap(group =>
			elements(group, 'a').map(link => link.properties.href),
		)

		expect(destinations.sort()).toEqual([...reports].sort())

		const stageLabels = new Map([
			['stage:software-0', m.stages_stage0({}, { locale })],
			['stage:software-0-5', m.stages_stage0_5({}, { locale })],
			['stage:software-1', m.stages_stage1({}, { locale })],
			['stage:software-2', m.stages_stage2({}, { locale })],
			['NO_STAGES', m.stages_noStage({}, { locale })],
			['UNRATED', m.ratings_UNRATED({}, { locale })],
		])
		const badges = elements(comparison, 'data')

		expect(badges).toHaveLength(reports.length)

		for (const badge of badges) {
			const label = badge.children.find(child => child.type === 'text')

			expect(label?.value.trim()).toBe(stageLabels.get(String(badge.properties.value)))
		}
	})
})

describe('legacy unprefixed routes', () => {
	it('falls back to English with a no-JS picker linking to every locale for the page', () => {
		const rawHtml = readFileSync(join(dist, 'about/faq/index.html'), 'utf8')
		const page = htmlToHast(rawHtml)
		const document = elements(page, 'html')[0]
		const noscriptMarkup = /<noscript>([\s\S]*?)<\/noscript>/.exec(rawHtml)?.[1]

		expect(document.properties).toMatchObject({ lang: 'en', dir: 'ltr' })
		expect(noscriptMarkup).toBeDefined()

		const fallback = htmlToHast(noscriptMarkup!)
		const fallbackLinks = elements(fallback, 'a')

		expect(elements(fallback, 'strong')[0]?.children).toEqual(elements(page, 'title')[0].children)

		expect(fallbackLinks.map(link => link.properties.hrefLang).sort()).toEqual(
			[...SUPPORTED_LOCALES].sort(),
		)

		for (const target of SUPPORTED_LOCALES) {
			const link = fallbackLinks.find(item => item.properties.hrefLang === target)

			expect(link?.properties.href).toBe(target === 'en' ? '/about/faq/' : `/${target}/about/faq/`)
		}
	})

	it('keeps the error document independent of the missing URL', () => {
		const html = readFileSync(join(dist, '404.html'), 'utf8')
		const english = elements(htmlToHast(html), 'link').filter(
			link => link.properties.hrefLang === 'en',
		)

		expect(html).not.toContain('id="legacy-locale-menu"')
		expect(english).toHaveLength(1)
		expect(english[0].properties.href).toMatch(/\/404\.html$/)
	})
})
