import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { isRecord } from '@/types/utils/record'

import { expect, test } from '../../../tests/browser/verified-test'

let categories: { path: string; names: string[]; initialNames: string[] }[] = []

test.beforeAll(async () => {
	const { stdout } = await promisify(execFile)(
		process.execPath,
		['--import', 'tsx', fileURLToPath(new URL('./category-paths.mjs', import.meta.url))],
		{ cwd: fileURLToPath(new URL('../../../', import.meta.url)), timeout: 30000 },
	)
	const paths: unknown = JSON.parse(stdout)

	if (!Array.isArray(paths)) {
		throw new Error('Category projection must be an array')
	}

	categories = paths.map((category: unknown) => {
		if (
			!isRecord(category) ||
			typeof category.path !== 'string' ||
			!Array.isArray(category.names) ||
			!category.names.every((name: unknown) => typeof name === 'string') ||
			!Array.isArray(category.initialNames) ||
			!category.initialNames.every((name: unknown) => typeof name === 'string')
		) {
			throw new Error('Category projection needs a path and wallet names')
		}

		return { path: category.path, names: category.names, initialNames: category.initialNames }
	})
})

for (const width of [1280, 390]) {
	for (const javaScriptEnabled of [false, true]) {
		test.describe(`category routes at ${width}, JavaScript ${javaScriptEnabled}`, () => {
			test.use({ viewport: { width, height: 900 }, javaScriptEnabled })

			test('category families retain attached content and the layout scroll owner', async ({
				page,
			}) => {
				for (const { path, names, initialNames } of categories) {
					await page.goto(path)
					const main = page.locator('main')
					const island = main.locator('astro-island[component-url*="WalletTable"]')

					await expect(main).toHaveAttribute('data-scroll-item', 'inline-attached')
					await expect(island).toHaveCount(1)
					await expect(island).toHaveAttribute('client', 'load')

					if (javaScriptEnabled) {
						await expect(island).not.toHaveAttribute('ssr', '')
					}

					const links = main
						.locator('.wallet-table tbody tr h3 > a[href], .mobile-card-name > a[href]')
						.filter({ visible: true })
					const displayedNames = async () =>
						(await links.allTextContents()).map(value => value.trim()).toSorted()

					await expect.poll(displayedNames, { message: path }).toEqual(initialNames)

					if (initialNames.length < names.length) {
						const label = 'Show Stage 0+ wallets or Others'
						const otherList = `Others (${names.length - initialNames.length})`
						const select = main.getByRole('combobox', { name: label })
						const button = main.getByRole('button', { name: label })
						const mobile = await select.isVisible()

						await expect(mobile ? select : button).toBeVisible()

						if (javaScriptEnabled) {
							const initial = await displayedNames()

							if (mobile) {
								await select.selectOption({ label: otherList })
							} else {
								await button.click()
								await main.getByRole('option', { name: otherList, exact: true }).click()
							}

							await expect
								.poll(async () => [...initial, ...(await displayedNames())].toSorted(), {
									message: path,
								})
								.toEqual(names)
						}
					}

					if (!path.endsWith('/summary/')) {
						continue
					}

					const layout = page.locator('#layout')

					await main.hover({ position: { x: 20, y: 20 } })
					const vertical = await layout.evaluate(element => ({
						before: element.scrollTop,
						maximum: element.scrollHeight - element.clientHeight,
					}))

					const tableExceedsViewport = await main
						.locator('.wallet-table table, .mobile-wallet-list')
						.filter({ visible: true })
						.evaluateAll(tables => {
							const root = document.getElementById('layout')

							if (root === null) {
								throw new Error('Category content needs its layout scroll owner')
							}

							return tables.some(
								table => table.getBoundingClientRect().height > root.clientHeight + 1,
							)
						})

					if (tableExceedsViewport) {
						expect(vertical.maximum).toBeGreaterThan(1)
					}

					if (vertical.maximum > vertical.before + 1) {
						await page.mouse.wheel(0, Math.min(350, vertical.maximum - vertical.before))
						await expect
							.poll(() => layout.evaluate(element => element.scrollTop))
							.toBeGreaterThan(vertical.before)
					}

					await expect.poll(() => main.evaluate(element => element.scrollTop)).toBe(0)
					await main.hover({ position: { x: 20, y: 20 } })
					const horizontal = await layout.evaluate(element => ({
						before: element.scrollLeft,
						maximum: element.scrollWidth - element.clientWidth,
					}))

					if (horizontal.maximum > horizontal.before + 1) {
						await page.mouse.wheel(Math.min(350, horizontal.maximum - horizontal.before), 0)
						await expect
							.poll(() => layout.evaluate(element => element.scrollLeft))
							.toBeGreaterThan(horizontal.before)
					}

					await expect.poll(() => main.evaluate(element => element.scrollLeft)).toBe(0)
				}
			})
		})
	}
}
