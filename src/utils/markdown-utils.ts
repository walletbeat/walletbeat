import { micromark, parse, postprocess, preprocess } from 'micromark'

import {
	ContentType,
	type Frontmatter,
	type MarkdownContent,
	type MarkdownContentWithFrontmatter,
	prerenderTypographicContent,
	type TypographicContent,
} from '../types/content'
import type { Strings } from '../types/utils/string-templates'

const standaloneUrlRegExps = {
	prose: /\bhttps?:\/\/[^\s,)'"\]]+/gi,
	source: /https?:\/\/[^\s'"`<>]+/gi,
}

/** Find URL ranges, stopping at string delimiters in source and surrounding punctuation in prose. */
export function extractUrlRanges(
	text: string,
	context: 'prose' | 'source' = 'prose',
): { start: number; end: number }[] {
	return Array.from(text.matchAll(standaloneUrlRegExps[context]), match => ({
		start: match.index,
		end: match.index + match[0].length,
	}))
}

/** Prose and excluded ranges share the source text's UTF-16 offsets. */
export interface ExtractedProse {
	prose: string
	excludedRanges: { start: number; end: number }[]
}

const nonProseTokenTypes = new Set([
	'codeText',
	'codeFenced',
	'codeIndented',
	'resource',
	'reference',
	'definition',
	'autolink',
])

function maskTextRanges(text: string, ranges: { start: number; end: number }[]): string {
	const parts: string[] = []
	let cursor = 0

	for (const { start, end } of ranges) {
		parts.push(text.slice(cursor, start))
		parts.push(text.slice(start, end).replace(/[^\r\n]/g, ' '))
		cursor = end
	}
	parts.push(text.slice(cursor))

	return parts.join('')
}

/**
 * Keep visible link labels, but mask Markdown code and link destinations with spaces.
 * Standalone URLs are masked in every format. Preserve UTF-16 offsets and line endings
 * so diagnostics still point to the original text.
 */
export function extractProse(
	text: string,
	language: 'markdown' | 'plaintext' | 'typst' = 'markdown',
): ExtractedProse {
	const excludedRanges: { start: number; end: number }[] = []

	if (language === 'markdown') {
		const events = postprocess(
			parse()
				.document()
				.write(preprocess()(text, undefined, true)),
		)

		for (const [phase, token] of events) {
			const previousEnd = excludedRanges.at(-1)?.end ?? 0

			if (
				phase === 'enter' &&
				nonProseTokenTypes.has(token.type) &&
				token.start.offset >= previousEnd
			) {
				excludedRanges.push({ start: token.start.offset, end: token.end.offset })
			}
		}
	}

	const prose = maskTextRanges(text, excludedRanges)

	excludedRanges.push(...extractUrlRanges(prose))
	excludedRanges.sort((a, b) => a.start - b.start)

	return { prose: maskTextRanges(text, excludedRanges), excludedRanges }
}

/**
 * Extract all markdown-style links from a document.
 * Returns an array of { text, url, line, isImage } objects.
 * Skips links inside code blocks and inline code.
 */
export interface ExtractedLink {
	/** The display text of the link (or alt text for images). */
	text: string
	/** The URL of the link. */
	url: string
	/** The 1-based line number where the link appears. */
	line: number
	/** Whether this link is an image (`![alt](url)`). */
	isImage: boolean
}

/**
 * Extract all links from a Markdown document.
 * Skips links inside code blocks (fenced and indented) and inline code.
 * Handles both standard links `[text](url)` and images `![alt](url)`.
 */
export function extractMarkdownLinks(content: string): ExtractedLink[] {
	const links: ExtractedLink[] = []
	const lines = content.split('\n')
	let inCodeBlock = false
	let codeBlockFenceLength = 0

	for (let lineNum = 0; lineNum < lines.length; lineNum++) {
		const line = lines[lineNum]
		const lineNum1 = lineNum + 1 // 1-based

		// Track fenced code blocks
		const trimmedLine = line.trimStart()
		const backtickMatch = trimmedLine.match(/`+/)
		const backtickLength = backtickMatch ? backtickMatch[0].length : 0

		// Opening fence: 3+ backticks, optionally followed by a language specifier.
		// Closing fence: 3+ backticks followed by only whitespace.
		// Per CommonMark, the info string after opening backticks cannot contain backticks.
		const hasFenceBackticks = backtickLength >= 3
		const isOpeningFence = hasFenceBackticks && !inCodeBlock
		const isClosingFence =
			hasFenceBackticks &&
			inCodeBlock &&
			backtickLength >= codeBlockFenceLength &&
			trimmedLine.slice(backtickLength).match(/^\s*$/)

		if (isOpeningFence) {
			inCodeBlock = true
			codeBlockFenceLength = backtickLength
			continue
		}

		if (isClosingFence) {
			inCodeBlock = false
			codeBlockFenceLength = 0
			continue
		}

		if (inCodeBlock) {
			continue
		}

		// Track indented code blocks (4+ spaces)
		if (/^ {4,}/.test(line) && !line.trim().startsWith('[')) {
			continue
		}

		// Remove inline code from the line before searching for links
		const lineWithoutInlineCode = line.replace(/`[^`]+`/g, match => {
			// Replace with same-length spaces to preserve positions
			return ' '.repeat(match.length)
		})

		// Match standard links and images:
		// - [text](url) or [text](url "title")
		// - [text](<url>) for URLs with special chars like parentheses
		const linkRegex = /(!?)\[([^\]]*)]\((?:<([^>]+)>|([^)\s]+))(?:\s+\S*)?\)/g

		let match: RegExpExecArray | null

		while ((match = linkRegex.exec(lineWithoutInlineCode)) !== null) {
			const isImage = match[1] === '!'
			const text = match[2]
			const url = match[3] ?? match[4] // bracket-style or plain

			links.push({ text, url, line: lineNum1, isImage })
		}

		// Match reference link definitions: [ref]: url or [ref]: <url>
		const refRegex = /^\s*\[[^\]]+\]:\s+(<[^>]+>|\S+)/gm

		let refMatch: RegExpExecArray | null

		while ((refMatch = refRegex.exec(lineWithoutInlineCode)) !== null) {
			let url = refMatch[1]

			// Strip angle brackets from bracket-style URLs
			if (url.startsWith('<') && url.endsWith('>')) {
				url = url.slice(1, -1)
			}

			links.push({
				text: refMatch[0].slice(0, refMatch[0].indexOf(':')),
				url,
				line: lineNum1,
				isImage: false,
			})
		}
	}

	return links
}

