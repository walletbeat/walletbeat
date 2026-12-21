import { createHash } from 'node:crypto'
import { existsSync, promises as fs, readFileSync } from 'node:fs'
import path from 'node:path'

import { create as createFont } from 'fontkitten'
import { format, resolveConfig } from 'prettier'
import sax from 'sax'
import { type Config, loadConfig, optimize } from 'svgo'
import svgtofont from 'svgtofont'
import ttf2eot from 'ttf2eot'
import ttf2woff from 'ttf2woff'
import ttf2woff2 from 'ttf2woff2'

import { getRepositoryRoot } from '@/utils/codebase'

import { removeCSSOutline } from './svg-stroke-removal'

// Color attributes that can appear on SVG elements
const SVG_COLOR_ATTRIBUTES = ['fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color']

// Regex to match presentation attributes like fill="..." or stroke="..."
const PRESENTATION_ATTR_REGEX = new RegExp(
	`(?:${SVG_COLOR_ATTRIBUTES.join('|')})\\s*=\\s*["']([^"']*)["']`,
	'gi',
)

// Regex to match CSS-in-style declarations like fill: ...; or stroke: ...;
const STYLE_COLOR_ATTR_REGEX = new RegExp(
	`(?:${SVG_COLOR_ATTRIBUTES.join('|')})\\s*:\\s*([^;}"']+);?`,
	'gi',
)

/** Keywords that are explicitly allowed (non-color values) */
const ALLOWED_KEYWORDS = new Set([
	'none',
	'inherit',
	'currentcolor',
	'transparent',
	'initial',
	'unset',
])

/**
 * Check if a hex color represents black (R=G=B=0). Alpha channel is allowed to vary.
 */
