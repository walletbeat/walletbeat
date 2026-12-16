import { markdownToHtml } from 'satteri'
import { describe, expect, it } from 'vitest'

import { createMarkdownStructurePlugin } from '@/utils/satteri-url-rewrite-plugin'

describe('createMarkdownStructurePlugin', () => {
	it('marks generated code blocks and tables with explicit CSS owners', () => {
		const { html } = markdownToHtml(
			'# Title\n\n```ts\nconst answer = 42\n```\n\n| Name | Value |\n| ---- | ----- |\n| answer | 42 |\n',
			{ hastPlugins: [createMarkdownStructurePlugin()] },
		)

		expect(html).toContain('<pre data-card="secondary padding-3" data-code-block="">')
		expect(html).toContain(
			'<div data-scroll-container="inline" tabindex="0" role="region" aria-label="Scrollable table"><table data-table="">',
		)
	})
})
