<script lang="ts" generics="
	_AttributeGroupId extends string
">
	// Types/constants
	import { type Locale, localizedStageLabel, m } from '@/i18n'
	import type { WalletLadderEvaluation } from '@/schema/stages'
	import { stageToColor } from '@/utils/colors'


	// Props
	const {
		stage,
		ladderEvaluation,
		size = 'medium',
		href,
		locale,
	}: {
		stage: WalletLadderEvaluation<_AttributeGroupId>['stage'] | null
		ladderEvaluation: WalletLadderEvaluation<string> | null
		size?: 'small' | 'medium' | 'large'
		href?: string
		locale?: Locale
	} = $props()

	const msgOptions = $derived(locale ? { locale } : undefined)


	// Derived
	const stageValue = $derived.by(() => {
		if (stage === 'NOT_APPLICABLE' || stage === null || ladderEvaluation === null) {
			return 'NOT_APPLICABLE'
		}

		if (typeof stage === 'string') {
			return stage
		}

		return stage.id
	})

	const stageIndex = $derived(
		stage && typeof stage === 'object' && ladderEvaluation ?
			ladderEvaluation.ladder.stages.findIndex(ladderStage => ladderStage.id === stage.id)
		:
			null
	)

	const maxStages = $derived(
		ladderEvaluation?.ladder.stages.length ?? 3
	)

	const stageColor = $derived(
		stageIndex !== null && stageIndex >= 0 ? stageToColor(stageIndex, maxStages) : undefined
	)

</script>


{#snippet badge()}
<data
	data-badge={size}
	value={stageValue === 'QUALIFIED_FOR_NO_STAGES' ? 'NO_STAGES' : stageValue === 'NOT_APPLICABLE' ? 'NOT_APPLICABLE' : stageValue}
	title={stageValue === 'QUALIFIED_FOR_NO_STAGES' ? 'Wallet did not qualify for any stages' : stageValue === 'NOT_APPLICABLE' ? 'Stage rating not applicable to this wallet' : undefined}
	style:--accent={stageColor}
>
	{#if stageValue === 'NOT_APPLICABLE'}
		N/A
	{:else if stageValue === 'QUALIFIED_FOR_NO_STAGES'}
		{m.stages_noStage({}, msgOptions)}
	{:else if stageValue === 'UNRATED'}
		{m.ratings_UNRATED({}, msgOptions)}
	{:else if stage && typeof stage === 'object'}
		{localizedStageLabel(stage.id, stage.label, locale)}
	{/if}
</data>
{/snippet}

{#if href}
	<a {href} data-link="camouflaged">{@render badge()}</a>
{:else}
	{@render badge()}
{/if}


<style>
	data {
		&[value='NO_STAGES'],
		&[value='UNRATED'],
		&[value='NOT_APPLICABLE'] {
			--accent: var(--rating-unrated);
			--badge-backdropFilter: var(--rating-unrated-backdropFilter);
		}

		&[value='NO_STAGES'] {
			border-style: dashed;
			background-color: color-mix(in oklch, var(--background-tertiary) 75%, transparent);
			color: color-mix(in oklch, var(--text-primary) 85%, transparent);
		}
	}
</style>
