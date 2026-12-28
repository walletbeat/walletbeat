import type { Page } from '@playwright/test'
import { register } from 'tsx/esm/api'

import { expect, test } from '@/tests/browser/verified-test'
import type { WalletContentCase } from '@/tests/utils/wallet-page-content'

async function assertSelectedContent(page: Page, expected: WalletContentCase) {
	const actual = await page.locator('main section.attribute[data-rating]').evaluateAll(sections =>
		sections.map(section => ({
			id: section.id,
			name: section.getAttribute('aria-label'),
			rating: section.getAttribute('data-rating'),
			badges: Array.from(section.querySelectorAll(':scope > details > summary data[value]')).map(
				badge => badge.getAttribute('value'),
			),
		})),
	)

	expect(actual.map(attribute => attribute.id).sort()).toEqual(
		expected.attributes.map(attribute => attribute.id).sort(),
	)

	for (const attribute of expected.attributes) {
		const rendered = actual.find(item => item.id === attribute.id)!

		expect(rendered.name, attribute.id).toBe(attribute.name)
		expect(rendered.rating, attribute.id).toBe(attribute.rating.toLowerCase())
		expect(rendered.badges, attribute.id).toContain(attribute.rating)
	}
}

// Wallet manifests use JSON import attributes. Use the project loader only for the registry.
const unregister = register()
const { walletContentPlans } = await import('@/tests/utils/wallet-page-content').finally(unregister)
const plans = walletContentPlans()

for (const plan of plans) {
	test(`${plan.id} preserves authored report content after hydration`, async ({ page }) => {
		await page.goto(`/${plan.id}/`)
		await expect(
			page.locator('astro-island[component-url*="WalletPageContext"]:not([ssr])'),
		).toHaveCount(1)

		for (const state of plan.cases) {
			if (state.variant !== null) {
				await page.getByLabel('Wallet version', { exact: true }).selectOption(state.variant)
				await expect(page).toHaveURL(url => url.searchParams.get('variant') === state.variant)
			}

			await assertSelectedContent(page, state)
		}

		if (plan.models.length > 1) {
			const picker = page.getByRole('combobox', { name: 'Wallet model', exact: true })
			const options = await picker
				.locator('option')
				.evaluateAll((items: HTMLOptionElement[]) => items.slice(1).map(item => item.value))

			expect(options).toEqual(plan.models)
			await picker.selectOption(plan.models[1])
			await expect(page).toHaveURL(url => url.searchParams.get('model') === plan.models[1])
		}
	})
}
