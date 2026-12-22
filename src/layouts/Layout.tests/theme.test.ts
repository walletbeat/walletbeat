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
					removeAttribute(name) { this.attributes.delete(name) },
					hasAttribute(name) { return this.attributes.has(name) },
					style: {
						colorScheme: '',
						removeProperty() { this.colorScheme = '' },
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

interface PortalKeyframe {
	clipPath: string
	offset: number
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null

const isPromiseLike = (value: unknown): value is PromiseLike<unknown> =>
	isRecord(value) && typeof value['then'] === 'function'

const isPortalKeyframes = (value: unknown): value is PortalKeyframe[] =>
	Array.isArray(value) &&
	value.every(
		(item: unknown) =>
			isRecord(item) && typeof item['clipPath'] === 'string' && typeof item['offset'] === 'number',
	)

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

			run(`
				Math.random = () => ${shapeRandom};
				mount();
				globalThis.animations = [];
				globalThis.snapshotCheckedBeforeUpdate = null;
				globalThis.snapshotSchemeBeforeUpdate = null;
				let finishResolve;
				let readyResolve;
				document.documentElement.animate = (keyframes, options) => {
					globalThis.animations.push({ keyframes, options });
				};
				document.startViewTransition = (cb) => {
					globalThis.snapshotCheckedBeforeUpdate = document.toggle.checked;
					globalThis.snapshotSchemeBeforeUpdate = document.documentElement.style.colorScheme;
					cb();
					const vt = {
						ready: new Promise(r => { readyResolve = r }),
						finished: new Promise(r => { finishResolve = r }),
						skipTransition() { finishResolve?.() },
					};
					document.activeViewTransition = vt;
					readyResolve();
					return vt;
				};
				globalThis.finish = () => finishResolve?.();
			`)

			run('click()')
			expect(run('snapshotCheckedBeforeUpdate')).toBe(false)
			expect(run('snapshotSchemeBeforeUpdate')).toBe('dark')
			expect(run("document.documentElement.hasAttribute('data-theme-transition')")).toBe(true)
			expect(run('choice()')).toBe('light')
			expect(run('document.documentElement.style.colorScheme')).toBe('')

			const readyPromise = run('document.activeViewTransition.ready')

			expect(isPromiseLike(readyPromise)).toBe(true)

			if (isPromiseLike(readyPromise)) {
				await readyPromise
			}

			expect(run('animations.length')).toBe(1)
			expect(run('animations[0].options.pseudoElement')).toBe('::view-transition-new(root)')
			const keyframes = run('animations[0].keyframes')

			expect(isPortalKeyframes(keyframes)).toBe(true)

			if (isPortalKeyframes(keyframes)) {
				expect(keyframes.length >= 2).toBe(true)

				for (const frame of keyframes) {
					expect(frame.clipPath.startsWith('polygon(')).toBe(true)
					expect(frame.clipPath.split(',').length).toBe(64)
				}
			}

			run('finish()')
			const finishedPromise = run('document.activeViewTransition.finished')

			expect(isPromiseLike(finishedPromise)).toBe(true)

			if (isPromiseLike(finishedPromise)) {
				await finishedPromise
			}

			expect(run("document.documentElement.hasAttribute('data-theme-transition')")).toBe(false)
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
