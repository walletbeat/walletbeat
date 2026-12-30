import * as harper from 'harper.js'
import { binaryInlined } from 'harper.js/binaryInlined'
import { describe, expect, it } from 'vitest'

import { allWallets } from '@/data/wallets'
import { gitCommitRefPinRegExp } from '@/schema/url'
import { getCSpellPatterns, getCSpellWords } from '@/tests/utils/cspell'
import {
	ContentType,
	prerenderTypographicContent,
	type TypographicContent,
	typographicContentWithExtraOptionalStrings,
} from '@/types/content'
import { trimWhitespacePrefix } from '@/types/utils/text'
import { extractProse } from '@/utils/markdown-utils'

import { aiTellsLinter } from './ai-tells'
import {
	type AbstractLinter,
	formatLintMessages,
	GrammarTextKind,
	type Lint,
	type Span,
	type Suggestion,
} from './linter'

/**
 * Proper nouns that are spelled with a leading lowercase letter (e.g. imKey).
 * We ignore Capitalization lints for these so the grammar rule does not force "ImKey" etc.
 */
const PROPER_NOUNS_LOWERCASE_FIRST = new Set(['imKey', 'imToken', 'polymutex', 'minimalsm'])

/**
 * Proper nouns that Harper's OrthographicConsistency rule does not recognize and flags for a
 * different capitalization (e.g. it wants "debank", "simplex", or title-case "Zeus" even
 * though the lowercase forms here appear only in repo paths and the proper forms are brands).
 */
const PROPER_NOUNS_CAPITALIZATION_EXCEPTIONS = new Set(['CoW', 'DeBank', 'SimpleX', 'zeus'])

let vocabulary: string[] | null = null

function getVocabulary(): string[] {
	if (vocabulary === null) {
		const cSpellWords = getCSpellWords()
		const walletNames: string[] = Object.values(allWallets).map(
			wallet => wallet.metadata.displayName,
		)
		// Wallet IDs (URL slugs) are not fully in cspell; add them so Harper accepts them in generated markdown URLs (e.g. .../trezor#maintenance).
		const walletIds: string[] = Object.values(allWallets).map(wallet => wallet.metadata.id)

		vocabulary = cSpellWords
			.concat(walletNames)
			.concat(walletIds)
			.reduce<string[]>((prev, cur) => {
				if (cur.toLowerCase() === cur) {
					return prev.concat([cur])
				}

				return prev.concat([cur, `${cur}'s`])
			}, [])
			.sort()
			.reduce<string[]>((prev, cur) => (prev.includes(cur) ? prev : prev.concat([cur])), [])
	}

	return vocabulary
}

let vocabularySet: Set<string> | null = null

export function isInVocabulary(word: string): boolean {
	if (vocabularySet === null) {
		const s = new Set<string>()

		for (const word of getVocabulary()) {
			s.add(word.toLowerCase())
		}
		vocabularySet = s
	}

	return vocabularySet.has(word.toLowerCase())
}

function getHarperLintConfig(): harper.LintConfig {
	const config: harper.LintConfig = {
		RoadMap: false, // This otherwise corrects "roadmap" to "road map".
	}

	return config
}

async function prepareHarperLinter(linter: harper.LocalLinter) {
	await linter.setDialect(harper.Dialect.American)
	await linter.setLintConfig(getHarperLintConfig())
	await linter.importWords(getVocabulary())
}

let harperLinter: harper.LocalLinter | null = null

async function getHarperLinter(): Promise<harper.LocalLinter> {
	if (harperLinter === null) {
		harperLinter = new harper.LocalLinter({
			binary: binaryInlined,
		})
		await prepareHarperLinter(harperLinter)
	}

	return harperLinter
}

/** Warm up grammar linter if not already initialized. */
export async function warmupHarperLinter() {
	await getHarperLinter()
}

const specificWordingLinters: Map<string, AbstractLinter> = new Map()

