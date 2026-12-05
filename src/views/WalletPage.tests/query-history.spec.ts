import { expect, test } from '../../../tests/browser/verified-test'

test('history traversal restores query selection and preserves unrelated parameters and fragments', async ({
	page,
}) => {
	await page.goto('/metamask/?variant=BROWSER&routeWitness=history')
	await expect(page.locator('astro-island[ssr]:has(#top)')).toHaveCount(0)
	const picker = page.getByRole('combobox', { name: 'Wallet version', exact: true })

	await expect(picker).toHaveValue('BROWSER')
	await page.evaluate(() => {
		location.hash = 'security'
	})
	await expect(page).toHaveURL(url => url.hash === '#security')
	await page.evaluate(() => {
		location.hash = 'top'
	})
	await expect(page).toHaveURL(url => url.hash === '#top')
	await picker.selectOption('MOBILE')
	await expect(page).toHaveURL(url => url.searchParams.get('variant') === 'MOBILE')
	await page.goBack()
	await expect(picker).toHaveValue('BROWSER')
	await expect(page).toHaveURL(
		url => url.searchParams.get('variant') === 'BROWSER' && url.hash === '#security',
	)
	await page.goForward()
	await expect(picker).toHaveValue('MOBILE')
	await expect(page).toHaveURL(
		url =>
			url.searchParams.get('variant') === 'MOBILE' &&
			url.searchParams.get('routeWitness') === 'history' &&
			url.hash === '#top',
	)

	for (const query of ['variant=INVALID', '']) {
		await page.evaluate(
			query => history.pushState(null, '', `?${query}${query ? '&' : ''}routeWitness=history#top`),
			query,
		)
		await page.goBack()
		await expect(picker).toHaveValue('MOBILE')
		await page.goForward()
		await expect(picker.locator('option:checked')).toHaveText('All versions')
		await expect(page).toHaveURL(
			url =>
				!url.searchParams.has('variant') &&
				url.searchParams.get('routeWitness') === 'history' &&
				url.hash === '#top',
		)
		await picker.selectOption('MOBILE')
	}
})

test('hardware model history restores supported options and clears unsupported selections', async ({
	page,
}) => {
	await page.goto('/ledger/')
	await expect(page.locator('astro-island[ssr]:has(#top)')).toHaveCount(0)
	await expect(page.getByRole('combobox', { name: 'Wallet version', exact: true })).toHaveCount(0)
	const picker = page.getByRole('combobox', { name: 'Wallet model', exact: true })
	const models = await picker
		.locator('option')
		.evaluateAll((options: HTMLOptionElement[]) =>
			options
				.filter(option => option.textContent?.trim() !== 'All models')
				.map(option => option.value),
		)

	expect(models.length).toBeGreaterThan(1)

	for (const model of [models[1], 'INVALID', 'keycard-shell', undefined]) {
		await page.goto(`/ledger/?model=${encodeURIComponent(models[0])}`)
		await expect(page.locator('astro-island[ssr]:has(#top)')).toHaveCount(0)
		await expect(picker).toHaveValue(models[0])

		await page.evaluate(model => {
			const url = new URL(location.href)

			if (model === undefined) {
				url.searchParams.delete('model')
			} else {
				url.searchParams.set('model', model)
			}

			url.searchParams.set('variant', 'HARDWARE')
			url.searchParams.set('routeWitness', 'model-history')
			url.hash = 'top'
			history.pushState(null, '', url)
		}, model)
		await page.goBack()
		await expect(picker).toHaveValue(models[0])
		await page.goForward()

		if (model === models[1]) {
			await expect(picker).toHaveValue(model)
		} else {
			await expect(picker.locator('option:checked')).toHaveText('All models')
		}

		await expect(page).toHaveURL(
			url =>
				!url.searchParams.has('variant') &&
				url.searchParams.get('model') === (model === models[1] ? model : null) &&
				url.searchParams.get('routeWitness') === 'model-history' &&
				url.hash === '#top',
		)
	}
})