function isBlackHex(hex: string) {
	const cleaned = hex.replace(/^#/, '')

	// #RGB
	if (cleaned.length === 3) {
		return cleaned[0] === cleaned[1] && cleaned[1] === cleaned[2] && cleaned[0] === '0'
	}

	// #RGBA
	if (cleaned.length === 4) {
		return cleaned[0] === cleaned[1] && cleaned[1] === cleaned[2] && cleaned[0] === '0'
	}

	// #RRGGBB
	if (cleaned.length === 6) {
		return (
			cleaned[0] === cleaned[1] &&
			cleaned[1] === cleaned[2] &&
			cleaned[2] === cleaned[3] &&
			cleaned[3] === cleaned[4] &&
			cleaned[4] === cleaned[5] &&
			cleaned[0] === '0'
		)
	}

	// #RRGGBBAA
	if (cleaned.length === 8) {
		return (
			cleaned[0] === cleaned[1] &&
			cleaned[1] === cleaned[2] &&
			cleaned[2] === cleaned[3] &&
			cleaned[3] === cleaned[4] &&
			cleaned[4] === cleaned[5] &&
			cleaned[0] === '0'
		)
	}

	return false
}

/**
 * Parse a numeric color component (integer 0-255 or percentage 0%-100%).
 * Returns the value as a number 0-255, or -1 if not zero.
 */
function parseColorComponent(component: string) {
	const trimmed = component.trim()

	if (trimmed.endsWith('%')) {
		const pct = parseFloat(trimmed.slice(0, -1))

		return pct === 0 ? 0 : -1
	}

	const val = parseFloat(trimmed)

	return val === 0 ? 0 : -1
}

/**
 * Check if an rgb()/rgba() color represents black (R=G=B=0). Alpha is allowed to vary.
 */
function isBlackRgb(color: string) {
	// Match rgb(...) or rgba(...) with either comma-separated or space-separated values
	const match = color.match(/^(?:rgba?)\(\s*(.+?)\s*(?:\/\s*(.+?)\s*)?\)$/i)

	if (!match) {
		return false
	}

	const group1 = match[1].trim()
	// Alpha from slash syntax is in group2
	// If no slash, alpha might be comma-separated inside group1

	let components: string[]

	if (group1.includes(',')) {
		components = group1.split(',')
	} else {
		// Space-separated: "0 0 0" or "0 0 0 / 0.5"
		components = group1.split(/\s+/)
	}

	if (components.length === 4) {
		components.pop() // Strip alpha part.
	}

	if (components.length < 3) {
		return false
	}

	const r = parseColorComponent(components[0])
	const g = parseColorComponent(components[1])
	const b = parseColorComponent(components[2])

	return r === 0 && g === 0 && b === 0
}

/**
 * Validate that all colors in an SVG are black or transparent black only.
 * Returns errors found.
 */
export function validateSvgIsMonochromeBlack(svgContent: string) {
	const errors: string[] = []

	// Check presentation attributes
	for (const match of svgContent.matchAll(PRESENTATION_ATTR_REGEX)) {
		const attrName = match[0].split(/\s*=/)[0].trim()
		const rawValue = match[1].trim()

		validateSingleColor(rawValue, `${attrName}`, errors)
	}

	// Check CSS-in-style declarations
	for (const match of svgContent.matchAll(STYLE_COLOR_ATTR_REGEX)) {
		const fullMatch = match[0]
		const attrName = fullMatch.split(':')[0].trim()
		const rawValue = match[1].trim()

		validateSingleColor(rawValue, `${attrName} (in style)`, errors)
	}

	return errors
}

function validateSingleColor(rawValue: string, attrLabel: string, errors: string[]) {
	const value = rawValue.trim().toLowerCase()

	if (!value) {
		return
	}

	// Allow special keywords
	if (ALLOWED_KEYWORDS.has(value)) {
		return
	}

	// Check hex colors
	if (value.startsWith('#')) {
		if (!isBlackHex(value)) {
			errors.push(`${attrLabel} has non-black color: ${rawValue}`)
		}

		return
	}

	// Check rgb()/rgba()
	if (value.startsWith('rgb(')) {
		if (!isBlackRgb(rawValue)) {
			errors.push(`${attrLabel} has non-black color: ${rawValue}`)
		}

		return
	}

	// Check hsl()/hsla() - these are not black (unless degenerate edge cases)
	if (value.startsWith('hsl(')) {
		errors.push(`${attrLabel} has non-black color (HSL): ${rawValue}`)

		return
	}

	// Check named colors - if it's a single word that's not a known keyword,
	// it might be a named color. The only allowed named color is 'black'.
	if (!value.includes(' ') && !value.includes('(') && value !== 'black') {
		errors.push(`${attrLabel} has non-black named color: ${rawValue}`)

		return
	}
}

export type IconUnicodeSequences = Readonly<Record<string, string>>

export const iconFontStartCharCode = 0xea01
export const maxIconFontChars = 255
const iconFontGeneratorVersion = 'emoji-unicode-sequence-cmap14-ink-bounds-v4'
const saxMaxBufferLengthCap = 1024 * 1024 * 1024

const svgToFontOptions = {
	startUnicode: iconFontStartCharCode,
	svgicons2svgfont: {
		fontHeight: 1000,
		normalize: true,
	},
	svg2ttf: {
		ts: 0,
	},
} as const

const generatedFontFormats = ['ttf', 'eot', 'woff', 'woff2', 'svg'] as const

export const repeatedIconFontUnicodeSequences = (iconUnicodeSequences: IconUnicodeSequences) =>
	Object.fromEntries(
		Object.entries(
			Object.entries(iconUnicodeSequences).reduce<Record<string, string[]>>(
				(duplicates, [iconName, unicodeSequence]) => {
					duplicates[unicodeSequence] ??= []
					duplicates[unicodeSequence].push(iconName)

					return duplicates
				},
				{},
			),
		).filter(([_unicodeSequence, iconNames]) => iconNames.length > 1),
	)

const iconFontCSSRuleForIcon = (key: string, iconContent: string) =>
	[`&[data-icon~='${key}'] {`, `\t--icon-content: '${iconContent}';`, '}'].join('\n')

/** Lowercase-camelCase a name so it can be used as an identifier base. */
const identifierBaseName = (name: string) =>
	name
		.replace(/^[A-Z]+(?=[A-Z][a-z])/, prefix => prefix.toLowerCase())
		.replace(/^./, firstChar => firstChar.toLowerCase())

export const generatedIconFontTypescript = (
	fontName: string,
	fontTypeName: string,
	variants: readonly string[],
	iconUnicodeSequences: IconUnicodeSequences,
	knownSingleVariantIcons: Record<string, string> = {},
) => {
	const baseName = identifierBaseName(fontName)
	const emojiSequencesName = `${identifierBaseName(fontTypeName)}EmojiSequences`
	const iconIdTypeName = `${fontTypeName}ID`
	const markersName = `${baseName}Markers`
	const validIconIDsName = `${baseName}IDs`
	const markers = variants.map(variant => `${fontName}-${variant}`)

	return [
		'/** Set of icons mapped to their emoji. */',
		`export const ${emojiSequencesName} = ${JSON.stringify(iconUnicodeSequences)} as const`,
		'',
		`/** Icon ID for ${fontTypeName}. */`,
		`export type ${iconIdTypeName} = keyof typeof ${emojiSequencesName}`,
		'',
		`/** Emoji of a ${fontTypeName}, the form in which content refers to an icon. */`,
		`export type ${fontTypeName}Emoji = (typeof ${emojiSequencesName})[${iconIdTypeName}]`,
		'',
		`/** The icon ID rendered for each ${fontTypeName} emoji. */`,
		`export const ${identifierBaseName(fontTypeName)}IDsByEmoji: ReadonlyMap<string, ${iconIdTypeName}> = new Map(`,
		`\tObject.entries(${emojiSequencesName}).map(([id, emoji]) => [emoji, id]),`,
		')',
		'',
		`/** The ${fontName} data-icon variant markers. */`,
		`export const ${markersName} = new Set(${JSON.stringify(markers)})`,
		'',
		`/** Every valid ${iconIdTypeName} for the ${fontName} font. */`,
		`export const ${validIconIDsName} = new Set(Object.keys(${emojiSequencesName}))`,
		'',
		'/** Icons that have only a single variant, mapped to that variant. */',
		`export const knownSingleVariantIcons: Partial<Record<${iconIdTypeName}, string>> = ${JSON.stringify(knownSingleVariantIcons)}`,
		'',
	].join('\n')
}

const sfntChecksumAdjustment = 0xb1b0afba
const postCustomGlyphNameStart = 258

// SFNT tables are padded to 4-byte boundaries for checksum and table layout
// purposes. The font file can become unreadable if offsets are not aligned.
const align4 = (value: number) => (value + 3) & ~3

const checksumForTable = (table: Buffer) => {
	let checksum = 0
	const paddedTable = Buffer.alloc(align4(table.length))

	table.copy(paddedTable)

	for (let offset = 0; offset < paddedTable.length; offset += 4) {
		checksum = (checksum + paddedTable.readUInt32BE(offset)) >>> 0
	}

	return checksum
}

// TTF is an SFNT container: a short header plus a directory of named tables
// such as `cmap`, `post`, `head`, and `maxp`. We only need enough structure to
// replace one table after svgtofont writes the base font.
const parseSfntTables = (fontBuffer: Buffer) => {
	const tableCount = fontBuffer.readUInt16BE(4)
	const tables: Array<{
		tag: string
		checksum: number
		offset: number
		length: number
		data: Buffer
	}> = []

	for (let index = 0; index < tableCount; index++) {
		const recordOffset = 12 + index * 16
		const tag = fontBuffer.toString('ascii', recordOffset, recordOffset + 4)
		const offset = fontBuffer.readUInt32BE(recordOffset + 8)
		const length = fontBuffer.readUInt32BE(recordOffset + 12)

		tables.push({
			tag,
			checksum: fontBuffer.readUInt32BE(recordOffset + 4),
			offset,
			length,
			data: fontBuffer.subarray(offset, offset + length),
		})
	}

	return tables
}

const glyphIdByName = (fontBuffer: Buffer) => {
	const tables = parseSfntTables(fontBuffer)
	const post = tables.find(table => table.tag === 'post')!
	const maxp = tables.find(table => table.tag === 'maxp')!

	// svgtofont preserves SVG filenames as custom glyph names in the `post`
	// table. The variation-sequence table stores glyph IDs, so we translate
	// from icon name -> glyph ID before writing cmap format 14.
	const glyphCount = maxp.data.readUInt16BE(4)
	const nameIndexes = Array.from({ length: glyphCount }, (_value, glyphId) =>
		post.data.readUInt16BE(34 + glyphId * 2),
	)
	const customNameCount = Math.max(
		0,
		...nameIndexes.map(nameIndex => nameIndex - postCustomGlyphNameStart + 1),
	)
	const customNames: string[] = []
	let customNameOffset = 34 + glyphCount * 2

	while (customNameOffset < post.data.length && customNames.length < customNameCount) {
		const length = post.data.readUInt8(customNameOffset)
		const start = customNameOffset + 1
		const end = start + length

		if (end > post.data.length) {
			break
		}

		customNames.push(post.data.toString('ascii', start, end))
		customNameOffset = end
	}
	const result = new Map<string, number>()

	for (const [glyphId, nameIndex] of nameIndexes.entries()) {
		const glyphName =
			nameIndex < postCustomGlyphNameStart
				? undefined
				: customNames[nameIndex - postCustomGlyphNameStart]

		if (glyphName !== undefined && glyphName !== '') {
			result.set(glyphName, glyphId)
		}
	}

	return result
}

/** Native outline bounds in em units, independent of advance width and empty bearings. */
export const iconFontOutlineCSS = (fontBuffer: Buffer, variant: string) => {
	const font = createFont(fontBuffer)

	if (!('getGlyph' in font)) {
		throw new Error('Icon outline metadata requires a single font')
	}

	return [...glyphIdByName(fontBuffer)]
		.filter(([, glyphId]) => font.getGlyph(glyphId).path.commands.length > 0)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([name, glyphId]) => {
			const bounds = font.getGlyph(glyphId).path.bbox
			const metrics = {
				minX: bounds.minX / font.unitsPerEm,
				maxX: bounds.maxX / font.unitsPerEm,
				height: (bounds.maxY - bounds.minY) / font.unitsPerEm,
				top: (font.ascent - bounds.maxY) / font.unitsPerEm,
				advance: font.getGlyph(glyphId).advanceWidth / font.unitsPerEm,
			}

			if (!Object.values(metrics).every(Number.isFinite) || !(metrics.height > 0)) {
				throw new Error(`Icon ${name} has no finite outline`)
			}

			return [
				`[data-icon~='${name}'],`,
				`[data-icon-metrics='${name}'] {`,
				...Object.entries(metrics).map(
					([metric, value]) =>
						`\t---icon-ink-${metric}-${variant}: ${Number(value.toPrecision(10))};`,
				),
				'}',
			].join('\n')
		})
}

