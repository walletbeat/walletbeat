import { readFileSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'

import { describe, expect, it } from 'vitest'

const script = readFileSync(new URL('../Layout.astro', import.meta.url), 'utf8')
	.split('<script is:inline>')[1]
	?.split('</script>')[0]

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
			closest() { return null }
			getBoundingClientRect() { return { left: 900, top: 20, width: 32, height: 32 } }
		}
		const listeners = new Map();
		const media = { matches: systemDark, addEventListener: (_, fn) => { media.changed = fn } };
		const reduced = { matches: reducedMotion };
		const matchMedia = (q) => q.includes('reduced-motion') ? reduced : media;
		const innerWidth = 1280;
		const innerHeight = 800;
		const localStorage = {
			getItem() { if (storageBlocked) throw Error(); return stored },
			setItem(_, value) { if (storageBlocked) throw Error(); stored = value }
		};
		const makeDocument = () => {
			return {
				toggle: null,
				activeViewTransition: {
					skipCount: 0,
					skipTransition() { this.skipCount++ },
				},
				documentElement: {
					attributes: new Map(),
					setAttribute(name, value) { this.attributes.set(name, value) },
					getAttribute(name) { return this.attributes.get(name) },
					removeAttribute(name) { this.attributes.delete(name) },
					hasAttribute(name) { return this.attributes.has(name) },
					style: {
						colorScheme: '',
						properties: new Map(),
						getProperty(name) { return this.properties.get(name) },
						setProperty(name, value) { this.properties.set(name, value) },
						removeProperty(name) {
							if (name === undefined || name === 'color-scheme') {
								this.colorScheme = ''
							} else {
								this.properties.delete(name)
							}
						},
					},
				},
				getElementById() { return this.toggle },
				addEventListener(name, fn) { listeners.set(name, fn) },
			};
		}
		let document = makeDocument();
		const mount = () => { document.toggle = new HTMLInputElement() }
		const ready = () => { listeners.get('DOMContentLoaded')() }
		const click = () => {
			document.toggle.checked = !document.toggle.checked;
			listeners.get('change')({ target: document.toggle });
		}
		const os = (dark) => { media.matches = dark; media.changed() }
		const swap = () => {
			const next = makeDocument();
			next.toggle = new HTMLInputElement();
			listeners.get('astro:before-swap')({ newDocument: next });
			document = next;
		}
		const choice = () => document.toggle.checked !== media.matches ? 'dark' : 'light';
		`,
		context,
	)
	runInContext(script, context)

	return (code: string): unknown => runInContext(code, context)
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null

const isPromiseLike = (value: unknown): value is PromiseLike<unknown> =>
	isRecord(value) && typeof value['then'] === 'function'

describe('theme preference lifecycle', () => {
	for (const systemDark of [false, true]) {
		for (const stored of [null, 'invalid', 'light', 'dark']) {
			for (const early of [false, true]) {
				it(`preserves user actions: OS dark=${systemDark}, stored=${stored}, early=${early}`, () => {
					const run = theme(systemDark, stored)
					const initial =
						stored === 'light' || stored === 'dark' ? stored : systemDark ? 'dark' : 'light'

					expect(run('document.documentElement.style.colorScheme')).toBe(
						stored === 'light' || stored === 'dark' ? stored : '',
					)
					run('mount()')

					if (!early) {
						run('ready()')
						expect(run('document.documentElement.style.colorScheme')).toBe('')
					}

					run('click()')
					const selected = initial === 'dark' ? 'light' : 'dark'

					expect(run('document.activeViewTransition.skipCount')).toBe(1)
					expect(run('document.documentElement.style.colorScheme')).toBe('')
					expect(run('choice()')).toBe(selected)
					expect(run('stored')).toBe(selected)

					if (early) {
						run('ready()')
						expect(run('choice()')).toBe(selected)
						expect(run('stored')).toBe(selected)
					}

					run('os(!media.matches)')
					expect(run('document.activeViewTransition.skipCount')).toBe(1)
					run('swap()')
					expect(run('choice()')).toBe(selected)
					run('click(); swap(); swap()')
					expect(run('choice()')).toBe(initial)
				})
			}
		}
		it(`follows OS until an explicit choice, including blocked storage: ${systemDark}`, () => {
			const run = theme(systemDark, null, true)

			run('mount(); ready(); os(!media.matches)')
			expect(run('document.activeViewTransition.skipCount')).toBe(1)
			run('swap()')
			expect(run('choice()')).toBe(systemDark ? 'light' : 'dark')
			run('click()')
			expect(run('document.activeViewTransition.skipCount')).toBe(1)
			run('os(!media.matches); swap()')
			expect(run('choice()')).toBe(systemDark ? 'dark' : 'light')
		})
	}

	for (const shapeRandom of [0.2, 0.8]) {
		it(`runs portal view transition (${shapeRandom < 0.5 ? 'flower' : 'heart'})`, async () => {
			const run = theme(false, 'dark')
			const shape = shapeRandom < 0.5 ? 'flower' : 'heart'

			run(`
				Math.random = () => ${shapeRandom};
				mount();
				globalThis.snapshotCheckedBeforeUpdate = null;
				globalThis.snapshotSchemeBeforeUpdate = null;
				let finishResolve;
				document.startViewTransition = (cb) => {
					globalThis.snapshotCheckedBeforeUpdate = document.toggle.checked;
					globalThis.snapshotSchemeBeforeUpdate = document.documentElement.style.colorScheme;
					cb();
					const vt = {
						finished: new Promise(r => { finishResolve = r }),
						skipTransition() { finishResolve?.() },
					};
					document.activeViewTransition = vt;
					return vt;
				};
				globalThis.finish = () => finishResolve?.();
			`)

			run('click()')
			expect(run('snapshotCheckedBeforeUpdate')).toBe(false)
			expect(run('snapshotSchemeBeforeUpdate')).toBe('dark')
			expect(run("document.documentElement.getAttribute('data-theme-transition')")).toBe(shape)
			expect(run("document.documentElement.style.getProperty('--theme-portal-x')")).toBe('916.0px')
			expect(run("document.documentElement.style.getProperty('--theme-portal-y')")).toBe('36.0px')
			expect(run('choice()')).toBe('light')
			expect(run('document.documentElement.style.colorScheme')).toBe('')

			run('finish()')
			const finishedPromise = run('document.activeViewTransition.finished')

			expect(isPromiseLike(finishedPromise)).toBe(true)

			if (isPromiseLike(finishedPromise)) {
				await finishedPromise
			}

			expect(run("document.documentElement.hasAttribute('data-theme-transition')")).toBe(false)
			expect(run("document.documentElement.style.getProperty('--theme-portal-x')")).toBeUndefined()
			expect(run("document.documentElement.style.getProperty('--theme-portal-y')")).toBeUndefined()
		})
	}

	it('skips portal view transition under reduced motion', () => {
		const run = theme(false, null, false, true)

		run(`
			mount();
			ready();
			globalThis.started = false;
			document.startViewTransition = () => { globalThis.started = true };
		`)
		run('click()')
		expect(run('started')).toBe(false)
		expect(run("document.documentElement.hasAttribute('data-theme-transition')")).toBe(false)
		expect(run('choice()')).toBe('dark')
	})
})
