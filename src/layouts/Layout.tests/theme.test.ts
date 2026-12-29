import { readFileSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'

import { describe, expect, it } from 'vitest'

const layout = readFileSync(new URL('../Layout.astro', import.meta.url), 'utf8')
const script = [...layout.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)]
	.map(match => match[1])
	.find(source => source?.includes('theme-toggle'))

if (!script) {
	throw new Error('Missing theme lifecycle script')
}

const theme = (
	systemDark: boolean,
	stored: string | null,
	storageBlocked = false,
	reducedMotion = false,
) => {
	const context = createContext({ systemDark, stored, storageBlocked, reducedMotion })

	runInContext(
		`
		class HTMLInputElement {
			id = 'theme-toggle';
			checked = false;
			closest() { return this }
			getBoundingClientRect() { return { left: 900, top: 20, width: 32, height: 32 } }
		}
		const listeners = new Map();
		const media = { matches: systemDark, addEventListener: (_, fn) => { media.changed = fn } };
		const matchMedia = q => q.includes('reduced-motion') ? { matches: reducedMotion } : media;
		const localStorage = {
			getItem() { if (storageBlocked) throw Error(); return stored },
			setItem(_, value) { if (storageBlocked) throw Error(); stored = value }
		};
		const transitions = [];
		const navigation = { skipCount: 0, skipTransition() { this.skipCount++ } };
		const makeDocument = () => ({
			toggle: null,
			activeViewTransition: navigation,
			documentElement: {
				attributes: new Map(),
				setAttribute(name, value) { this.attributes.set(name, value) },
				getAttribute(name) { return this.attributes.get(name) },
				removeAttribute(name) { this.attributes.delete(name) },
				style: {
					properties: new Map(),
					getPropertyValue(name) { return this.properties.get(name) },
					setProperty(name, value) { this.properties.set(name, value) },
					removeProperty(name) { this.properties.delete(name) }
				}
			},
			addEventListener(name, fn) { listeners.set(name, fn) }
		});
		let document = makeDocument();
		const mount = () => { document.toggle = new HTMLInputElement() };
		const loaded = () => listeners.get('DOMContentLoaded')?.();
		const click = () => {
			document.toggle.checked = !document.toggle.checked;
			listeners.get('change')({ target: document.toggle });
		};
		const choice = () => {
			const base = document.documentElement.getAttribute('data-theme-base') ?? (media.matches ? 'dark' : 'light');
			if (!document.toggle.checked) return base;
			return base === 'light' ? 'dark' : 'light';
		};
		const os = dark => { media.matches = dark; media.changed() };
		const swap = () => {
			const next = makeDocument();
			next.toggle = new HTMLInputElement();
			listeners.get('astro:before-swap')({ newDocument: next });
			document = next;
		};
		const delayTransitions = () => {
			document.startViewTransition = callback => {
				let resolve;
				let reject;
				const transition = {
					callback,
					finished: new Promise((r, j) => { resolve = r; reject = j }),
					skipCount: 0,
					skipTransition() { this.skipCount++ },
					finish() { resolve() },
					fail() { reject(Error('snapshot unavailable')) }
				};
				transitions.push(transition);
				document.activeViewTransition = transition;
				return transition;
			};
		};
		const finish = () => Promise.all(transitions.map(t => { t.finish(); return t.finished }));
		`,
		context,
	)
	runInContext(script, context)

	return (code: string): unknown => runInContext(code, context)
}