// Replace a single SFNT table and recompute table checksums. This is intentionally
// narrow: the only caller patches `cmap` after svgtofont writes the TTF.
const fontWithTable = (fontBuffer: Buffer, tag: string, tableData: Buffer) => {
	const tables = parseSfntTables(fontBuffer)
	const table = tables.find(entry => entry.tag === tag)!

	table.data = tableData
	table.length = tableData.length
	tables.sort((tableA, tableB) => tableA.tag.localeCompare(tableB.tag))

	const tableCount = tables.length
	const headerLength = 12 + tableCount * 16
	let nextOffset = headerLength

	// Repack all tables after the modified table so each directory record has
	// the new offset, length, and checksum. This avoids depending on the old
	// table's byte length matching the replacement table.
	for (const entry of tables) {
		entry.offset = nextOffset
		entry.length = entry.data.length
		entry.checksum = checksumForTable(entry.data)
		nextOffset += align4(entry.length)
	}

	const output = Buffer.alloc(nextOffset)

	fontBuffer.copy(output, 0, 0, 12)

	for (const [index, entry] of tables.entries()) {
		const recordOffset = 12 + index * 16

		output.write(entry.tag, recordOffset, 4, 'ascii')
		output.writeUInt32BE(entry.checksum, recordOffset + 4)
		output.writeUInt32BE(entry.offset, recordOffset + 8)
		output.writeUInt32BE(entry.length, recordOffset + 12)
		entry.data.copy(output, entry.offset)
	}

	const head = tables.find(entry => entry.tag === 'head')!

	// The whole-font checksum adjustment lives inside `head`. The checksum must
	// be computed with this field zeroed, then written back as the value that
	// makes the full font checksum match the OpenType-required magic constant.
	output.writeUInt32BE(0, head.offset + 8)
	output.writeUInt32BE((sfntChecksumAdjustment - checksumForTable(output)) >>> 0, head.offset + 8)

	return output
}

