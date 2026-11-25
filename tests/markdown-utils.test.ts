import { describe, expect, it } from 'vitest'

import { attributeTree } from '@/schema/attribute-tree'
import { ContentType } from '@/types/content'
import {
	collapseToSingleLine,
	extractProse,
	extractUrlRanges,
	markdownToPlainText,
	renderTypographicContentToPlainText,
} from '@/utils/markdown-utils'

describe('standalone URL ranges', () => {
	it.each([
		['prose', 'https://wallet.invalid/path'],
		['source', 'https://wallet.invalid/path),suffix'],
	] as const)('uses %s delimiters while preserving source offsets', (context, expectedUrl) => {
		const text = '🔒 "https://wallet.invalid/path),suffix" next'
		const ranges = extractUrlRanges(text, context)

		expect(ranges.map(({ start, end }) => text.slice(start, end))).toEqual([expectedUrl])
	})
})

describe('prose masking', () => {
	it.each([
		['inline code', 'before `gate; ship—` after'],
		['multiple backticks', 'before ``gate ` ship;—`` after'],
		['backtick fences', 'before\n\n```ts\ngate; ship—\n```\n\nafter'],
		['tilde fences', 'before\n\n~~~ts\ngate; ship—\n~~~\n\nafter'],
		['indented code', 'before\n\n    gate; ship—\n\nafter'],
		['nested destination parentheses', 'before [Wallet](https://example.com/gate_(ship);) after'],
		['link titles', 'before [Wallet](/gate "ship;—") after'],
		['reference links', 'before [Wallet][gate]\n\n[gate]: /ship "gate;—"\n\nafter'],
		['autolinks', 'before <https://example.com/gate;ship> after'],
		['standalone URLs', 'before https://example.com/gate;ship after'],
		['URLs inside code', 'before `https://example.com/gate`after'],
	])('excludes %s while retaining prose and source positions', (_name, markdown) => {
		const { prose: masked, excludedRanges } = extractProse(markdown)

		expect(masked.match(/\S+/g)).toEqual(
			markdown.includes('[Wallet]') ? ['before', '[Wallet]', 'after'] : ['before', 'after'],
		)
		expect(masked).toBe(
			markdown.replace(/[^\r\n]/g, (char, offset: number) =>
				excludedRanges.some(({ start, end }) => start <= offset && offset < end) ? ' ' : char,
			),
		)
	})

	it('preserves escaped delimiters and Unicode offsets', () => {
		const markdown = '🔒 \\`gate\\` `ship`\r\nKeep this explanation.'

		expect(extractProse(markdown).prose).toBe(markdown.replace('`ship`', ' '.repeat(6)))
	})

	it('excludes standalone URLs without interpreting plaintext as Markdown', () => {
		const url = 'https://example.com/gate;ship'
		const text = `gate \`ship\` ${url} next`
		const start = text.indexOf(url)

		expect(extractProse(text, 'plaintext')).toEqual({
			prose: text.replace(url, ' '.repeat(url.length)),
			excludedRanges: [{ start, end: start + url.length }],
		})
	})
})

describe('collapseToSingleLine', () => {
	it('collapses whitespace and trims', () => {
		expect(collapseToSingleLine('  foo   bar  \n  baz  ')).toBe('foo bar baz')
	})

	it('throws on triple-backtick code blocks', () => {
		expect(() => collapseToSingleLine('text with ```code``` here')).toThrow(
			'collapseToSingleLine does not support triple-backtick code blocks',
		)
	})

	it('throws on blockquote lines', () => {
		expect(() => collapseToSingleLine('> quoted line')).toThrow(
			'collapseToSingleLine does not support blockquote lines',
		)
		expect(() => collapseToSingleLine('normal line\n> blockquote')).toThrow(
			'collapseToSingleLine does not support blockquote lines',
		)
	})
})

describe('markdownToPlainText', () => {
	it.each([
		['links', 'See [the docs](https://example.com/docs "Docs").', 'See the docs.'],
		[
			'EIP format-marker links',
			'Implements [ERC-7730](https://eips.ethereum.org/EIPS/eip-7730#wb-format=short).',
			'Implements ERC-7730.',
		],
		['reference links', 'See [the docs][docs].\n\n[docs]: https://example.com', 'See the docs.'],
		['autolinks', 'Go to <https://example.com>.', 'Go to https://example.com.'],
		[
			'emphasis',
			'This is **bold**, *italic* and _also italic_.',
			'This is bold, italic and also italic.',
		],
		['inline code', 'Addresses look like `0x...`.', 'Addresses look like 0x....'],
		['escaped characters', 'Not \\*emphasis\\* here.', 'Not *emphasis* here.'],
		['character references', 'Fish &amp; chips &lt;3 &quot;yes&quot;', 'Fish & chips <3 "yes"'],
		['raw HTML', 'Keep <b>tags</b> as text.', 'Keep <b>tags</b> as text.'],
		[
			'soft line breaks',
			'One sentence\nwrapped over\nthree lines.',
			'One sentence wrapped over three lines.',
		],
		['headings', '# Title\n\nBody.', 'Title\nBody.'],
		['bullet lists', 'Intro:\n\n* **One**: first\n* Two', 'Intro:\nOne: first\nTwo'],
		['ordered lists', '1. First\n2. Second', 'First\nSecond'],
		['blockquotes', '> Quoted\n\nAfter.', 'Quoted\nAfter.'],
	])('renders %s as plain text', (_name, markdown, expected) => {
		expect(markdownToPlainText(markdown)).toBe(expected)
	})

	it('collapses whitespace in text content', () => {
		expect(
			renderTypographicContentToPlainText(
				{ contentType: ContentType.TEXT, text: 'Is {{WALLET_NAME}}\nopen source?' },
				{ WALLET_NAME: 'Wallet' },
			),
		).toBe('Is Wallet open source?')
	})

	it('leaves no Markdown syntax or link destinations in attribute questions and explanations', () => {
		for (const attributeGroup of Object.values(attributeTree)) {
			for (const { attribute } of attributeGroup.attributes) {
				for (const content of [attribute.question, attribute.why]) {
					const text = renderTypographicContentToPlainText(content, { WALLET_NAME: 'Wallet' })

					expect(text, attribute.id).not.toMatch(/\]\(|\*\*|`|#wb-format=|\{\{|\n\n/)
				}
			}
		}
	})
})