/**
 * Collapse runs of 3+ newlines to exactly two (one blank line).
 */
export function normalizeMarkdownBlankLines(content: string): string {
	return content.replace(/\n{3,}/g, '\n\n')
}

/**
 * Convert text into markdown blockquote lines, handling multi-line input.
 */
export function markdownBlockquote(text: string): string[] {
	return text
		.trim()
		.split('\n')
		.map(line => (line === '' ? '>' : `> ${line}`))
}

/**
 * Collapse a possibly multi-line string into a single trimmed line.
 * Intended for short inline text only (e.g. reference explanations).
 * Throws if the input contains multiline-only markdown (triple-backtick code
 * blocks or blockquote lines), since flattening those would produce invalid output.
 */
export function collapseToSingleLine(text: string): string {
	const trimmed = text.trim()

	if (trimmed.includes('```')) {
		throw new Error(
			'collapseToSingleLine does not support triple-backtick code blocks; input must be inline-only text',
		)
	}

	if (/^\s*>/m.test(trimmed)) {
		throw new Error(
			'collapseToSingleLine does not support blockquote lines; input must be inline-only text',
		)
	}

	return trimmed.replace(/\s+/g, ' ')
}

const htmlBlockEndRegExp = /<\/(?:p|li|h[1-6]|blockquote|pre)>|<br \/>|<hr \/>/g

/** The only character references that micromark writes in its HTML output. */
const micromarkCharacterReferences: Record<string, string> = {
	amp: '&',
	gt: '>',
	lt: '<',
	quot: '"',
}

/**
 * Render Markdown to the plain text that a reader of the rendered HTML sees.
 * Link text is kept; link destinations, emphasis markers, code delimiters and
 * other Markdown syntax are dropped. Each block (paragraph, list item,
 * heading) goes on its own line.
 * Useful where HTML cannot be used, such as structured data for search engines.
 */
export function markdownToPlainText(markdown: string): string {
	return micromark(markdown, { allowDangerousHtml: false })
		.replace(/[ \t]*\n[ \t]*/g, ' ')
		.replace(htmlBlockEndRegExp, '\n')
		.replace(/<[^>]*>/g, '')
		.replace(/&(amp|gt|lt|quot);/g, (_match, name: string) => micromarkCharacterReferences[name])
		.split('\n')
		.map(line => line.trim())
		.filter(line => line !== '')
		.join('\n')
}