function getRegexpLinter({
	name,
	regExp,
	replace,
}: {
	name: string
	regExp: RegExp
	replace: ((substring: string) => string) | null
}): () => Promise<AbstractLinter> {
	return (): Promise<AbstractLinter> => {
		let linter = specificWordingLinters.get(name)

		if (linter === undefined) {
			linter = {
				lint(text: string, _lintOptions?: harper.LintOptions): Promise<Lint[]> {
					const lints: Lint[] = []

					for (const match of text.matchAll(regExp)) {
						const matchedText = match[0]
						const start = match.index ?? 0

						const replacement = replace === null ? null : replace(matchedText)
						const end = start + matchedText.length
						const suggestion: Suggestion | null =
							replacement === null
								? null
								: {
										get_replacement_text(): string {
											return replacement
										},
										kind(): harper.SuggestionKind {
											return harper.SuggestionKind.Replace
										},
									}
						const lint: Lint = {
							get_problem_text(): string {
								return matchedText
							},
							lint_kind_pretty(): string {
								return 'Site convention'
							},
							suggestions(): Suggestion[] {
								return suggestion === null ? [] : [suggestion]
							},
							span(): Span {
								return { start, end }
							},
							message(): string {
								return `The term "${matchedText}" is deprecated across the site. Use "${replacement}" instead.`
							},
						}

						lints.push(lint)
					}

					return Promise.resolve(lints)
				},
			}
			specificWordingLinters.set(name, linter)
		}

		return Promise.resolve(linter)
	}
}

export const harperGrammarLinter: AbstractLinter = {
	async lint(text, lintOptions): Promise<Lint[]> {
		const linter = await getHarperLinter()

		return linter.lint(text, lintOptions)
	},
}

const grammarLinters: (() => Promise<AbstractLinter>)[] = [
	() => Promise.resolve(harperGrammarLinter),
	() => Promise.resolve(aiTellsLinter),
	getRegexpLinter({
		name: 'dApp', // Replace dApp and dApps
		regExp: /\bdapps?\b/gi,
		replace: (substring: string) => (substring.endsWith('s') ? 'apps' : 'app'),
	}),
	getRegexpLinter({
		name: 'L2BEAT', // Always uppercase
		regExp: /\bL2B(?!EAT\b)[Ee][Aa][Tt]\b/g,
		replace: () => 'L2BEAT',
	}),
	getRegexpLinter({
		name: 'onchain', // Use onchain not on-chain
		regExp: /\bon-chain\b/gi,
		replace: () => 'onchain',
	}),
	getRegexpLinter({
		name: 'offchain', // Use offchain not off-chain
		regExp: /\boff-chain\b/gi,
		replace: () => 'offchain',
	}),
	getRegexpLinter({
		name: 'Walletbeat', // Use the canonical "Walletbeat" spelling, not split or differently-cased variants.
		regExp: /\b(?:Wallet[B]eat|wallet[Bb]eat|Wallet beat|Wallet Beat|wallet beat|wallet Beat)\b/g,
		replace: () => 'Walletbeat',
	}),
]

/**
 * Return all character ranges in `text` that belong to auto-generated
 * GitHub labels (e.g. "dapp.ts L48-65 @5caa9e2").
 *
 * These labels are produced by `getGitHubUrlLabel()` in `src/schema/url.ts`
 * and contain filenames, line ranges, commit hashes, etc. that come from
 * the referenced repository's source, not from Walletbeat's own text.
 */
