<script lang="ts">
	// Types/constants
	import { lucideNavigationIcons } from '@/icons/lucide-navigation-icons'
	import walkawayTestIcon from '../../resources/files/wbicons/wbicons-complex/walkaway_test.svg?raw'
	import { getWalletPqaiEvaluation } from '@/schema/pqai/software-wallet-pqai'
	import { StageCriterionRating, stageCriterionRatings } from '@/schema/stages'
	import { getWalletWalkawayEvaluation } from '@/schema/walkaway/software-wallet-walkaway'
	import type { RatedWalletStageSlice } from '@/utils/stage'


	// Props
	const {
		wallet,
		walletName,
		size = 'medium',
	}: {
		wallet: RatedWalletStageSlice
		walletName: string
		size?: 'medium' | 'large'
	} = $props()


	// Derived
	const pass = stageCriterionRatings[StageCriterionRating.PASS]

	/** Flat tests that the wallet passes, shown as their icon. */
	const passedTests = $derived(
		[
			{
				evaluation: getWalletWalkawayEvaluation(wallet),
				href: '/walkaway/',
				icon: walkawayTestIcon,
			},
			{
				evaluation: getWalletPqaiEvaluation(wallet),
				href: '/pqai/',
				icon: lucideNavigationIcons.ICON_ATOM,
			},
		].flatMap(({ evaluation, ...display }) =>
			evaluation !== 'NOT_APPLICABLE' && evaluation.result === StageCriterionRating.PASS
				? [{ ...display, evaluation }]
				: [],
		),
	)


	// Components
	import Tooltip from '@/components/Tooltip.svelte'
</script>


{#each passedTests as { evaluation, href, icon } (evaluation.test.id)}
	<Tooltip
		placement="block-end"
		ariaLabel={`${evaluation.test.label} details`}
	>
		<span
			class="passed-test"
			data-size={size}
			style:--accent={pass.color}
		>
			<span aria-hidden="true" data-icon>{@html icon}</span>
		</span>

		{#snippet TooltipContent()}
			<div class="passed-test-details" data-column="start gap-2">
				<strong>{evaluation.test.label}</strong>

				<p>{walletName} passes every criterion of the {evaluation.test.badgeLabel} test.</p>

				<ul data-list="unstyled" data-column="start gap-1">
					{#each evaluation.criteria as { criterion } (criterion.id)}
						<li>{pass.icon} {criterion.displayName}</li>
					{/each}
				</ul>

				<a {href}>Learn more about the {evaluation.test.label}</a>
			</div>
		{/snippet}
	</Tooltip>
{/each}


<style>
	.passed-test {
		--icon-size: 1.25em;

		&[data-size='large'] {
			--icon-size: 1.5rem;
		}

		display: inline-flex;
		color: var(--accent);
	}

	.passed-test-details {
		max-width: 20rem;
		font-size: 1rem;
		font-weight: normal;
		line-height: normal;
		text-align: start;
	}
</style>