/**
 * Render typographic content with the given template strings to plain text.
 * Markdown content goes through `markdownToPlainText`. Text content has its
 * whitespace collapsed, the same way HTML displays it.
 */
export function renderTypographicContentToPlainText<_Strings extends Strings = null>(
	content: TypographicContent<_Strings>,
	strings: _Strings,
): string {
	const rendered = prerenderTypographicContent(content, strings)

	switch (rendered.contentType) {
		case ContentType.TEXT:
			return rendered.text.replace(/[ \t\r\n]+/g, ' ').trim()
		case ContentType.MARKDOWN:
			return markdownToPlainText(rendered.markdown)
	}
}

/**
 * Strip YAML-like block scalars from Frontmatter lines.
 * Handles `>` (folded) and `|` (literal) block indicators.
 * Returns { key, value, isBlockStart } where isBlockStart indicates
 * the value is empty and subsequent indented lines belong to this block.
 */
function parseFrontmatterLine(line: string): { key: string; value: string; isBlockStart: boolean } {
	const match = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line)

	if (!match) {
		throw new Error(`Invalid frontmatter line: ${line}`)
	}

	const key = match[1]
	const rawValue = match[2].trim()

	if (rawValue === '>' || rawValue === '|') {
		return { key, value: '', isBlockStart: true }
	}

	return { key, value: rawValue, isBlockStart: false }
}

/**
 * Parse Frontmatter text into a typed record.
 * Supports inline values, folded blocks (>), and literal blocks (|).
 *
 * @param frontmatterText The raw Frontmatter text (between the --- delimiters).
 * @param expected Record from expected Frontmatter keys to `true`.
 * @throws Error if any of the expected Frontmatter keys is not found.
 */
function parseFrontmatter<_Frontmatter extends Frontmatter = {}>(
	frontmatterText: string,
	expected: { [K in keyof _Frontmatter]: true },
): _Frontmatter {
	const lines = frontmatterText.split('\n')
	const result: Record<string, string> = {}
	let i = 0

	while (i < lines.length) {
		const line = lines[i]

		if (line.trim() === '') {
			i++
			continue
		}

		// Check if this line is a continuation of a block scalar (indented)
		if (line.startsWith('  ') || line.startsWith('\t')) {
			// This should be handled by the block scalar logic below
			// If we reach here without a pending block, it's an error
			throw new Error(`Unexpected indented line in frontmatter without block scalar: ${line}`)
		}

		const parsed = parseFrontmatterLine(line)
		const { key, value, isBlockStart } = parsed

		if (isBlockStart) {
			const blockLines: string[] = []

			i++
			while (i < lines.length) {
				const blockLine = lines[i]

				// Empty lines within block scalars are allowed
				if (blockLine === '') {
					i++
					// An empty line might signal the end of the block if the next non-empty line is not indented
					let peek = i

					while (peek < lines.length && lines[peek] === '') {
						peek++
					}

					if (
						peek < lines.length &&
						!(lines[peek].startsWith('  ') || lines[peek].startsWith('\t'))
					) {
						// End of block
						break
					}

					// Otherwise, keep the empty line and continue
					blockLines.push('')
					continue
				}

				if (blockLine.startsWith('  ') || blockLine.startsWith('\t')) {
					// Strip common indentation (2 spaces or 1 tab)
					blockLines.push(blockLine.replace(/^[ \t]+/, ''))
					i++
				} else {
					// Non-indented line ends the block
					break
				}
			}

			// Trim trailing empty lines from the block
			while (blockLines.length > 0 && blockLines[blockLines.length - 1] === '') {
				blockLines.pop()
			}

			if (value === '') {
				// We need to check the original indicator; re-parse the header line
				const headerMatch = /^([A-Za-z_][\w-]*)\s*:\s*(>||)$/.exec(lines[i - blockLines.length - 1])
				const indicator = headerMatch ? headerMatch[2] : '|'

				if (indicator === '>') {
					// Folded: collapse newlines to spaces
					result[key] = blockLines.join(' ')
				} else {
					// Literal: preserve newlines
					result[key] = blockLines.join('\n')
				}
			}
		} else {
			result[key] = value
			i++
		}
	}

	// Validate all expected keys are present
	function isFrontmatter<_Frontmatter extends Frontmatter>(
		obj: Record<string, string>,
	): asserts obj is _Frontmatter {
		for (const key of Object.keys(expected)) {
			const keyStr = String(key)

			if (!(keyStr in obj)) {
				throw new Error(`Missing required frontmatter key: ${keyStr}`)
			}
		}
	}

	isFrontmatter<_Frontmatter>(result)

	return result
}