describe('theme preference lifecycle', () => {
	for (const systemDark of [false, true]) {
		for (const stored of [null, 'invalid', 'light', 'dark']) {
			for (const early of [false, true]) {
				it(`preserves user actions: OS dark=${systemDark}, stored=${stored}, early=${early}`, () => {
					const run = theme(systemDark, stored)
					const initial =
						stored === 'light' || stored === 'dark' ? stored : systemDark ? 'dark' : 'light'
					const selected = initial === 'dark' ? 'light' : 'dark'

					run('mount()')

					if (!early) {
						run('loaded()')
					}

					expect(run('choice()')).toBe(initial)
					run('click()')
					expect(run('navigation.skipCount')).toBe(1)
					expect(run('document.toggle.checked')).toBe(true)
					expect(run('document.documentElement.style.colorScheme')).toBeUndefined()
					expect(run('choice()')).toBe(selected)
					expect(run('stored')).toBe(selected)

					if (early) {
						run('loaded()')
						expect(run('choice()')).toBe(selected)
						expect(run('stored')).toBe(selected)
					}

					run('os(!media.matches)')
					expect(run('navigation.skipCount')).toBe(1)
					expect(run('choice()')).toBe(selected)
					run('swap()')
					expect(run('choice()')).toBe(selected)
					run('click(); swap(); swap()')
					expect(run('choice()')).toBe(initial)
				})
			}
		}

		for (const storageBlocked of [false, true]) {
			it(`follows system until explicit input: OS dark=${systemDark}, denied=${storageBlocked}`, () => {
				const run = theme(systemDark, null, storageBlocked)

				run('mount(); loaded(); os(!media.matches); swap()')
				expect(run('navigation.skipCount')).toBe(1)
				expect(run('choice()')).toBe(systemDark ? 'light' : 'dark')
				run('click(); os(!media.matches); swap()')
				expect(run('choice()')).toBe(systemDark ? 'dark' : 'light')
			})

			for (const interrupt of ['os(!media.matches)', 'swap()']) {
				it(`commits before portal callback and ${interrupt}: OS dark=${systemDark}, denied=${storageBlocked}`, async () => {
					const run = theme(systemDark, null, storageBlocked)

					run('mount(); loaded(); delayTransitions(); click()')
					const selected = systemDark ? 'light' : 'dark'

					expect(run('choice()')).toBe(selected)
					expect(run('stored')).toBe(storageBlocked ? null : selected)
					run(interrupt)
					run('transitions[0].callback()')
					expect(run('choice()')).toBe(selected)
					expect(run("document.documentElement.getAttribute('data-theme-from')")).toBeUndefined()
					await run('finish()')
				})
			}
		}

		for (const order of [
			[0, 1],
			[1, 0],
		]) {
			it(`keeps two clicks: OS dark=${systemDark}, order=${order.join(',')}`, async () => {
				const run = theme(systemDark, null)

				run('mount(); loaded(); delayTransitions(); click(); click()')
				expect(run('choice()')).toBe(systemDark ? 'dark' : 'light')
				expect(run('stored')).toBe(systemDark ? 'dark' : 'light')

				for (const [position, index] of order.entries()) {
					run(`transitions[${index}].callback()`)
					expect(run("document.documentElement.getAttribute('data-theme-from')")).toBe(
						position === 0 && index === 0 ? (systemDark ? 'light' : 'dark') : undefined,
					)
				}
				expect(run('choice()')).toBe(systemDark ? 'dark' : 'light')
				expect(run("document.documentElement.getAttribute('data-theme-from')")).toBeUndefined()
				await run('finish()')
			})
		}
	}

	for (const random of [0.2, 0.8]) {
		it(`centers the ${random < 0.5 ? 'flower' : 'heart'} snapshot on the control`, async () => {
			const run = theme(false, null)

			run(`Math.random = () => ${random}; mount(); loaded(); delayTransitions(); click()`)
			expect(run("document.documentElement.getAttribute('data-theme-transition')")).toBe(
				random < 0.5 ? 'flower' : 'heart',
			)
			expect(run("document.documentElement.style.getPropertyValue('--theme-portal-x')")).toBe(
				'916.0px',
			)
			expect(run("document.documentElement.style.getPropertyValue('--theme-portal-y')")).toBe(
				'36.0px',
			)
			expect(run("document.documentElement.getAttribute('data-theme-from')")).toBe('light')
			run('transitions[0].callback()')
			expect(run('choice()')).toBe('dark')
			expect(run("document.documentElement.getAttribute('data-theme-from')")).toBeUndefined()
			await run('finish()')
			expect(run("document.documentElement.getAttribute('data-theme-transition')")).toBeUndefined()
		})
	}
	it('uses the native choice with reduced motion and cancels the old navigation snapshot', () => {
		const run = theme(false, null, false, true)

		run('mount(); loaded(); delayTransitions(); click()')
		expect(run('choice()')).toBe('dark')
		expect(run('transitions.length')).toBe(0)
		expect(run('navigation.skipCount')).toBe(1)
	})
	it('retires rejected snapshots without changing the native choice', async () => {
		const run = theme(false, null)

		run('mount(); loaded(); delayTransitions(); click(); transitions[0].fail()')
		await Promise.resolve()
		expect(run('choice()')).toBe('dark')
		expect(run("document.documentElement.getAttribute('data-theme-from')")).toBeUndefined()
	})
	it('does not let an old finish or callback clear a new portal after navigation', async () => {
		const run = theme(false, null)

		run(
			'mount(); loaded(); delayTransitions(); click(); swap(); delayTransitions(); click(); transitions[0].finish()',
		)
		await Promise.resolve()
		run('transitions[0].callback()')
		expect(run("document.documentElement.getAttribute('data-theme-from')")).toBe('dark')
		expect(run('choice()')).toBe('light')
		run('transitions[1].callback()')
		await run('finish()')
		expect(run("document.documentElement.getAttribute('data-theme-from')")).toBeUndefined()
	})
	it('keeps input if the transition API throws', () => {
		const run = theme(false, null)

		run('mount(); loaded(); document.startViewTransition = () => { throw Error() }; click()')
		expect(run('choice()')).toBe('dark')
		expect(run('stored')).toBe('dark')
		expect(run("document.documentElement.getAttribute('data-theme-from')")).toBeUndefined()
	})

	for (const dark of [false, true]) {
		for (const blocked of [false, true]) {
			it(`keeps explicit baseline through OS flips and repeated swaps: dark=${dark}, blocked=${blocked}`, () => {
				const run = theme(dark, null, blocked)

				run('mount(); click()')
				const selected = dark ? 'light' : 'dark'

				expect(run('choice()')).toBe(selected)
				run('os(!media.matches)')
				expect(run('choice()')).toBe(selected)
				run('loaded(); swap(); swap(); os(!media.matches)')
				expect(run('choice()')).toBe(selected)
				expect(run('document.toggle.checked')).toBe(false)
				run('click(); os(!media.matches); swap(); swap()')
				expect(run('choice()')).toBe(dark ? 'dark' : 'light')
			})
		}
		it(`pins an explicit choice equal to OS: dark=${dark}`, () => {
			const run = theme(dark, dark ? 'dark' : 'light')

			run('mount(); os(!media.matches); swap(); swap()')
			expect(run('choice()')).toBe(dark ? 'dark' : 'light')
		})
	}
	it('retains a native explicit choice equal to OS after two changes', () => {
		const run = theme(false, null, true)

		run('mount(); click(); click(); os(true)')
		expect(run('choice()')).toBe('light')
		run('swap(); os(false); swap(); os(true)')
		expect(run('choice()')).toBe('light')
	})
})