const fontWithEmojiVariationSequences = (
	fontBuffer: Buffer,
	iconUnicodeSequences: IconUnicodeSequences,
) => {
	// svgtofont maps emoji-presenting strings like "❤️" to the base Unicode codepoint,
	// but it does not add the cmap format-14 variation selector table. Browsers need
	// that table to pick this font's SVG glyph for U+2764 U+FE0F instead of falling
	// through to a platform color emoji font.
	const glyphIds = glyphIdByName(fontBuffer)
	const mappings = Object.entries(iconUnicodeSequences).flatMap(([iconName, iconSequence]) => {
		const codepoints = [...iconSequence].map(codepoint => codepoint.codePointAt(0))

		if (codepoints.length !== 2 || codepoints[0] === undefined || codepoints[1] !== 0xfe0f) {
			return []
		}

		return [
			{
				baseCodepoint: codepoints[0],
				glyphId: glyphIds.get(iconName)!,
				variationSelector: codepoints[1],
			},
		]
	})

	if (mappings.length === 0) {
		return fontBuffer
	}

	const cmap = parseSfntTables(fontBuffer).find(table => table.tag === 'cmap')!

	const subtableCount = cmap.data.readUInt16BE(2)
	const retainedRecords: { platformId: number; encodingId: number; table: Buffer }[] = []
	const seenOffsets = new Set<number>()

	for (let index = 0; index < subtableCount; index++) {
		const recordOffset = 4 + index * 8
		const platformId = cmap.data.readUInt16BE(recordOffset)
		const encodingId = cmap.data.readUInt16BE(recordOffset + 2)
		const subtableOffset = cmap.data.readUInt32BE(recordOffset + 4)
		const format = cmap.data.readUInt16BE(subtableOffset)

		if (format === 14) {
			continue
		}

		// Multiple cmap records may point at the same subtable. Retain each
		// unique subtable once so offsets can be regenerated cleanly below.
		if (seenOffsets.has(subtableOffset)) {
			continue
		}

		seenOffsets.add(subtableOffset)

		const length =
			format === 12
				? cmap.data.readUInt32BE(subtableOffset + 4)
				: cmap.data.readUInt16BE(subtableOffset + 2)

		retainedRecords.push({
			platformId,
			encodingId,
			table: cmap.data.subarray(subtableOffset, subtableOffset + length),
		})
	}

	// cmap format 14 stores Unicode variation sequence mappings. We only emit
	// non-default mappings for base-codepoint + U+FE0F sequences that already have
	// named glyphs in the generated font.
	const mappingsBySelector = new Map<
		number,
		Array<{ baseCodepoint: number; glyphId: number; variationSelector: number }>
	>()

	for (const mapping of mappings) {
		const selectorMappings = mappingsBySelector.get(mapping.variationSelector) ?? []

		selectorMappings.push(mapping)
		mappingsBySelector.set(mapping.variationSelector, selectorMappings)
	}

	const selectorEntries = [...mappingsBySelector.entries()].sort(
		([selectorA], [selectorB]) => selectorA - selectorB,
	)
	// Format 14 stores one selector record per variation selector. Each selector
	// points to a non-default UVS table containing base codepoint -> glyph ID
	// mappings. Here that means U+FE0F plus every emoji base character that must
	// select this SVG font instead of the platform emoji font.
	const format14HeaderLength = 10 + selectorEntries.length * 11
	const mappingTables = selectorEntries.map(([variationSelector, selectorMappings]) => ({
		variationSelector,
		mappings: selectorMappings
			.slice()
			.sort(
				(mappingA, mappingB) =>
					mappingA.baseCodepoint - mappingB.baseCodepoint || mappingA.glyphId - mappingB.glyphId,
			)
			.map(mapping => ({
				baseCodepoint: mapping.baseCodepoint,
				glyphId: mapping.glyphId,
			})),
	}))
	const format14Length =
		format14HeaderLength +
		mappingTables.reduce((size, table) => size + 4 + table.mappings.length * 5, 0)
	const format14Table = Buffer.alloc(format14Length)

	format14Table.writeUInt16BE(14, 0)
	format14Table.writeUInt32BE(format14Length, 2)
	format14Table.writeUInt32BE(mappingTables.length, 6)

	let selectorRecordOffset = 10
	let mappingTableOffset = format14HeaderLength

	for (const table of mappingTables) {
		// Format 14 uses 24-bit integers for Unicode scalar values. Node has no
		// writeUInt24BE helper, so the selector and base codepoints are written
		// one byte at a time.
		format14Table.writeUInt8((table.variationSelector >> 16) & 0xff, selectorRecordOffset)
		format14Table.writeUInt8((table.variationSelector >> 8) & 0xff, selectorRecordOffset + 1)
		format14Table.writeUInt8(table.variationSelector & 0xff, selectorRecordOffset + 2)
		format14Table.writeUInt32BE(0, selectorRecordOffset + 3)
		format14Table.writeUInt32BE(mappingTableOffset, selectorRecordOffset + 7)
		format14Table.writeUInt32BE(table.mappings.length, mappingTableOffset)

		let mappingOffset = mappingTableOffset + 4

		for (const mapping of table.mappings) {
			format14Table.writeUInt8((mapping.baseCodepoint >> 16) & 0xff, mappingOffset)
			format14Table.writeUInt8((mapping.baseCodepoint >> 8) & 0xff, mappingOffset + 1)
			format14Table.writeUInt8(mapping.baseCodepoint & 0xff, mappingOffset + 2)
			format14Table.writeUInt16BE(mapping.glyphId, mappingOffset + 3)
			mappingOffset += 5
		}

		selectorRecordOffset += 11
		mappingTableOffset = mappingOffset
	}

	retainedRecords.push({
		platformId: 0,
		encodingId: 5,
		table: format14Table,
	})

	const headerLength = 4 + retainedRecords.length * 8
	const length =
		headerLength + retainedRecords.reduce((size, record) => size + record.table.length, 0)
	const patchedCmap = Buffer.alloc(length)

	// The cmap table header is just a directory of encoding records and offsets
	// to each subtable. After appending format 14, all subtable offsets are
	// rewritten from scratch to keep the binary compact and deterministic.
	patchedCmap.writeUInt16BE(0, 0)
	patchedCmap.writeUInt16BE(retainedRecords.length, 2)

	let subtableOffset = headerLength

	for (const [index, record] of retainedRecords.entries()) {
		const recordOffset = 4 + index * 8

		patchedCmap.writeUInt16BE(record.platformId, recordOffset)
		patchedCmap.writeUInt16BE(record.encodingId, recordOffset + 2)
		patchedCmap.writeUInt32BE(subtableOffset, recordOffset + 4)
		record.table.copy(patchedCmap, subtableOffset)
		subtableOffset += record.table.length
	}

	return fontWithTable(fontBuffer, 'cmap', patchedCmap)
}

