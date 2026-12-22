import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { htmlToHast } from 'satteri'
import { describe, expect, it } from 'vitest'

import { ratedSoftwareWallets } from '@/data/software-wallets'
import { getLocalizedHomePath, LOCALE_METADATA, m, SUPPORTED_LOCALES } from '@/i18n'
import { getRepositoryRoot } from '@/utils/codebase'
import { getWalletUrl } from '@/utils/urls'

import { elements } from './hast-utils'

const dist = process.env.DIST_DIR ?? join(getRepositoryRoot(), 'dist')
const reports = Object.values(ratedSoftwareWallets).map(wallet => getWalletUrl(wallet))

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
		const jump = elements(page, 'a').find(link => link.properties.href === '#languages')

		expect(jump?.properties.ariaLabel).toBe(m.nav_languageLabel({}, { locale }))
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

			expect(link?.properties).toMatchObject({
				lang: target,
				dir: LOCALE_METADATA[target].dir,
				href: getLocalizedHomePath(target),
			})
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
