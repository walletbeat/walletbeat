import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { type HastNode, htmlToHast } from 'satteri'
import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'

import { allRatedWalletsBySlug, allWallets } from '@/data/wallets'
import NativeWalletContent from '@/tests/browser/fixtures/NativeWalletContent.svelte'
import { type Element, elements } from '@/tests/postbuild/hast-utils'
import { codeSnippetsForWallet } from '@/utils/code-snippet-store'
import { getRepositoryRoot } from '@/utils/codebase'

const excluded = new Set(['script', 'style', 'template'])
const normalize = (text: string): string => text.replace(/\s+/g, ' ').trim()

function text(node: HastNode): string {
	if (node.type === 'text') {
		return node.value
	}

	if (node.type === 'element' && !excluded.has(node.tagName)) {
		return node.children.map(text).join('')
	}

	return ''
}

const label = (node: Element) => normalize(text(node))

/** Compare the report independently of scripts, styles and the pipeline-specific wallet icon URL. */
function reportContent(html: string) {
	const report = elements(htmlToHast(html)).find(node => node.properties.id === 'top')

	if (!report) {
		throw new Error('Wallet report missing')
	}

	const nodes = elements(report)

	return {
		text: label(report),
		links: nodes
			.filter(node => node.tagName === 'a')
			.map(node => ({ href: String(node.properties.href), text: label(node) })),
		images: nodes
			.filter(
				node =>
					node.tagName === 'img' &&
					!String(node.properties.className ?? '')
						.split(/[\s,]+/)
						.includes('wallet-icon'),
			)
			.map(({ properties }) => ({
				src: String(properties.src),
				alt: String(properties.alt ?? ''),
			})),
		headings: nodes
			.filter(node => /^h[1-6]$/.test(node.tagName))
			.map(node => ({ tag: node.tagName, text: label(node) })),
		code: nodes.filter(node => node.tagName === 'code').map(text),
		disclosures: nodes.filter(node => node.tagName === 'summary').map(label),
	}
}

describe('complete static wallet reports', () => {
	for (const [name, source] of Object.entries(allWallets)) {
		const wallet = allRatedWalletsBySlug[source.metadata.id]

		it(`${wallet.metadata.id} matches its full registry report without JavaScript`, () => {
			const emitted = reportContent(
				readFileSync(join(getRepositoryRoot(), 'dist', wallet.metadata.id, 'index.html'), 'utf8'),
			)
			const { body } = render(NativeWalletContent, {
				props: { wallet, codeSnippets: codeSnippetsForWallet(name, source) },
			})

			expect(emitted).toEqual(reportContent(body))
		})
	}
})