function collectGitHubLabelRanges(text: string): { start: number; end: number }[] {
	const ranges: { start: number; end: number }[] = []

	// First, find all commit hash pins to anchor which parts of the text
	// are part of GitHub labels.
	const hashSpans: { start: number; end: number }[] = []

	for (const m of text.matchAll(gitCommitRefPinRegExp)) {
		hashSpans.push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length })
	}

	// For each hash pin, expand backward to cover the full label:
	// filename, optional line range ("L123-456"), spaces.
	for (const hash of hashSpans) {
		const labelEnd = hash.end

		// Walk backward from the hash to find the start of the label.
		// Include filename chars, line ranges, spaces, trailing slashes (tree labels),
		// and slashes in org/repo paths.
		let pos = hash.start - 1

		while (pos >= 0) {
			const ch = text[pos]
			// Filename chars: alphanumeric, dot, hyphen, underscore
			// Line-range chars: "L" followed by digits/dashes
			// Path separators and trailing slashes
			// Spaces between parts
			// Backticks of inline code, as Markdown renders the pin (e.g. "keychain.py `@6ab39e9`")

			if (/[\w.\-\s`]/.test(ch)) {
				pos--
			} else {
				break
			}
		}

		ranges.push({ start: pos + 1, end: labelEnd })
	}

	return ranges
}

/**
 * Return all character ranges in `text` matched by any active cspell pattern.
 */
function collectCspellPatternRanges(text: string): { start: number; end: number }[] {
	const ranges: { start: number; end: number }[] = []
	const patterns = getCSpellPatterns()

	for (const regex of patterns) {
		for (const m of text.matchAll(regex)) {
			const start = m.index ?? 0

			ranges.push({ start, end: start + m[0].length })
		}
	}

	return ranges
}

/** Return all character ranges in `text` that are email addresses. */
function collectEmailRanges(text: string): { start: number; end: number }[] {
	const ranges: { start: number; end: number }[] = []
	const emailRegExp = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g

	for (const m of text.matchAll(emailRegExp)) {
		const start = m.index ?? 0

		ranges.push({ start, end: start + m[0].length })
	}

	return ranges
}

/** Return true if `[spanStart, spanEnd)` overlaps any entry in `ranges`. */
function overlapsAnyRange(
	spanStart: number,
	spanEnd: number,
	ranges: { start: number; end: number }[],
): boolean {
	for (const r of ranges) {
		if (spanStart < r.end && spanEnd > r.start) {
			return true
		}
	}

	return false
}

let cspellWordsSet: Set<string> | null = null

function getCspellWordsSet(): Set<string> {
	if (cspellWordsSet === null) {
		const s = new Set<string>()

		for (const word of getCSpellWords()) {
			s.add(word.toLowerCase())
		}
		cspellWordsSet = s
	}

	return cspellWordsSet
}

/** Return true if `word` appears in .cspell.json's `words` list (case-insensitive). */
function isInCspellWords(word: string): boolean {
	return getCspellWordsSet().has(word.toLowerCase())
}

/**
 * Memoized results of `computeGrammarLintMessages`, keyed by all of its inputs.
 * The vocabulary and linter configuration never change after initialization,
 * so the result is a pure function of the inputs.
 */
const grammarLintMessagesCache = new Map<string, Promise<readonly string[]>>()

/** Lint a string for grammar errors; return raw error messages. */
export function grammarLintMessages(
	text: string,
	lintOptions?: harper.LintOptions,
	kind = GrammarTextKind.GENERAL,
): Promise<readonly string[]> {
	const key = JSON.stringify([kind, lintOptions ?? null, text])
	let messages = grammarLintMessagesCache.get(key)

	if (messages === undefined) {
		messages = computeGrammarLintMessages(text, lintOptions, kind)
		grammarLintMessagesCache.set(key, messages)
	}

	return messages
}

async function computeGrammarLintMessages(
	text: string,
	lintOptions: harper.LintOptions | undefined,
	kind: GrammarTextKind,
): Promise<readonly string[]> {
	const trimmedText = trimWhitespacePrefix(text)
	const extractedProse = extractProse(trimmedText, lintOptions?.language)

	// Precompute ranges covered by cspell "patterns" so we can suppress lints inside them.
	const cspellRanges = collectCspellPatternRanges(trimmedText)
	// Same for GitHub labels
	const githubLabelRanges = collectGitHubLabelRanges(trimmedText)
	// Same for email addresses (identifiers, not prose)
	const emailRanges = collectEmailRanges(trimmedText)

	let lints: Lint[] = []

	for (const grammarLinterFn of grammarLinters) {
		const linter = await grammarLinterFn()

		let linterLints = await linter.lint(trimmedText, lintOptions, kind)

		// The AI linter already skips non-prose and must still check ignored vocabulary
		// and generated labels. For other linters, keep diagnostics that start in prose
		// even if they span code or URLs.
		if (linter !== aiTellsLinter) {
			linterLints = linterLints.filter(lint => {
				const { start, end } = lint.span()

				return (
					!extractedProse.excludedRanges.some(range => start >= range.start && start < range.end) &&
					!overlapsAnyRange(start, end, cspellRanges) &&
					!overlapsAnyRange(start, end, githubLabelRanges) &&
					!overlapsAnyRange(start, end, emailRanges)
				)
			})
		}

		lints = lints.concat(linterLints)
	}

	// Suppress Word Choice false positives for "setup" used as a noun.
	lints = lints.filter(
		lint => lint.lint_kind_pretty() !== 'Word Choice' || lint.get_problem_text() !== 'setup',
	)

	// Ignore Capitalization lints for brand names that are spelled with leading lowercase.
	lints = lints.filter(
		lint =>
			lint.lint_kind_pretty() !== 'Capitalization' ||
			(!PROPER_NOUNS_LOWERCASE_FIRST.has(lint.get_problem_text()) &&
				!PROPER_NOUNS_CAPITALIZATION_EXCEPTIONS.has(lint.get_problem_text())),
	)

	// Ignore Spelling lints for standalone "s" (false positive from markdown/punctuation tokenization).
	lints = lints.filter(
		lint => lint.lint_kind_pretty() !== 'Spelling' || lint.get_problem_text() !== 's',
	)

	// Ignore Spelling lints for possessive proper nouns whose base word is in the cspell
	// vocabulary (e.g. "Gnosis's": "Gnosis" is in .cspell.json so it is a valid proper noun).
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Spelling') {
			return true
		}

		const text = lint.get_problem_text()
		const firstChar = text[0]

		if (!text.endsWith("'s") || !firstChar) {
			return true
		}

		const baseWord = text.slice(0, -2)

		if (firstChar.toUpperCase() !== firstChar && !PROPER_NOUNS_LOWERCASE_FIRST.has(baseWord)) {
			return true
		}

		return !isInCspellWords(baseWord)
	})

	// Ignore Word Choice lints for "lockdown" — used intentionally as a compound noun (e.g. "onchain lockdown").
	lints = lints.filter(
		lint => lint.lint_kind_pretty() !== 'Word Choice' || lint.get_problem_text() !== 'lockdown',
	)

	// Ignore Usage lints for "do to" in "what can X do to improve"-style constructions,
	// where "do to" means "do, in order to" (Harper's DoToDueTo rule mistakes it for "due to").
	lints = lints.filter(
		lint => lint.lint_kind_pretty() !== 'Usage' || lint.get_problem_text() !== 'do to',
	)

	// Ignore Agreement lints for "a USD", "a rating", and "each appearing". Harper's
	// MassNouns rule misclassifies these as mass nouns:
	// - "a USD 30 million Series B" — the "a" modifies the funding round, not USD.
	// - "produce a rating" — a rating is countable.
	// - "each appearing as" — a participial construction, not a mass noun.
	lints = lints.filter(
		lint =>
			lint.lint_kind_pretty() !== 'Agreement' ||
			!['a USD', 'a rating', 'each appearing'].includes(lint.get_problem_text()),
	)

	// Ignore MissingDeterminer false positives for the uncountable mass noun "feature data"
	// (e.g. "add feature data" / "need more feature data"), which needs no determiner.
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Grammar') {
			return true
		}

		if (!lint.message().includes('Add a determiner before this noun phrase')) {
			return true
		}

		const after = trimmedText.substring(lint.span().end, lint.span().end + 40)

		return !after.includes('feature data')
	})

	// Ignore MissingTo false positives, which suggest inserting "to" to complete an
	// infinitive where the word is actually an adjective in a heading ("## Intended timeline")
	// or an imperative verb in a task-list item ("- [x] Prepare conference materials").
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Word Choice') {
			return true
		}

		if (!lint.message().includes('Insert `to` to complete the infinitive')) {
			return true
		}

		const lineStart = trimmedText.lastIndexOf('\n', lint.span().start - 1) + 1
		const line = trimmedText.substring(lineStart, lint.span().end).trimStart()

		if (line.startsWith('#') || /^-\s*\[[ xX]\]/.exec(line) !== null) {
			return false
		}

		return true
	})

	// Ignore ModalBeAdjective false positives where a modal verb (can/should/may) is followed
	// by an action verb rather than an adjective, e.g. "What can X do to improve...",
	// "X should first ensure that...", "it may later decide to...".
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Miscellaneous') {
			return true
		}

		if (!lint.message().includes('missing the word `be` between this modal verb and adjective')) {
			return true
		}

		const following = trimmedText.substring(lint.span().end, lint.span().end + 25)

		return !/^\s+(?:\w+\s+)?(do|first ensure|later decide)\b/.exec(following)
	})

	// Ignore MoreAdjective style suggestions. Harper explicitly labels these "This is not an
	// error, but an inflected form of this adjective also exists" (e.g. "more secure" → "safer",
	// and it even treats the noun in "more choice" as an adjective). These are legitimate
	// constructions, not grammar errors, so we do not rewrite the site's voice to the inflected forms.
	lints = lints.filter(
		lint =>
			lint.lint_kind_pretty() !== 'Style' ||
			!lint.message().includes('inflected form of this adjective also exists'),
	)

	// Ignore NumericRangeEnDash lints on ISO dates (YYYY-MM or YYYY-MM-DD), which conventionally
	// use a hyphen (e.g. "Established: 2025-08"). Harper cannot tell an ISO date from a range.
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Formatting') {
			return true
		}

		if (!lint.message().includes('Use an en dash')) {
			return true
		}

		const before = trimmedText.substring(Math.max(0, lint.span().start - 4), lint.span().start)
		const after = trimmedText.substring(lint.span().end, lint.span().end + 4)

		if (/^\d{4}$/.exec(before) !== null && /^\d{1,2}(?:\b|\/)/.exec(after) !== null) {
			return false
		}

		return true
	})

	// Ignore QuiteQuiet false positives: Harper flags "quite" (meaning "rather") as a possible
	// typo for "quiet", but it is used correctly in our content (e.g. "quite enough", "quite a small").
	lints = lints.filter(
		lint =>
			lint.lint_kind_pretty() !== 'Typo' ||
			!lint.message().includes('might be trying to say') ||
			!['quite', 'Quite'].includes(lint.get_problem_text()),
	)

	// Ignore SafeToSave false positives where "Safe" is the Safe wallet name (a proper noun,
	// e.g. "What can Safe do to improve..."), not the adjective "safe".
	lints = lints.filter(
		lint => lint.lint_kind_pretty() !== 'Word Choice' || lint.get_problem_text() !== 'Safe',
	)

	// Ignore ThereToTheir false positives on the existential "there" in questions
	// (e.g. "Are there restrictions?"), where "there" is correct, not "their".
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Grammar') {
			return true
		}

		if (!lint.message().includes('Did you mean `their`?')) {
			return true
		}

		const before = trimmedText.substring(Math.max(0, lint.span().start - 8), lint.span().start)

		return !/\b(?:are|is|was|were)\s+$/i.exec(before)
	})

	// Ignore ToTwoToo false positives where "to" is a preposition or a transaction field
	// label (e.g. "linkable to IP", "gas, nonce, from, to, chain, value"), not the adverb
	// "too" meaning "also"/"excessively".
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Word Choice') {
			return true
		}

		if (lint.get_problem_text() !== 'to') {
			return true
		}

		if (!lint.message().includes('Use `too` here')) {
			return true
		}

		const before = trimmedText.substring(Math.max(0, lint.span().start - 14), lint.span().start)
		const after = trimmedText.substring(
			lint.span().end,
			Math.min(trimmedText.length, lint.span().end + 14),
		)

		// "to" as the object of a prepositional phrase, e.g. "linkable to IP".
		if (/\blinkable\s+$/i.exec(before) !== null) {
			return false
		}

		// "to" as a transaction field label in a comma-separated list, e.g. "from, to, chain".
		if (/, $/.exec(before) !== null && /^,/.exec(after) !== null) {
			return false
		}

		return true
	})

	// Ignore UseTitleCase suggestions: the site uses sentence case for headings by design
	// (e.g. "## Development commands", "### Step 1: ..."), not title case.
	lints = lints.filter(
		lint =>
			lint.lint_kind_pretty() !== 'Capitalization' ||
			!lint.message().includes('title case in headings'),
	)

	// Ignore ToTo false positives on the idiomatic "as to how to X" construction
	// (e.g. "instructions as to how to use it"), where the two "to"s are not a repeated
	// infinitive but part of "as to" + "how to".
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Miscellaneous') {
			return true
		}

		if (!lint.message().includes('Remove the repeated `to` in this infinitive')) {
			return true
		}

		return lint.get_problem_text() !== 'to how to'
	})

	// Ignore TheyToThem false positives where "they" is the subject of a subordinate clause
	// following an infinitive (e.g. "to show they still hold it"), not the object of a
	// preposition or transitive verb.
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Grammar') {
			return true
		}

		if (!lint.message().includes('Use `them` when the pronoun follows')) {
			return true
		}

		const before = trimmedText.substring(Math.max(0, lint.span().start - 16), lint.span().start)

		return !/\bto \w+\s+$/i.exec(before)
	})

	// Ignore hyphenization for known words.
	lints = lints.filter(
		lint =>
			lint.lint_kind_pretty() !== 'Miscellaneous' ||
			!lint.message().includes('Hyphenate') ||
			!isInCspellWords(lint.get_problem_text()),
	)

	// Ignore Readability (sentence too long) lints when "etc." appears inside the span
	// followed by a non-uppercase letter, since Harper does not recognize "etc." as a
	// sentence terminator and merges what should be separate sentences into one span.
	lints = lints.filter(lint => {
		if (lint.lint_kind_pretty() !== 'Readability') {
			return true
		}

		const spanText = trimmedText.substring(lint.span().start, lint.span().end)
		const etcIdx = spanText.indexOf('etc.')

		if (etcIdx === -1 || etcIdx + 4 >= spanText.length) {
			return true
		}

		const charAfterEtc = spanText[etcIdx + 4]

		// "etc." followed by a non-uppercase letter (e.g. "etc. they", "etc. however")
		// means Harper merged sentences Harper should have split at "etc."
		return charAfterEtc.toUpperCase() !== charAfterEtc
	})

	return formatLintMessages(trimmedText, lints)
}

/** Lint a string for grammar errors. */
export async function grammarLint(
	text: string,
	lintOptions?: harper.LintOptions,
	kind = GrammarTextKind.GENERAL,
) {
	const message = await grammarLintMessages(text, lintOptions, kind)

	if (message.length > 0) {
		// This assertion will never match and makes no sense on its own.
		// However it is what looks the best in Vitest output.
		expect(
			['Grammar check:']
				.concat(text.split('\n').map(line => `  ${line}`))
				.concat(message)
				.join('\n'),
		).toBe('free of grammatical errors')
	}
}

/** Lints typographic content. */
export async function contentGrammarLint(content: TypographicContent) {
	switch (content.contentType) {
		case ContentType.MARKDOWN:
			return await grammarLint(content.markdown, { language: 'markdown' })
		case ContentType.TEXT:
			return await grammarLint(content.text, { language: 'plaintext' })
	}
}

type WalletContent =
	| string
	| TypographicContent<
			| null
			| { WALLET_NAME: string }
			| {
					WALLET_NAME: string
					WALLET_PSEUDONYM_SINGULAR: string | null
					WALLET_PSEUDONYM_PLURAL: string | null
			  }
	  >

/** Render wallet-related content with placeholder wallet data, as text to lint. */
function renderWalletContent(content: WalletContent): {
	text: string
	lintOptions: harper.LintOptions
} {
	if (typeof content === 'string') {
		return { text: content, lintOptions: { language: 'plaintext' } }
	}

	const rendered = prerenderTypographicContent<{
		WALLET_NAME: string
		WALLET_PSEUDONYM_SINGULAR: string | null
		WALLET_PSEUDONYM_PLURAL: string | null
	}>(typographicContentWithExtraOptionalStrings(content), {
		WALLET_NAME: 'Example Wallet',
		WALLET_PSEUDONYM_SINGULAR: 'Example Wallet Username',
		WALLET_PSEUDONYM_PLURAL: 'Example Wallet Usernames',
	})

	switch (rendered.contentType) {
		case ContentType.MARKDOWN:
			return { text: rendered.markdown, lintOptions: { language: 'markdown' } }
		case ContentType.TEXT:
			return { text: rendered.text, lintOptions: { language: 'plaintext' } }
	}
}

/** Lints wallet-related typographic content with wallet data. */
export function walletContentGrammarLint(name: string, content: WalletContent) {
	describe(name, () => {
		it('has correct grammar', async () => {
			const { text, lintOptions } = renderWalletContent(content)

			await grammarLint(text, lintOptions)
		})
	})
}

interface WalletContentGrammarSuite {
	texts: ReturnType<typeof renderWalletContent>[]
	suites: Map<string, WalletContentGrammarSuite>
}

/**
 * Collects wallet-related content into a tree of test suites, with one grammar
 * test per distinct rendered text.
 *
 * All wallet content renders with the same placeholder wallet data, so content
 * from different wallets and variants often renders to identical text. Only
 * the first content added with a given text gets a test, and suites without
 * tests are not registered.
 */
export class WalletContentGrammarTests {
	private readonly root: WalletContentGrammarSuite = { texts: [], suites: new Map() }
	private readonly addedTexts = new Set<string>()

	/** Add content in the suite at `suitePath`, unless its rendered text was already added. */
	add(suitePath: readonly string[], content: WalletContent): void {
		const rendered = renderWalletContent(content)
		const key = JSON.stringify([rendered.lintOptions, rendered.text])

		if (this.addedTexts.has(key)) {
			return
		}

		this.addedTexts.add(key)
		let suite = this.root

		for (const name of suitePath) {
			let child = suite.suites.get(name)

			if (child === undefined) {
				child = { texts: [], suites: new Map() }
				suite.suites.set(name, child)
			}

			suite = child
		}

		suite.texts.push(rendered)
	}

	/** Register tests for all added content in the current suite. */
	register(): void {
		const registerSuite = (suite: WalletContentGrammarSuite): void => {
			for (const { text, lintOptions } of suite.texts) {
				it('has correct grammar', async () => {
					await grammarLint(text, lintOptions)
				})
			}

			for (const [name, child] of suite.suites) {
				describe(name, () => {
					registerSuite(child)
				})
			}
		}

		registerSuite(this.root)
	}
}

/**
 * Memoized results of `isLikelyEnglish`. The linter's configuration never
 * changes after initialization, so the result is a pure function of the input.
 */
const isLikelyEnglishCache = new Map<string, Promise<boolean>>()

/**
 * @returns Whether the given text is likely to be english.
 */
export function isLikelyEnglish(str: string): Promise<boolean> {
	let result = isLikelyEnglishCache.get(str)

	if (result === undefined) {
		result = getHarperLinter().then(linter => linter.isLikelyEnglish(str))
		isLikelyEnglishCache.set(str, result)
	}

	return result
}
