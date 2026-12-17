<script lang="ts">
	// Types/constants
	import { stageCriterionRatings } from '@/schema/stages'
	import type { WalletFlatTestEvaluation } from '@/schema/flat-test'


	// Props
	const {
		evaluation,
		size = 'medium',
		href,
	}: {
		evaluation: WalletFlatTestEvaluation<string>
		size?: 'small' | 'medium' | 'large'
		href: string
	} = $props()


	// Derived
	const display = $derived(evaluation.test.resultLabels[evaluation.result])

	const title = $derived(
		[
			display.title,
			...evaluation.criteria.map(({ criterion, evaluation: criterionEvaluation }) =>
				`${stageCriterionRatings[criterionEvaluation.rating].icon} ${criterion.displayName}`
			),
		].join('\n')
	)
</script>


<a {href} data-link="camouflaged">
	<data
		data-badge={size}
		value={evaluation.result}
		{title}
		style:--accent={stageCriterionRatings[evaluation.result].color}
	>
		{evaluation.test.badgeLabel}: {display.label}
	</data>
</a>


<style>
	data {
		&[value='UNRATED'] {
			--badge-backdropFilter: var(--rating-unrated-backdropFilter);

			border-style: dashed;
		}
	}
</style>