export const generatedIconFontCSS = (
	fontVariants: readonly string[],
	cssRules: readonly string[],
) => {
	const fontFamilyBlocks = fontVariants
		.map(fontVariant =>
			[
				`[data-icon~='${fontVariant}'] {`,
				`\tfont-family: var(--fontFamily-${fontVariant});`,
				'\tfont-style: normal;',
				'\tfont-weight: 400;',
				'}',
			].join('\n'),
		)
		.join('\n\n')

	const sharedSelector = fontVariants.map(fontVariant => `[data-icon~='${fontVariant}']`).join(', ')

	const sharedBlock = [
		`${sharedSelector} {`,
		'\t-webkit-font-smoothing: subpixel-antialiased;',
		'\t-moz-osx-font-smoothing: grayscale;',
		'',
		'\t&::before {',
		'\t\tcontent: var(--icon-content);',
		'\t\tfont-size: var(--icon-size, 1em);',
		'\t}',
		'',
		"\t&[data-icon~='circle']::before {",
		'\t\tfont-size: calc(var(--icon-size, 2rem) * 0.55);',
		'\t}',
		'',
		"\t&[data-icon~='emoji'] {",
		'\t\tfont-family: var(--fontFamily-emoji);',
		'\t}',
		'',
		cssRules
			.map(cssRule =>
				cssRule
					.split('\n')
					.map(line => `\t${line}`)
					.join('\n'),
			)
			.join('\n\n'),
		'}',
	].join('\n')

	return [fontFamilyBlocks, sharedBlock].join('\n\n') + '\n'
}

export class SVGFont {
	public readonly fontName: string
	public readonly variants: readonly string[]
	public readonly fontTypeName: string
	public readonly svgIconsDir: string
	public readonly fontOutputDir: string
	public readonly cssOutputDir: string
	private readonly currentHash: string
	private readonly svgoConfig: Config
	private readonly iconUnicodeSequences: IconUnicodeSequences | null
	private readonly knownSingleVariantIcons: Record<string, string> | null

	private constructor(
		fontName: string,
		variants: readonly string[],
		fontTypeName: string,
		svgIconsDir: string,
		fontOutputDir: string,
		cssOutputDir: string,
		svgoConfig: Config,
		currentHash: string,
		iconUnicodeSequences: IconUnicodeSequences | null,
		knownSingleVariantIcons: Record<string, string> | null,
	) {
		this.fontName = fontName
		this.variants = variants
		this.fontTypeName = fontTypeName
		this.svgIconsDir = svgIconsDir
		this.fontOutputDir = fontOutputDir
		this.cssOutputDir = cssOutputDir
		this.svgoConfig = svgoConfig
		this.currentHash = currentHash
		this.iconUnicodeSequences = iconUnicodeSequences
		this.knownSingleVariantIcons = knownSingleVariantIcons
	}

	/** Full font names, e.g. `['wbicons-complex']` from base `wbicons` and variants `['complex']`. */
	get fullFontNames() {
		return this.variants.map(variant => `${this.fontName}-${variant}`)
	}

	/** SVG source directory for a given full font name, derived from the base svg dir. */
	svgIconsDirFor(fullFontName: string) {
		return path.join(this.svgIconsDir, fullFontName)
	}

	/** Font output directory for a given full font name, derived from the base font dir. */
	fontOutputDirFor(fullFontName: string) {
		return path.join(this.fontOutputDir, fullFontName)
	}

	/** Read, validate, and sort the SVG files in a single icon directory. */
	static async readSvgFiles(svgIconsDir: string) {
		const entries = await fs.readdir(svgIconsDir)

		if (entries.length === 0) {
			throw new Error(`SVG icons directory is empty: ${svgIconsDir}`)
		}

		if (entries.length > maxIconFontChars) {
			throw new Error(
				`This class only allows exporting up to ${maxIconFontChars}; bump this limit if necessary to increase.`,
			)
		}

		const svgFiles = await Promise.all(
			entries.map(async entry => {
				const fullPath = path.join(svgIconsDir, entry)
				const stat = await fs.stat(fullPath)

				if (!stat.isFile()) {
					throw new Error(
						`Found directory or other non-file entry inside ${svgIconsDir} (only .svg files allowed): ${fullPath}`,
					)
				}

				if (!entry.endsWith('.svg')) {
					throw new Error(`Found non-.svg file inside svgIconsDir: ${fullPath}`)
				}

				return [entry, await fs.readFile(fullPath, 'utf-8')] as const
			}),
		)

		svgFiles.sort(([fileA], [fileB]) => fileA.localeCompare(fileB))

		return svgFiles
	}