/**
 * Parse Markdown document that is expected to have Frontmatter.
 * Strips blank lines before Frontmatter and at the end of the document.
 *
 * @param markdown The raw Markdown document.
 * @param frontmatter Record from expected Frontmatter keys to `true`.
 * @throws Error if any of the expected Frontmatter keys is not found.
 */
export function parseMarkdownWithFrontmatter<_Frontmatter extends Frontmatter = {}>(
	markdown: string,
	frontmatter: { [K in keyof _Frontmatter]: true },
): MarkdownContentWithFrontmatter<null, _Frontmatter> {
	// Strip leading blank lines
	const doc = markdown.replace(/^\s+/, '')

	// Must start with ---
	if (!doc.startsWith('---')) {
		throw new Error('Markdown document does not start with frontmatter delimiter (---)')
	}

	// Split on the first --- to get past the opening delimiter
	const afterOpening = doc.slice(3) // Remove the leading ---

	// Find the closing ---
	const closingIndex = afterOpening.indexOf('\n---')

	if (closingIndex === -1) {
		throw new Error('Missing closing frontmatter delimiter (---)')
	}

	const frontmatterText = afterOpening.slice(0, closingIndex)
	const bodyAfterFrontmatter = afterOpening.slice(closingIndex + '\n---'.length)
	const parsedFrontmatter = parseFrontmatter<_Frontmatter>(frontmatterText, frontmatter)
	const body = bodyAfterFrontmatter.replace(/^\s+/, '').replace(/\s+$/, '')

	return {
		contentType: ContentType.MARKDOWN,
		markdown: body,
		strings: null,
		frontmatter: parsedFrontmatter,
	}
}

/**
 * Strip the single H1 title from a MarkdownContent body.
 * Validates that there is exactly one H1 heading and it is the first non-empty line.
 * Also strips blank lines between the H1 and the next content.
 *
 * @param content The Markdown content.
 * @throws Error if there is no H1, multiple H1s, or if the H1 is not the first non-empty line.
 * @returns MarkdownContent with the H1 and surrounding blank lines removed.
 */
export function stripMarkdownTitle<_Strings extends Strings = null>(
	content: MarkdownContent<_Strings>,
): MarkdownContent<_Strings> {
	const lines = content.markdown.split('\n')
	const h1Indices: number[] = []
	let inCodeBlock = false

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i]

		// Track triple-backtick code blocks
		if (line.trim().startsWith('```')) {
			inCodeBlock = !inCodeBlock
			continue
		}

		// Only look for H1 headings outside code blocks
		if (!inCodeBlock && /^# /.test(line)) {
			h1Indices.push(i)
		}
	}

	// Validate exactly one H1
	if (h1Indices.length === 0) {
		throw new Error('Markdown body must contain exactly one H1 heading, but found none')
	}

	if (h1Indices.length > 1) {
		throw new Error(
			`Markdown body must contain exactly one H1 heading, but found ${h1Indices.length}. Found at indices: ${h1Indices.join(', ')}`,
		)
	}

	const h1Index = h1Indices[0]

	// Validate it's the first non-empty line
	for (let i = 0; i < h1Index; i++) {
		if (lines[i].trim() !== '') {
			throw new Error(
				`The H1 heading must be the first non-empty line, but found content at line ${i + 1}: ${lines[i]}`,
			)
		}
	}

	// Remove the H1 and any blank lines before and after it
	const resultLines: string[] = []

	// Keep blank lines before H1 (there shouldn't be any non-empty lines, validated above)
	// Actually, we strip leading blank lines too since they come from the frontmatter separation
	// Find the first non-empty line (which should be the H1)
	let start = 0

	while (start < lines.length && lines[start].trim() === '') {
		start++
	}

	// Skip the H1 line
	start++

	// Skip blank lines immediately after the H1
	while (start < lines.length && lines[start].trim() === '') {
		start++
	}

	// Copy the rest
	for (let i = start; i < lines.length; i++) {
		resultLines.push(lines[i])
	}

	// Strip trailing blank lines from the result
	while (resultLines.length > 0 && resultLines[resultLines.length - 1].trim() === '') {
		resultLines.pop()
	}

	return {
		contentType: ContentType.MARKDOWN,
		markdown: resultLines.join('\n'),
		strings: content.strings,
	}
}