for (const { title, wallet, model, href, label } of [
	{
		title: 'software wallet report retains the selected hardware wallet badge through history',
		wallet: 'metamask',
		model: 'ledger-nano-x',
		href: '/ledger/?model=ledger-nano-x',
		label: 'Ledger Nano X',
	},
	{
		title: 'Ambire restores the Keycard Shell badge and includes it in the unfiltered catalog',
		wallet: 'ambire',
		model: 'keycard-shell',
		href: '/keycard-shell/?model=keycard-shell',
		label: 'Keycard Shell',
	},
]) {
	test(title, async ({ page }) => {
		await page.goto(`/${wallet}/?model=${model}`)
		await expect(page.locator('astro-island[ssr]:has(#top)')).toHaveCount(0)

		const report = await page.locator('#top').elementHandle()
		const badges = page.locator('#hardware-wallet-support .supported-hardware-wallets a')
		const selected = badges.filter({ hasText: label })

		await expect(badges).toHaveCount(1)
		await expect(selected).toHaveAttribute('href', href)

		await page.evaluate(() => {
			location.hash = 'hardware-wallet-support'
		})
		await expect(page).toHaveURL(url => url.hash === '#hardware-wallet-support')
		expect(await page.evaluate(() => history.state === null)).toBe(true)

		// Software reports have no model picker; stage the other native history entry without a router state.
		await page.evaluate(() => history.pushState(null, '', location.pathname + '#top'))
		await page.goBack()
		await expect(badges).toHaveCount(1)
		await expect(selected).toHaveAttribute('href', href)
		expect(await report.evaluate(element => element === document.querySelector('#top'))).toBe(true)

		for (const direction of ['forward', 'back', 'forward']) {
			if (direction === 'back') {
				await page.goBack()
				await expect(page).toHaveURL(
					url => url.searchParams.get('model') === model && url.hash === '#hardware-wallet-support',
				)
				await expect(badges).toHaveCount(1)
			} else {
				await page.goForward()
				await expect(page).toHaveURL(url => !url.searchParams.has('model') && url.hash === '#top')
				await expect(badges.nth(1)).toBeAttached()
			}

			await expect(selected).toHaveAttribute('href', href)
			expect(await report.evaluate(element => element === document.querySelector('#top'))).toBe(
				true,
			)
			expect(await page.evaluate(() => history.state === null)).toBe(true)
		}
	})
}

test('ClientRouter restores selections in distinct wallet history entries', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 })
	await page.goto('/metamask/?routeWitness=wallet-history#top')
	await expect(page.locator('astro-island[ssr]:has(#top)')).toHaveCount(0)
	await page.evaluate(() => Reflect.set(window, 'walletQueryHistoryWitness', true))
	const variant = page.getByRole('combobox', { name: 'Wallet version', exact: true })

	await variant.selectOption('BROWSER')
	await expect(page).toHaveURL(url => url.searchParams.get('variant') === 'BROWSER')
	const variantURL = page.url()

	await page.getByRole('searchbox', { name: 'Search navigation' }).fill('Ledger')
	await page.locator('#nav a[href="/ledger/"]').click()
	await expect(page).toHaveURL(/\/ledger\/$/)
	await expect(page.locator('astro-island[ssr]:has(#top)')).toHaveCount(0)
	expect(await page.evaluate(() => Reflect.get(window, 'walletQueryHistoryWitness') === true)).toBe(
		true,
	)
	const model = page.getByRole('combobox', { name: 'Wallet model', exact: true })
	const ledgerModel = await model.locator('option').nth(1).getAttribute('value')

	expect(ledgerModel).toBeTruthy()
	await model.selectOption(ledgerModel)
	await expect(page).toHaveURL(url => url.searchParams.get('model') === ledgerModel)
	const modelURL = page.url()

	await page.goBack()
	await expect(page).toHaveURL(variantURL)
	await expect(variant).toHaveValue('BROWSER')
	expect(await page.evaluate(() => Reflect.get(window, 'walletQueryHistoryWitness') === true)).toBe(
		true,
	)
	await page.goForward()
	await expect(page).toHaveURL(modelURL)
	await expect(model).toHaveValue(ledgerModel!)
	expect(await page.evaluate(() => Reflect.get(window, 'walletQueryHistoryWitness') === true)).toBe(
		true,
	)
})