	static async computeHash(
		svgIconsDir: string,
		fontName: string,
		variants: readonly string[],
		fontTypeName: string,
		svgoConfig: Config,
		iconUnicodeSequences: IconUnicodeSequences | null,
		knownSingleVariantIcons: Record<string, string> | null,
	) {
		const fullFontNames = variants.map(variant => `${fontName}-${variant}`)
		const svgFilesByVariant = await Promise.all(
			fullFontNames.map(async fullFontName => {
				const variantSvgIconsDir = path.join(svgIconsDir, fullFontName)
				const svgFiles = await SVGFont.readSvgFiles(variantSvgIconsDir)

				return [fullFontName, svgFiles] as const
			}),
		)

		const hashParts = [
			fontName,
			JSON.stringify(variants),
			JSON.stringify(svgoConfig),
			JSON.stringify(svgToFontOptions),
			JSON.stringify(generatedFontFormats),
			iconFontGeneratorVersion,
			JSON.stringify(iconUnicodeSequences),
			JSON.stringify(knownSingleVariantIcons),
			generatedIconFontCSS(fullFontNames, [
				iconFontCSSRuleForIcon('__icon_name__', '__icon_content__'),
			]),
			generatedIconFontTypescript(
				fontName,
				fontTypeName,
				variants,
				{
					__icon_name__: '__icon_content__',
				},
				knownSingleVariantIcons ?? {},
			),
			String(svgFilesByVariant.length),
		]

		for (const [fullFontName, svgFiles] of svgFilesByVariant) {
			hashParts.push(fullFontName, String(svgFiles.length))
			hashParts.push(...svgFiles.flat())
		}

		const hashInput = hashParts.join('||||')

		return createHash('sha256').update(hashInput).digest('hex')
	}

	/**
	 * Enforce that every variant has the exact same set of glyph filenames.
	 *
	 * Throws if any variant is missing a glyph present in another, or has an
	 * extraneous glyph not present in every other variant, listing exactly what
	 * must be added/removed to complete the set.
	 */
	static async assertVariantGlyphParity(
		svgIconsDir: string,
		fontName: string,
		variants: readonly string[],
		knownSingleVariantIcons: Record<string, string> = {},
	) {
		// A single-variant glyph must map to a variant that actually exists, otherwise
		// its "one variant" expectation is unsatisfiable.
		for (const [glyphName, variantName] of Object.entries(knownSingleVariantIcons)) {
			if (!variants.includes(variantName)) {
				throw new Error(
					`Single-variant icon '${glyphName}' is mapped to unknown variant '${variantName}' (valid variants: ${variants.join(', ')})`,
				)
			}
		}

		const fullFontNames = variants.map(variant => `${fontName}-${variant}`)
		const glyphSets = await Promise.all(
			fullFontNames.map(async fullFontName => {
				const svgFiles = await SVGFont.readSvgFiles(path.join(svgIconsDir, fullFontName))

				// Glyph names are stored without the `.svg` extension so they match the
				// bare keys of knownSingleVariantIcons.
				return [
					fullFontName,
					new Set(svgFiles.map(([fileName]) => fileName.replace(/\.svg$/, ''))),
				] as const
			}),
		)

		// Validate knownSingleVariantIcons itself against the actual glyph files:
		// each entry must name a glyph that exists in exactly its designated variant
		// and nowhere else. An entry naming a glyph that exists in no variant is
		// extraneous; an entry naming a glyph that exists in more than one variant is
		// not actually single-variant.
		const glyphVariantsByGlyph = new Map<string, string[]>()

		for (const [fullFontName, glyphSet] of glyphSets) {
			const variantName = fullFontName.slice(fontName.length + 1)

			for (const glyph of glyphSet) {
				const variantsWithGlyph = glyphVariantsByGlyph.get(glyph) ?? []

				variantsWithGlyph.push(variantName)
				glyphVariantsByGlyph.set(glyph, variantsWithGlyph)
			}
		}

		const singleVariantProblems: string[] = []

		for (const [glyphName, designatedVariant] of Object.entries(knownSingleVariantIcons)) {
			const variantsWithGlyph = glyphVariantsByGlyph.get(glyphName) ?? []

			if (variantsWithGlyph.length === 0) {
				singleVariantProblems.push(
					`  - '${glyphName}' is listed as single-variant but exists in no variant (remove it from knownSingleVariantIcons)`,
				)
			} else if (variantsWithGlyph.length > 1) {
				singleVariantProblems.push(
					`  - '${glyphName}' is listed as single-variant but exists in multiple variants (${variantsWithGlyph
						.sort((variantA, variantB) => variantA.localeCompare(variantB))
						.join(', ')}); it must exist in only its designated variant`,
				)
			} else if (variantsWithGlyph[0] !== designatedVariant) {
				singleVariantProblems.push(
					`  - '${glyphName}' is designated to variant '${designatedVariant}' but only exists in variant '${variantsWithGlyph[0]}'`,
				)
			}
		}

		if (singleVariantProblems.length > 0) {
			throw new Error(
				[
					`knownSingleVariantIcons for '${fontName}' does not match the actual single-variant glyphs:`,
					...singleVariantProblems,
				].join('\n'),
			)
		}

		// The complete glyph set is the union of every variant. A glyph is
		// "single-variant" when it has an entry in knownSingleVariantIcons: such a
		// glyph must appear ONLY in its designated variant. Every other glyph must
		// appear in EVERY variant.
		const unionSet = new Set<string>()

		for (const [_fullFontName, glyphSet] of glyphSets) {
			for (const glyph of glyphSet) {
				unionSet.add(glyph)
			}
		}

		const problems: string[] = []

		for (const [fullFontName, glyphSet] of glyphSets) {
			const variantName = fullFontName.slice(fontName.length + 1)
			const shouldBePresent = new Set<string>()

			for (const glyph of unionSet) {
				if (knownSingleVariantIcons[glyph] === undefined) {
					shouldBePresent.add(glyph)
				}
			}

			for (const [glyphName, mappedVariant] of Object.entries(knownSingleVariantIcons)) {
				if (mappedVariant === variantName) {
					shouldBePresent.add(glyphName)
				}
			}

			const missing = [...shouldBePresent].filter(glyph => !glyphSet.has(glyph))
			const extraneous = [...glyphSet].filter(glyph => !shouldBePresent.has(glyph))

			if (missing.length > 0 || extraneous.length > 0) {
				const details: string[] = []

				if (missing.length > 0) {
					details.push(
						`missing ${missing.length} glyph(s): ${missing.sort((glyphA, glyphB) => glyphA.localeCompare(glyphB)).join(', ')}`,
					)
				}

				if (extraneous.length > 0) {
					details.push(
						`has ${extraneous.length} extra glyph(s) not expected in this variant: ${extraneous
							.sort((glyphA, glyphB) => glyphA.localeCompare(glyphB))
							.join(', ')}`,
					)
				}

				problems.push(`  - ${fullFontName}: ${details.join('; ')}`)
			}
		}

		if (problems.length > 0) {
			throw new Error(
				[
					`Every variant of '${fontName}' must contain the expected set of glyphs, but they differ:`,
					...problems,
				].join('\n'),
			)
		}
	}

