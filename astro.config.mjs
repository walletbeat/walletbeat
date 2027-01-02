// @ts-check
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import spaceGroteskUnicode from '@fontsource/space-grotesk/unicode.json' with { type: 'json' }

import { satteri } from '@astrojs/markdown-satteri'
import sitemap from '@astrojs/sitemap'
import svelte from '@astrojs/svelte'
import { shield } from '@kindspells/astro-shield'
import { defineConfig, fontProviders } from 'astro/config'

import { assertNonEmptyArray, nonEmptyGet } from './src/types/utils/non-empty'

import { ensureParaglideCompiled } from './src/i18n/compile.mjs'
import { localizedRoutes } from './src/i18n/localized-routes.mjs'
import { codeSnippetHighlight } from './src/utils/vite-plugin-code-snippet-highlight.mjs'
import { crawlRepositoryIndex } from './src/utils/codebase'
import {
	createMarkdownStructurePlugin,
	createUrlRewritePlugin,
} from './src/utils/satteri-url-rewrite-plugin'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

await ensureParaglideCompiled(rootDir)

const repositoryIndex = await crawlRepositoryIndex()

const modulePath = resolve(rootDir, 'src', 'generated', 'sriHashes.mjs')

/** @typedef {NonNullable<Parameters<ReturnType<typeof fontProviders.local>['resolveFont']>[0]['options']>['variants'][number]} LocalFontVariant */
const spaceGroteskVariants = assertNonEmptyArray(
	Object.entries(spaceGroteskUnicode).flatMap(([subset, unicodeRange]) =>
		[400, 500, 600, 700].map(
			/** @returns {LocalFontVariant} */
			weight => {
				const ranges = assertNonEmptyArray(unicodeRange.split(','))
				return {
					src: [`@fontsource/space-grotesk/files/space-grotesk-${subset}-${weight}-normal.woff2`],
					weight,
					style: 'normal',
					unicodeRange: [nonEmptyGet(ranges), ...ranges.slice(1)],
				}
			},
		),
	),
)

const isLinux = process.platform === 'linux'

// https://astro.build/config
export default defineConfig({
	base: process.env.BASE_URL ?? '/',
	site: process.env.SITE_URL ?? 'https://walletbeat.eth.limo', // Set your production site URL here
	output: 'static',
	i18n: {
		defaultLocale: 'en',
		locales: ['en', 'zh-Hans', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'id', 'ur', 'ru', 'de'],
		routing: {
			prefixDefaultLocale: false,
		},
	},
	redirects: {
		'/docs/impact/': '/about/impact/',
		'/docs/social-proof/': '/about/social-proof/',
		'/faq/': '/about/faq/',
	},
	integrations: [svelte(), localizedRoutes()].concat(
		process.env.WALLETBEAT_DEV === 'true'
			? []
			: [
					sitemap(),
					...(isLinux
						? [
								shield({
									sri: {
										enableMiddleware: false,
										hashesModule: modulePath,
									},
								}),
							]
						: []),
				],
	),
	vite: {
		cacheDir: process.env.WALLETBEAT_DEV === 'true' ? '.astro/vite-dev' : '.astro/vite',
		build: {
			// Both bundled CSS compressors currently drop valid named-range keyframes or
			// individual animation-timeline properties. Preserve the authored modern CSS.
			cssMinify: false,
			// Improve chunking strategy
			chunkSizeWarningLimit: 1000,
		},
		plugins: [codeSnippetHighlight()],
	},
	fonts: [
		{
			name: 'Avenir LT Std',
			cssVariable: '--fontFamily-avenir',
			provider: fontProviders.local(),
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/avenir-lt-std-roman.woff2'],
						weight: '400',
						style: 'normal',
					},
					{
						src: ['./src/assets/fonts/avenir-lt-std-heavy.woff2'],
						weight: '700',
						style: 'normal',
					},
				],
			},
		},
		{
			name: 'Space Grotesk',
			cssVariable: '--fontFamily-spaceGrotesk',
			provider: fontProviders.local(),
			options: {
				variants: [nonEmptyGet(spaceGroteskVariants), ...spaceGroteskVariants.slice(1)],
			},
		},
		{
			name: 'SP Monorium',
			cssVariable: '--fontFamily-spMonorium',
			provider: fontProviders.local(),
			fallbacks: ['monospace'],
			options: {
				variants: [
					{
						src: [
							'./src/assets/fonts/sp-monorium-regular.woff2',
							'./src/assets/fonts/sp-monorium-regular.woff',
							'./src/assets/fonts/sp-monorium-regular.ttf',
						],
						weight: '400',
						style: 'normal',
					},
				],
			},
		},
		{
			name: 'wbicons-complex',
			cssVariable: '--fontFamily-wbicons-complex',
			provider: fontProviders.local(),
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/wbicons-complex/wbicons-complex.woff2'],
						weight: '400',
						style: 'normal',
					},
				],
			},
		},
		{
			name: 'wbicons-simple',
			cssVariable: '--fontFamily-wbicons-simple',
			provider: fontProviders.local(),
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/wbicons-simple/wbicons-simple.woff2'],
						weight: '400',
						style: 'normal',
					},
				],
			},
		},
	],
	markdown: {
		processor: satteri({
			hastPlugins: [createUrlRewritePlugin(repositoryIndex), createMarkdownStructurePlugin()],
		}),
	},
})