	public static async create({
		fontName,
		variants,
		fontTypeName,
		svgIconsDir,
		fontOutputDir,
		cssOutputDir,
		iconUnicodeSequences = null,
		knownSingleVariantIcons = null,
	}: {
		fontName: string
		variants: readonly string[]
		fontTypeName: string
		svgIconsDir: string
		fontOutputDir: string
		cssOutputDir: string
		iconUnicodeSequences?: IconUnicodeSequences | null
		knownSingleVariantIcons?: Record<string, string> | null
	}) {
		const repoRoot = getRepositoryRoot()

		if (variants.length === 0) {
			throw new Error(`No variants provided for font '${fontName}'`)
		}

		await SVGFont.assertVariantGlyphParity(
			svgIconsDir,
			fontName,
			variants,
			knownSingleVariantIcons ?? {},
		)

		const svgIconsDirAbs = path.join(repoRoot, svgIconsDir)
		const fontOutputDirAbs = path.join(repoRoot, fontOutputDir)
		const cssOutputDirAbs = path.join(repoRoot, cssOutputDir)
		const fontsDir = path.resolve(repoRoot, 'src', 'assets', 'fonts')

		if (!path.resolve(fontOutputDirAbs).startsWith(fontsDir)) {
			throw new Error(
				`fontOutputDir must be a subdirectory of 'src/assets/fonts/' but got: ${fontOutputDirAbs}`,
			)
		}

		const svgoConfig = await loadConfig(path.join(repoRoot, 'tests/utils/svgo.config.mjs'))
		const currentHash = await SVGFont.computeHash(
			svgIconsDirAbs,
			fontName,
			variants,
			fontTypeName,
			svgoConfig,
			iconUnicodeSequences,
			knownSingleVariantIcons,
		)

		return new SVGFont(
			fontName,
			variants,
			fontTypeName,
			svgIconsDirAbs,
			fontOutputDirAbs,
			cssOutputDirAbs,
			svgoConfig,
			currentHash,
			iconUnicodeSequences,
			knownSingleVariantIcons,
		)
	}

	public async nonMonochromeFiles(): Promise<Record<string, string[]>> {
		const result: Record<string, string[]> = {}

		for (const fullFontName of this.fullFontNames) {
			const svgIconsDir = this.svgIconsDirFor(fullFontName)
			const entries = await fs.readdir(svgIconsDir)
			const entriesWithErrors = await Promise.all(
				entries.map(async entry => {
					if (!entry.endsWith('.svg')) {
						throw new Error(`Non-SVG file found: ${entry}`)
					}

					return {
						entry,
						errors: validateSvgIsMonochromeBlack(
							await fs.readFile(path.join(svgIconsDir, entry), 'utf-8'),
						),
					}
				}),
			)

			for (const { entry, errors } of entriesWithErrors) {
				if (errors.length > 0) {
					result[`${fullFontName}/${entry}`] = errors
				}
			}
		}

		return result
	}

	public isUpToDate() {
		for (const fullFontName of this.fullFontNames) {
			const hashFilePath = path.join(this.fontOutputDirFor(fullFontName), 'font_hash.sha256')

			try {
				if (!existsSync(this.fontOutputDirFor(fullFontName))) {
					return false
				}

				const storedHash = readFileSync(hashFilePath, 'utf-8').trim()

				if (storedHash !== this.currentHash) {
					return false
				}
			} catch {
				return false
			}
		}

		return true
	}

	public writeCommand() {
		const repoRoot = getRepositoryRoot()
		const relSvgIconsDir = path.relative(repoRoot, this.svgIconsDir)
		const relFontOutputDir = path.relative(repoRoot, this.fontOutputDir)
		const relCssOutputDir = path.relative(repoRoot, this.cssOutputDir)

		return `pnpm tsx src/tools/icon-font-generator/icon-font-generator.ts --font-name "${this.fontName}" --font-type-name "${this.fontTypeName}" --variants "${this.variants.join(',')}" --svg-icons-dir "${relSvgIconsDir}" --font-output-dir "${relFontOutputDir}" --css-output-dir "${relCssOutputDir}"`
	}

	public async write() {
		await fs.mkdir(this.cssOutputDir, { recursive: true })

		const { iconUnicodeSequences } = this

		if (iconUnicodeSequences !== null) {
			const repeatedUnicodeSequences = repeatedIconFontUnicodeSequences(iconUnicodeSequences)

			if (Object.keys(repeatedUnicodeSequences).length > 0) {
				throw new Error(
					`Duplicate unicode mappings for ${this.fontName}: ${JSON.stringify(repeatedUnicodeSequences)}`,
				)
			}
		}

		// The font asset files are generated once per variant, each into its own
		// derived output directory. The generated CSS/TS are shared across variants.
		const cssRules: string[] = []
		const outlineRules: string[] = []
		const generatedIconUnicodeSequences: Record<string, string> = {}
		const { knownSingleVariantIcons } = this

		for (const [variantIndex, variant] of this.variants.entries()) {
			const fullFontName = this.fullFontNames[variantIndex]
			const svgIconsDir = this.svgIconsDirFor(fullFontName)
			const fontOutputDir = this.fontOutputDirFor(fullFontName)

			await fs.mkdir(fontOutputDir, { recursive: true })

			const stagingDir = path.join(svgIconsDir, 'staging.tmp')

			await fs.mkdir(stagingDir, { recursive: true })

			let result: Awaited<ReturnType<typeof svgtofont>>

			try {
				// Remove CSS outlines as `svgtofont` does not respect them.
				const svgEntries = (await fs.readdir(svgIconsDir)).filter(entry => entry.endsWith('.svg'))

				// Each variant stages its own SVG files plus, for every glyph that is
				// known to exist only in another variant, the same SVG copied from that
				// variant. This keeps every generated font containing every glyph even
				// though the source SVG only lives in one variant directory.
				const svgEntriesToStage = new Map<string, string>()

				for (const entry of svgEntries) {
					svgEntriesToStage.set(entry, svgIconsDir)
				}

				if (knownSingleVariantIcons !== null) {
					for (const [glyphName, designatedVariant] of Object.entries(knownSingleVariantIcons)) {
						if (designatedVariant !== variant) {
							const designatedFullFontName = `${this.fontName}-${designatedVariant}`

							svgEntriesToStage.set(`${glyphName}.svg`, this.svgIconsDirFor(designatedFullFontName))
						}
					}
				}

				let largestStagedSvgSize = 0

				for (const [entry, sourceDir] of svgEntriesToStage) {
					const stagedSvg = optimize(
						removeCSSOutline(
							optimize(await fs.readFile(path.join(sourceDir, entry), 'utf-8'), this.svgoConfig)
								.data,
						),
						this.svgoConfig,
					).data

					largestStagedSvgSize = Math.max(largestStagedSvgSize, stagedSvg.length)
					await fs.writeFile(path.join(stagingDir, entry), stagedSvg)
				}

				// Needed to deal with long paths.
				sax.MAX_BUFFER_LENGTH = Math.min(largestStagedSvgSize * 2, saxMaxBufferLengthCap)

				result = await svgtofont({
					src: stagingDir,
					dist: fontOutputDir,
					fontName: fullFontName,
					excludeFormat: ['symbol.svg'],
					css: false,
					...svgToFontOptions,
					getIconUnicode: (name, unicode, startUnicode) => {
						return [iconUnicodeSequences?.[name] ?? unicode, startUnicode]
					},
				})
			} finally {
				await fs.rm(stagingDir, { recursive: true, force: true })
			}

			if (iconUnicodeSequences !== null) {
				const ttfPath = path.join(fontOutputDir, `${fullFontName}.ttf`)
				const patchedTtf = fontWithEmojiVariationSequences(
					await fs.readFile(ttfPath),
					iconUnicodeSequences,
				)

				await Promise.all([
					fs.writeFile(ttfPath, patchedTtf),
					fs.writeFile(
						path.join(fontOutputDir, `${fullFontName}.eot`),
						Buffer.from(ttf2eot(patchedTtf)),
					),
					fs.writeFile(
						path.join(fontOutputDir, `${fullFontName}.woff`),
						Buffer.from(ttf2woff(patchedTtf)),
					),
					fs.writeFile(
						path.join(fontOutputDir, `${fullFontName}.woff2`),
						Buffer.from(ttf2woff2(patchedTtf)),
					),
				])
			}

			outlineRules.push(
				...iconFontOutlineCSS(
					await fs.readFile(path.join(fontOutputDir, `${fullFontName}.ttf`)),
					variant,
				),
			)

			const generatedSVGPath = path.join(fontOutputDir, `${fullFontName}.svg`)
			const optimizedSVG = optimize((await fs.readFile(generatedSVGPath)).toString('utf-8'), {
				path: generatedSVGPath,
				...this.svgoConfig,
			}).data

			await Promise.all([
				fs.writeFile(generatedSVGPath, optimizedSVG),
				fs.writeFile(path.join(fontOutputDir, 'font_hash.sha256'), this.currentHash + '\n'),
			])

			for (const [key, icon] of Object.entries(result).sort(([keyA, _valA], [keyB, _valB]) =>
				keyA.localeCompare(keyB),
			)) {
				const iconUnicodeSequence = iconUnicodeSequences?.[key]

				if (iconUnicodeSequences !== null && iconUnicodeSequence === undefined) {
					throw new Error(`Missing emoji unicode mapping for ${this.fontName} icon: ${key}`)
				}

				if (typeof icon.encodedCode !== 'string') {
					throw new Error(`Key ${key} not encoded: ${JSON.stringify(icon)}`)
				}

				const iconContent = iconUnicodeSequence ?? icon.encodedCode

				cssRules.push(iconFontCSSRuleForIcon(key, iconContent))
				generatedIconUnicodeSequences[key] = iconContent
			}
		}

		const generatedCSS =
			generatedIconFontCSS(this.fullFontNames, cssRules) + outlineRules.join('\n\n') + '\n'
		let typescriptContent = generatedIconFontTypescript(
			this.fontName,
			this.fontTypeName,
			this.variants,
			generatedIconUnicodeSequences,
			knownSingleVariantIcons ?? {},
		)
		const typescriptPath = path.join(this.cssOutputDir, `${this.fontName}.ts`)
		const prettierConfig = await resolveConfig(typescriptPath)

		typescriptContent = await format(typescriptContent, {
			...prettierConfig,
			parser: 'typescript',
		})
		await Promise.all([
			fs.writeFile(path.join(this.cssOutputDir, `${this.fontName}.css`), generatedCSS),
			fs.writeFile(typescriptPath, typescriptContent),
		])
	}
}
