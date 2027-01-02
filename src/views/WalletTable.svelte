<script module lang="ts">
	export enum SummaryVisualization {
		None = 'none',
		ScoreDot = 'dot',
		Score = 'score',
		Stage = 'stage',
		Icon = 'icon',
	}
</script>


<script lang="ts" generics="
	_AttributeGroupId extends string
">
	// Types/constants
	import { onMount, tick } from 'svelte'
	import type { Filter } from '@/components/Filters.svelte'
	import type { Column } from '@/components/Table.svelte'
	import type { Ladders } from '@/schema/ladders'
	import { variants as walletVariants } from '@/constants/variants'
	import { allHardwareModels } from '@/data/hardware-wallets'
	import {
		type Locale,
		localizedAttributeGroupName,
		localizedRatingLabel,
		localizedStageLabel,
		m,
	} from '@/i18n'
	import type { AttributeTree } from '@/schema/attribute-groups'
	import { type Attribute, type OutcomeMetadata, Rating, ratingIcons } from '@/schema/attributes'
	import { AccountType } from '@/schema/features/account-support'
	import { HardwareWalletManufactureType } from '@/schema/features/profile'
	import { Variant } from '@/schema/variants'
	import { isRatedEvaluationTreeGroup, type RatedWallet } from '@/schema/wallet'


	// Props
	let {
		sectionId,
		tableId,
		title,
		titleDisclaimer,
		ladders,
		wallets,
		attributeTree,
		summaryVisualization = SummaryVisualization.Stage,
		locale,
	}: {
		sectionId?: string,
		tableId?: string,
		title?: string
		titleDisclaimer?: string
		ladders?: Ladders<_AttributeGroupId>
		wallets: RatedWallet<_AttributeGroupId>[]
		attributeTree: AttributeTree<_AttributeGroupId>
		summaryVisualization?: SummaryVisualization
		locale?: Locale
	} = $props()

	const msgOptions = $derived(locale ? { locale } : undefined)

	const variants = $derived({
		[Variant.BROWSER]: { ...walletVariants[Variant.BROWSER], label: m.tableFilters_browser({}, msgOptions) },
		[Variant.DESKTOP]: { ...walletVariants[Variant.DESKTOP], label: m.tableFilters_desktop({}, msgOptions) },
		[Variant.MOBILE]: { ...walletVariants[Variant.MOBILE], label: m.tableFilters_mobile({}, msgOptions) },
		[Variant.EMBEDDED]: { ...walletVariants[Variant.EMBEDDED], label: m.tableFilters_embedded({}, msgOptions) },
		[Variant.HARDWARE]: { ...walletVariants[Variant.HARDWARE], label: m.tableFilters_hardware({}, msgOptions) },
	})

	const walletListUiId = $props.id()
	const walletListSelectId = `wallet-list-select-${walletListUiId}`

	const attributeGroupList = $derived(
		Object.values(attributeTree)
	)


	// State
	import { SvelteMap, SvelteSet } from 'svelte/reactivity'

	let attributeActiveFilters = $state(
		new SvelteSet<{ id: string, label: string, filterFunction: (item: { attributeGroupId: string, attributeId: string, attribute: Attribute<OutcomeMetadata> }) => boolean }>()
	)

	// (Derived)
	const stageFilterDefinitions = $derived(
		Array.from(
			stagesById.entries(),
			([stageId, stage]) => ({
				id: `stage-${stageId}`,
				label: localizedStageLabel(stageId, stage.label, locale),
				filterFunction: ({ attribute }: { attribute: Attribute<OutcomeMetadata> }) => (
					isAttributeUsedInStage(attribute, stageId)
				),
			})
		)
	)

	const allAttributes = $derived(
		attributeGroupList
			.flatMap(attrGroup => (
				attrGroup.attributes
					.map(({ attribute }) => ({
						attributeGroupId: attrGroup.id,
						attributeId: attribute.id,
						attribute,
					}))
			))
	)

	let filteredAttributes = $state<Array<{ attributeGroupId: string, attributeId: string, attribute: Attribute<OutcomeMetadata> }>>(
		[]
	)

	const displayedAttributeGroups = $derived.by(() => {
		let filtered = (
			wallets.find(w => w.variants[Variant.BROWSER] || w.variants[Variant.DESKTOP] || w.variants[Variant.MOBILE]) ?
				// Filter attribute groups to only include non-exempt attributes
				attributeGroupList
					.map(attrGroup => ({
						...attrGroup,
						attributes: (
							attrGroup.attributes.filter(({ attribute }) => (
								wallets.find(w => w.variants[Variant.BROWSER] || w.variants[Variant.DESKTOP] || w.variants[Variant.MOBILE])
									?.overall[attrGroup.id]?.[attribute.id]?.evaluation?.outcome?.rating !== Rating.EXEMPT
							))
						),
					}))
					.filter(attrGroup => (
						attrGroup.attributes.length > 0
					))
			:
				attributeGroupList
		)

		// Filter by stage if any stage filters are active
		if (attributeActiveFilters.size > 0) {
			const filteredAttributeIds = new Set(
				filteredAttributes.map(a => `${a.attributeGroupId}.${a.attributeId}`)
			)

			return (
				filtered
					.map(attrGroup => ({
						...attrGroup,
						attributes: (
							attrGroup.attributes
								.filter(({ attribute }) => (
									filteredAttributeIds.has(`${attrGroup.id}.${attribute.id}`)
								))
						),
					}))
					.filter(attrGroup => (
						attrGroup.attributes.length > 0
					))
			)
		}

		return filtered
	})


	// State
	let activeFilters = $state(
		new SvelteSet<Filter<RatedWallet<_AttributeGroupId>>>()
	)

	const stageZeroWallets = $derived(wallets.filter(wallet => walletQualifiesForStageZero(wallet)))

	const otherWallets = $derived(wallets.filter(wallet => !walletQualifiesForStageZero(wallet)))

	const tableHasStageLadder = $derived(
		wallets.some(wallet => {
			const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)

			return stage !== 'NOT_APPLICABLE' && stage !== null && ladderEvaluation !== null
		}),
	)

	const showStageListSelect = $derived(
		tableHasStageLadder && stageZeroWallets.length > 0 && otherWallets.length > 0,
	)

	// Hydration sets the initial open attributes, so read the native disclosures first.
	const readComparison = () => {
		const root = globalThis.document?.getElementById(`${walletListSelectId}-static`)
		const focused = root?.querySelector<HTMLElement>(':focus')
		const group = focused?.closest('details[open]') ?? root?.querySelector('details[data-group="others"][open]')

		return {
			others: group?.getAttribute('data-group') === 'others',
			restoreFocus: Boolean(focused),
			href: focused?.getAttribute('href'),
		}
	}

	const initial = readComparison()
	let walletListTab = $state<'stage-0' | 'others'>(initial.others ? 'others' : 'stage-0')
	let comparison: HTMLElement
	let isMounted = $state(false)
	const isInteractive = $derived(locale === undefined || isMounted)

	onMount(() => {
		isMounted = true

		if (initial.restoreFocus) {
			void tick().then(() => {
				if (!comparison || document.activeElement !== document.body) return

				const controls = comparison.querySelectorAll<HTMLElement>(
					'a[href], .stage-list-select, .expansion-button',
				)
				const visible = Array.from(controls).filter(el => el.getClientRects().length > 0)
				const report = initial.href && visible.find(el => el.getAttribute('href') === initial.href)
				const chooser = visible.find(el => el.matches('.stage-list-select, .expansion-button'))

				const target = report || chooser

				target?.focus()
			})
		}
	})

	const listedWallets = $derived(
		!showStageListSelect ? wallets : walletListTab === 'others' ? otherWallets : stageZeroWallets,
	)

	const stageListSelectOptions = $derived([
		{ value: 'stage-0' as const, label: `${m.table_stageZeroPlus({}, msgOptions)} (${stageZeroWallets.length})` },
		{ value: 'others' as const, label: `${m.table_others({}, msgOptions)} (${otherWallets.length})` },
	])

	let filteredWallets = $derived(
		listedWallets
	)

	const filteredWalletIds = $derived(
		new Set(filteredWallets.map(wallet => wallet.metadata.id))
	)

	let selectedAttribute: string | undefined = $state(
		undefined
	)

	let expandedRowIds = $state(
		new SvelteSet<string>()
	)

	let activeEntityId: {
		walletId: string
		attributeGroupId: _AttributeGroupId
		attributeId?: string
	} | undefined = $state(
		undefined
	)

	let sortedColumn: Column<RatedWallet<_AttributeGroupId>> | undefined = $state(
		undefined
	)

	let selectedModels = $state(
		new SvelteMap<string, string>()
	)

	let showStage = $state(
		true
	)


	// (Derived)
	const allSupportedVariants = $derived(
		Object.values(Variant)
			.filter(variant => (
				wallets.some(wallet => variant in wallet.variants)
			))
	)

	const selectedVariant = $derived.by(() => {
		// Derive selected variant from active filters
		const activeVariantFilters = Array.from(activeFilters).filter(filter =>
			filter.id.startsWith('variant-') && filter.id !== 'variant-all'
		)

		// Only return a variant if exactly one variant filter is active
		return (
			activeVariantFilters.length === 1 ?
				activeVariantFilters[0].id.replace('variant-', '') as Variant
			:
				undefined
		)
	})

	const hasNonApplicableStages = $derived(
		filteredWallets.length > 0 &&
		filteredWallets.every(wallet => {
			const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)
			return stage === 'NOT_APPLICABLE' || stage === null || ladderEvaluation === null
		})
	)

	const attributesExemptForAllWallets = $derived(
		new Set(
			attributeGroupList.flatMap(attrGroup =>
				attrGroup.attributes
					.map(({ attribute }) => attribute.id)
					.filter(attributeId => {
						const walletsWithAttribute = filteredWallets.filter(wallet =>
							wallet.overall[attrGroup.id]?.[attributeId] !== undefined
						)
						return (
							walletsWithAttribute.length > 0 &&
							walletsWithAttribute.every(wallet =>
								wallet.overall[attrGroup.id]?.[attributeId]?.evaluation?.outcome?.rating === Rating.EXEMPT
							)
						)
					})
					.map(attributeId => `${attrGroup.id}.${attributeId}`)
			)
		)
	)


	// Functions
	import { calculateAttributeGroupScore, calculateOverallScore } from '@/schema/attribute-groups'
	import { evaluatedAttributesEntries, ratingToColor } from '@/schema/attributes'
	import { formatScore } from '@/schema/score'
	import { getUrl } from '@/schema/url'
	import { hasVariant } from '@/schema/variants'
	import { attributeVariantSpecificity, VariantSpecificity,walletSupportedAccountTypes } from '@/schema/wallet'
	import { getWalletUrl } from '@/utils/urls'
	import { getWalletStageAndLadder, walletQualifiesForStageZero } from '@/utils/stage'
	import { isNonEmptyArray, nonEmptyMap } from '@/types/utils/non-empty'
	import { isAttributeUsedInStage, stagesById } from '@/utils/stage-attributes'

	const getWalletRating = (wallet: RatedWallet<_AttributeGroupId>) =>
		calculateOverallScore(
			attributeTree,
			wallet.overall,
			ag => displayedAttributeGroups.some(attrGroup => attrGroup.id === ag.id),
		)

	const getWalletScore = (wallet: RatedWallet<_AttributeGroupId>) => getWalletRating(wallet)?.score ?? null

	const walletStageThenScoreCompare = (
		walletA: RatedWallet<_AttributeGroupId>,
		walletB: RatedWallet<_AttributeGroupId>,
	): number => {
		// Returns -1 for wallets that cleared no stage (or N/A);
		// 0, 1, 2... for wallets that cleared stage 0, 1, 2...
		const stageIndex = (wallet: RatedWallet<_AttributeGroupId>): number => {
			const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)
			if (stage === 'NOT_APPLICABLE' || stage === null || ladderEvaluation === null) return -1
			if (typeof stage === 'string') return -1 // QUALIFIED_FOR_NO_STAGES
			const idx = ladderEvaluation.ladder.stages.findIndex(s => s.id === stage.id)
			return idx >= 0 ? idx : -1
		}
		const stageDiff = stageIndex(walletA) - stageIndex(walletB)
		if (stageDiff !== 0) return stageDiff
		const scoreA = getWalletScore(walletA)
		const scoreB = getWalletScore(walletB)
		return (scoreA ?? 0) - (scoreB ?? 0)
	}


	// Mobile filter helpers
	const variantWbIconIds: Record<Variant, WBIconID> = {
		[Variant.BROWSER]: 'wallet_browser',
		[Variant.DESKTOP]: 'wallet_desktop',
		[Variant.MOBILE]: 'wallet_mobile',
		[Variant.EMBEDDED]: 'wallet_embedded',
		[Variant.HARDWARE]: 'wallet_hardware',
	}

	const mobileAccountTypeFilters = [
		{ id: 'accountType-eoa', label: 'EOA' },
		{ id: 'accountType-eip7702', label: 'EIP-7702' },
		{ id: 'accountType-erc4337', label: 'ERC-4337' },
		{ id: 'accountType-safe', label: 'safe' },
		{ id: 'accountType-mpc', label: 'MPC' },
	] as const

	const activeFilterIds = $derived(
		new Set(Array.from(activeFilters).map(f => f.id))
	)

	const activeStageFilterIds = $derived(
		new Set(Array.from(attributeActiveFilters).map(f => f.id))
	)

	const visibleMobileAccountTypeFilterIds = $derived(
		new Set(
			wallets.flatMap(wallet => {
				const accountTypes = walletSupportedAccountTypes(wallet, 'ALL_VARIANTS')
				if (!accountTypes) return []
				return [
					AccountType.eoa in accountTypes ? 'accountType-eoa' : null,
					AccountType.eip7702 in accountTypes ? 'accountType-eip7702' : null,
					AccountType.rawErc4337 in accountTypes ? 'accountType-erc4337' : null,
					AccountType.safe in accountTypes ? 'accountType-safe' : null,
					AccountType.mpc in accountTypes ? 'accountType-mpc' : null,
				].filter((id): id is string => id !== null)
			})
		)
	)


	// Actions
	import type { ComponentProps } from 'svelte'

	let toggleFilterById: ComponentProps<typeof Filters<RatedWallet<_AttributeGroupId>>>['toggleFilterById'] = $state()
	let toggleFilter: ComponentProps<typeof Filters<RatedWallet<_AttributeGroupId>>>['toggleFilter'] = $state()

	let toggleAttributeFilterById: ComponentProps<typeof Filters<{ attributeGroupId: string, attributeId: string, attribute: Attribute<OutcomeMetadata> }>>['toggleFilterById'] = $state()

	const toggleRowExpanded = (id: string) => {
		if (expandedRowIds.has(id))
			expandedRowIds.delete(id)
		else
			expandedRowIds.add(id)
	}

	const isRowExpanded = (walletId: string) => (
		expandedRowIds.has(walletId)
	)


	// Components
	import FactoryIcon from '@material-icons/svg/svg/factory/baseline.svg?raw'
	import HandymanIcon from '@material-icons/svg/svg/handyman/baseline.svg?raw'
	import HardwareIcon from '@material-icons/svg/svg/hardware/baseline.svg?raw'

	import AppWindowIcon from 'lucide-static/icons/app-window.svg?raw'
	import ChartPieIcon from 'lucide-static/icons/chart-pie.svg?raw'
	import GithubIcon from '@/icons/github.svg?raw'
	import GlobeIcon from 'lucide-static/icons/globe.svg?raw'
	import KeyIcon from 'lucide-static/icons/key.svg?raw'
	import WalletIcon from 'lucide-static/icons/wallet.svg?raw'

	import Filters from '@/components/Filters.svelte'
	import Pie from '@/components/Pie.svelte'
	import { attributeGroupFlowerGradient } from '@/components/pie-fill'
	import {
		overallRatingPieLevels,
		overallRatingPiePadding,
		overallRatingPieRadius,
		PieLayout,
	} from '@/components/pie-geometry'
	import Select from '@/components/Select.svelte'
	import Table, { ColumnAlignment, SortDirection } from '@/components/Table.svelte'
	import TooltipOrAccordion from '@/components/TooltipOrAccordion.svelte'
	import WalletStageSummary from './WalletStageSummary.svelte'
	import Typography from '@/components/Typography.svelte'

	import WalletAttributeGroupSummary, { WalletAttributeGroupSummaryType } from '@/views/WalletAttributeGroupSummary.svelte'
	import WalletAttributeSummary, { WalletAttributeSummaryType } from '@/views/WalletAttributeSummary.svelte'
	import WalletOverallSummary, { WalletSummaryType } from '@/views/WalletOverallSummary.svelte'
	import WalletStageBadge from './WalletStageBadge.svelte'
	import WalletTags from './WalletTags.svelte'


	// Styles
	import { scoreToColor, stageToColor } from '@/utils/colors'
	import type { WBIconID } from '@/styles/wbicons'

</script>


<section
	bind:this={comparison}
	id={sectionId}
	tabindex="-1"
	data-sticky-container
	data-column="gap-6"
>
	<header
		data-scroll-item="inline-detached padding-match-start"
		data-row="wrap"
	>
		{#if title}
			<div class="title-group" data-column="gap-1">
				<h2>{title}</h2>

				{#if titleDisclaimer}
					<p class="title-disclaimer">{titleDisclaimer}</p>
				{/if}
			</div>
		{/if}

		{#if isInteractive}
		<!-- Mobile-only filter UI -->
		<div class="mobile-filters">
			<div class="mobile-filter-row">
				{#if !hasNonApplicableStages && stageFilterDefinitions.length > 0}
					<div class="mobile-filter-group">
						<legend>{m.nav_stages({}, msgOptions)}</legend>
						{#if showStageListSelect}
							<Select
								id="{walletListSelectId}-mobile"
								class="stage-list-select"
								bind:value={walletListTab}
								options={stageListSelectOptions}
								aria-label={m.table_walletGroup({}, msgOptions)}
							/>
						{/if}
						{#if walletListTab !== 'others'}
							<div class="mobile-filter-items">
								{#each stageFilterDefinitions as stageFilter}
									{@const isActive = activeStageFilterIds.has(stageFilter.id)}
									<button
										class="filter-circle"
										class:active={isActive}
										aria-pressed={isActive}
										aria-label={stageFilter.label}
										onclick={() => toggleAttributeFilterById?.(stageFilter.id)}
									>
										<span class="filter-circle-number">{stageFilter.label.split(' ').at(-1)}</span>
									</button>
								{/each}
							</div>
						{/if}
					</div>
				{/if}

				<div class="mobile-filter-group">
					<legend>{m.tableFilters_variant({}, msgOptions)}</legend>
					<div class="mobile-filter-items">
						{#each allSupportedVariants as variant}
							{@const filterId = `variant-${variant}`}
							{@const isActive = activeFilterIds.has(filterId)}
							<div class="mobile-filter-item">
								<button
									class="filter-circle"
									class:active={isActive}
									aria-pressed={isActive}
									aria-label={variants[variant].label}
									onclick={() => toggleFilterById?.(filterId)}
								>
									<span data-icon="wbicons-simple {variantWbIconIds[variant]}"></span>
								</button>
								<span class="filter-circle-label">{variants[variant].label}</span>
							</div>
						{/each}
					</div>
				</div>
			</div>

			<div class="mobile-filter-group mobile-filter-group-centered">
				<legend>{m.tableFilters_accountType({}, msgOptions)}</legend>
				<div class="mobile-filter-items">
					{#each mobileAccountTypeFilters.filter(f => visibleMobileAccountTypeFilterIds.has(f.id)) as { id, label }}
						{@const isActive = activeFilterIds.has(id)}
						<div class="mobile-filter-item">
							<button
								class="filter-circle"
								class:active={isActive}
								aria-pressed={isActive}
								aria-label={label}
								onclick={() => toggleFilterById?.(id)}
							>
								<span data-icon="wbicons-simple account_type"></span>
							</button>
							<span class="filter-circle-label">{label}</span>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<div
			class="filters"
			data-scroll-container="inline"
		>
			<div
				data-scroll-item="inline-size-max"
				data-row
			>
				<Filters
					{locale}
					items={listedWallets}
					filterGroups={
						[
							{
								id: 'walletType',
								label: m.tableFilters_type({}, msgOptions),
								displayType: 'select',
								exclusive: true,
								defaultFilter: '',
								filters: [
									{
										id: '',
										label: m.tableFilters_all({}, msgOptions),
									},
									{
										id: 'walletType-software',
										label: m.tableFilters_software({}, msgOptions),
										icon: AppWindowIcon,
										filterFunction: wallet => !hasVariant(wallet.variants, Variant.HARDWARE)
									},
									{
										id: 'walletType-hardware',
										label: m.tableFilters_hardware({}, msgOptions),
										icon: HardwareIcon,
										filterFunction: wallet => hasVariant(wallet.variants, Variant.HARDWARE)
									},
									{
										id: 'walletType-embedded',
										label: m.tableFilters_embedded({}, msgOptions),
										icon: WalletIcon,
										filterFunction: wallet => hasVariant(wallet.variants, Variant.EMBEDDED)
									},
								],
							},
							{
								id: 'manufactureType',
								label: m.tableFilters_manufactureType({}, msgOptions),
								displayType: 'group',
								exclusive: false,
								filters: [
									{
										id: `manufactureType-${HardwareWalletManufactureType.FACTORY_MADE}`,
										label: m.tableFilters_factoryMade({}, msgOptions),
										icon: FactoryIcon,
										filterFunction: wallet => (
											hasVariant(wallet.variants, Variant.HARDWARE) &&
											wallet.metadata.hardwareWalletManufactureType === HardwareWalletManufactureType.FACTORY_MADE
										)
									},
									{
										id: `manufactureType-${HardwareWalletManufactureType.DIY}`,
										label: m.tableFilters_diy({}, msgOptions),
										icon: HandymanIcon,
										filterFunction: wallet => (
											hasVariant(wallet.variants, Variant.HARDWARE) &&
											wallet.metadata.hardwareWalletManufactureType === HardwareWalletManufactureType.DIY
										)
									},
								],
							},
							{
								id: 'variant',
								label: m.tableFilters_variant({}, msgOptions),
								// displayType: 'select',
								// exclusive: true,
								displayType: 'group',
								exclusive: false,
								filters: [
									// {
									// 	id: '',
									// 	label: 'All',
									// },
									...(
										Object.entries(variants)
											.map(([variant, { label, icon }]) => ({
												id: `variant-${variant}`,
												label,
												icon,
												filterFunction: (wallet: RatedWallet<_AttributeGroupId>) => Boolean(wallet.variants[variant])
											}))
									),
								],
							},
							{
								id: 'accountType',
								label: m.tableFilters_accountType({}, msgOptions),
								displayType: 'group',
								exclusive: false,
								filters: [
									{
										id: 'accountType-eoa',
										label: 'EOA',
										icon: KeyIcon,
										filterFunction: wallet => {
											const accountTypes = walletSupportedAccountTypes(wallet, 'ALL_VARIANTS')
											return accountTypes !== null && AccountType.eoa in accountTypes
										}
									},
									{
										id: 'accountType-eip7702',
										label: 'EIP-7702',
										icon: KeyIcon,
										filterFunction: wallet => {
											const accountTypes = walletSupportedAccountTypes(wallet, 'ALL_VARIANTS')
											return accountTypes !== null && AccountType.eip7702 in accountTypes
										}
									},
									{
										id: 'accountType-erc4337',
										label: 'ERC-4337',
										icon: KeyIcon,
										filterFunction: wallet => {
											const accountTypes = walletSupportedAccountTypes(wallet, 'ALL_VARIANTS')
											return accountTypes !== null && AccountType.rawErc4337 in accountTypes
										}
									},
									{
										id: 'accountType-safe',
										label: 'Safe',
										icon: KeyIcon,
										filterFunction: wallet => {
											const accountTypes = walletSupportedAccountTypes(wallet, 'ALL_VARIANTS')
											return accountTypes !== null && AccountType.safe in accountTypes
										}
									},
									{
										id: 'accountType-mpc',
										label: 'MPC',
										icon: KeyIcon,
										filterFunction: wallet => {
											const accountTypes = walletSupportedAccountTypes(wallet, 'ALL_VARIANTS')
											return accountTypes !== null && AccountType.mpc in accountTypes
										}
									},
								],
							},
						]
					}
					bind:activeFilters
					bind:filteredItems={filteredWallets}
					bind:toggleFilter
					bind:toggleFilterById
				/>

				{#if !hasNonApplicableStages && stageFilterDefinitions.length > 0 && walletListTab !== 'others'}
					<Filters
						{locale}
						items={allAttributes}
						filterGroups={[
							{
								id: 'stage',
								label: m.tableFilters_attributes({}, msgOptions),
								displayType: 'group',
								exclusive: false,
								operation: 'union',
								filters: stageFilterDefinitions,
							},
						]}
						bind:activeFilters={attributeActiveFilters}
						bind:filteredItems={filteredAttributes}
						bind:toggleFilterById={toggleAttributeFilterById}
					/>
				{/if}
			</div>
		</div>
		{/if}
	</header>

	{#snippet StageListSelect(_ctx: { column: Column<RatedWallet<_AttributeGroupId>> })}
		{@const stageListAnchorName = `--${walletListSelectId}`}
		<button
			type="button"
			class="expansion-button"
			popovertarget={walletListSelectId}
			title={m.table_walletGroup({}, msgOptions)}
			aria-label={m.table_walletGroup({}, msgOptions)}
			style:anchor-name={stageListAnchorName}
			onclick={event => event.stopPropagation()}
		></button>
		<div
			id={walletListSelectId}
			class="stage-list-menu"
			popover="auto"
			role="listbox"
			aria-label={m.table_walletGroup({}, msgOptions)}
			style:position-anchor={stageListAnchorName}
			style:position-area="block-end span-inline-end"
		>
			{#each stageListSelectOptions as option (option.value)}
				<button
					type="button"
					role="option"
					aria-selected={walletListTab === option.value}
					onclick={event => {
						walletListTab = option.value
						const menu = event.currentTarget.closest('[popover]')
						if (menu instanceof HTMLElement && 'hidePopover' in menu)
							menu.hidePopover()
					}}
				>
					{option.label}
				</button>
			{/each}
		</div>
	{/snippet}

	{#if !isInteractive}
		<div id="{walletListSelectId}-static" class="wallet-comparison" data-scroll-item="inline-detached">
			{#each stageListSelectOptions as group}
				{@const rows = group.value === 'others' ? otherWallets : stageZeroWallets}
				{#if rows.length > 0}
					<details data-group={group.value} open={group.value === 'stage-0' || !showStageListSelect}>
						<summary id="{walletListSelectId}-{group.value}">{group.label}</summary>
						<table aria-labelledby="{walletListSelectId}-{group.value}">
							<thead>
								<tr>
									<th scope="col">{m.table_colWallet({}, msgOptions)}</th>
									<th scope="col">{m.table_colStage({}, msgOptions)}</th>
									<th scope="col">{m.table_colRating({}, msgOptions)}</th>
								</tr>
							</thead>
							<tbody>
								{#each rows.toSorted((a, b) => walletStageThenScoreCompare(b, a)) as wallet (wallet.metadata.id)}
									{@const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)}
									{@const rating = getWalletRating(wallet)}
									<tr>
										<th scope="row"><a href={getWalletUrl(wallet)}><bdi>{wallet.metadata.displayName}</bdi></a></th>
										<td><WalletStageBadge {stage} {ladderEvaluation} {locale} size="small" /></td>
										<td>
											{#if rating === null || rating.score === null}
												{m.ratings_UNRATED({}, msgOptions)}
											{:else}
												<bdi dir="ltr">{formatScore(rating)}</bdi>
											{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
						{#if rows.some(wallet => getWalletRating(wallet)?.hasUnratedComponent)}
							<p>* {m.table_partialScore({}, msgOptions)}</p>
						{/if}
					</details>
				{/if}
			{/each}
		</div>
	{:else}
	<div
		class="desktop-table-container"
		data-scroll-item="inline-attached underflow-center overflow-start snap-block-start"
	>
		<Table
			{tableId}
			{locale}
			class="wallet-table"

			rows={listedWallets}
			rowId={wallet => wallet.metadata.id}
			rowIsDisabled={wallet => (
				!(
					filteredWalletIds.has(wallet.metadata.id)
					&& (!sortedColumn?.value || sortedColumn.value(wallet) !== undefined)
				)
			)}
			displaceDisabledRows={true}

			columns={
				(() => {
					const attrGroupColumns: Column<RatedWallet<_AttributeGroupId>>[] = (
						displayedAttributeGroups
							.map(attrGroup => ({
								id: attrGroup.id,
								name: localizedAttributeGroupName(attrGroup.id, attrGroup.displayName, locale),
								value: wallet => {
									const evalGroup = wallet.overall[attrGroup.id]
									const attrGroupScore = evalGroup ? calculateAttributeGroupScore(attrGroup, evalGroup) : null
									return attrGroupScore === null ? null : attrGroupScore.score
								},

								sort: {
									defaultDirection: SortDirection.Descending,
								},

								align: ColumnAlignment.Center,

								subcolumns: (
									attrGroup.attributes
										.map(({ attribute }) => ({
											id: `${attrGroup.id}.${attribute.id}`,
											name: attribute.displayName,
											value: wallet => {
												const evalAttr = wallet.overall[attrGroup.id]?.[attribute.id]
												return evalAttr?.evaluation?.outcome?.rating || undefined
											},
											sort: {
												defaultDirection: SortDirection.Descending,
											},
										}))
								),
								isDefaultExpanded: false,
							}))
					)

					return [
						{
							id: 'displayName',
							name: m.table_colWallet({}, msgOptions),
							value: wallet => wallet.metadata.displayName,

							sort: {
								defaultDirection: SortDirection.Ascending,
							},

							isSticky: true,
						} satisfies Column<RatedWallet<_AttributeGroupId>>,

						...(hasNonApplicableStages ? [] : [{
							id: 'stage',
							name: showStageListSelect
								? (walletListTab === 'others' ? m.table_others({}, msgOptions) : m.table_stageZeroPlus({}, msgOptions))
								: m.table_colStage({}, msgOptions),
							HeaderExtra: showStageListSelect ? StageListSelect : undefined,
							value: wallet => {
								const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)
								if (stage === 'NOT_APPLICABLE' || stage === null || ladderEvaluation === null) return undefined
								if (typeof stage === 'string') return null
								const stageIndex = ladderEvaluation.ladder.stages.findIndex(s => s.id === stage.id)
								return stageIndex >= 0 ? stageIndex : null
							},

							sort: {
								defaultDirection: SortDirection.Descending,
							},

							align: ColumnAlignment.Center,
						} satisfies Column<RatedWallet<_AttributeGroupId>>]),

						(
							attrGroupColumns.length > 1 ?
								{
									id: 'overall',
									name: m.table_colRating({}, msgOptions),
									value: wallet => getWalletScore(wallet),

									sort: {
										isDefault: true,
										defaultDirection: SortDirection.Descending,
										// Stages always take precedence over attribute scores when sorting:
										// a stage 1 wallet should never appear below a stage 0 wallet
										// regardless of how good its attribute scores are. Within the
										// same stage, fall back to the attribute score as a tiebreaker.
										compare: (_scoreA, _scoreB, walletA, walletB) => (
											walletStageThenScoreCompare(walletA, walletB)
										),
									},

									align: ColumnAlignment.Center,

									subcolumns: attrGroupColumns,
									isDefaultExpanded: false,
								}
							:
								{
									...attrGroupColumns[0],
									isDefaultExpanded: false,
								}
						),
					] as Column<RatedWallet<_AttributeGroupId>>[]
				})()
			}
			bind:sortedColumn
		>
			{#snippet Cell({
				row: wallet,
				column,
				value,
			})}
				{@const isExpanded = isRowExpanded(wallet.metadata.id)}
				{@const setIsExpanded = (open: boolean) => {
					if (open)
						expandedRowIds.add(wallet.metadata.id)
					else
						expandedRowIds.delete(wallet.metadata.id)
				}}

				{#if column.id === 'stage'}
					{@const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)}

					{#if stage === 'NOT_APPLICABLE' || stage === null || ladderEvaluation === null}
						<small>N/A</small>
					{:else if stage === 'UNRATED'}
						<WalletStageBadge {stage} {ladderEvaluation} {locale} size="medium" />
					{:else}
						{@const stageValue = typeof stage === 'string' ? stage : stage.id}
						{@const stageFilterId = `stage-${stageValue}`}

						<div
							role="button"
							tabindex="0"
							aria-label={stage === 'QUALIFIED_FOR_NO_STAGES' ? m.tableFilters_filterByNoStage({}, msgOptions) : stage && typeof stage === 'object' ? m.table_filterBy({ group: localizedStageLabel(stage.id, stage.label, locale) }, msgOptions) : m.tableFilters_filterByStage({}, msgOptions)}
							onclick={event => {
								event.preventDefault()
								event.stopPropagation()
								toggleAttributeFilterById?.(stageFilterId)
							}}
							onkeydown={event => {
								if (event.key !== 'Enter' && event.key !== ' ') return

								event.preventDefault()
								event.stopPropagation()
								toggleAttributeFilterById?.(stageFilterId)
							}}
						>
							<WalletStageBadge
								{stage}
								{ladderEvaluation}
								{locale}
								size="medium"
							/>
						</div>
					{/if}
				{:else if column.id === 'displayName'}
					{@const displayName = wallet.metadata.displayName}
					{@const supportedVariants = (
						[Variant.BROWSER, Variant.MOBILE, Variant.DESKTOP, Variant.EMBEDDED, Variant.HARDWARE]
							.filter(variant => variant in wallet.variants)
					)}

					{@const walletUrl = getWalletUrl(wallet, { variant: selectedVariant })}

					<TooltipOrAccordion
						class="wallet-info-details"
						bind:isExpanded={
							() => isExpanded,
							setIsExpanded
						}
						tooltipButtonTriggerPlacement="behind"
						tooltipHoverTriggerPlacement="around"
						tooltipAriaLabel={m.table_walletDetails({ wallet: displayName }, msgOptions)}
						showAccordionMarker
						tooltipMaxWidth="20rem"
					>
						<div class="wallet-info" data-row="start">
							<span class="row-count" data-row="center"></span>

							<span class="wallet-icon" data-icon="shadow">
								<img
									alt={displayName}
									src={`/images/wallets/${wallet.metadata.id}.${wallet.metadata.iconExtension}`}
									width="16"
									height="16"
								/>
							</span>

							<div class="name-and-tags" data-column="gap-2">
								<div class="name" data-column="gap-1">
									<div data-row="gap-3 start wrap">
										<h3>
											<a data-link="camouflaged" href={walletUrl}>{displayName}</a>
										</h3>

										{#if 'hardware' in wallet.variants}
											{@const brandModels = allHardwareModels.filter(m => m.brandId === wallet.metadata.id)}

											{#if brandModels.length > 1}
												<Select
													bind:value={
														() => selectedModels.get(wallet.metadata.id),
														value => {
															if (value)
																selectedModels.set(wallet.metadata.id, value)
															else
																selectedModels.delete(wallet.metadata.id)
														}
													}
													options={[
														{ value: undefined, label: m.table_allModels({}, msgOptions) },
														...brandModels.map(m => ({ value: m.id.split('.')[1], label: `${m.modelName}`, icon: m.iconUrl })),
													]}
												/>
											{/if}
										{/if}
									</div>

									{#if selectedVariant && selectedVariant in wallet.variants}
										<div class="variant">
											<a data-link="camouflaged" href={walletUrl}>{variants[selectedVariant].label}</a>
										</div>
									{/if}
								</div>

								<div class="tags" data-row="start gap-1 wrap">
									<WalletTags {wallet} {selectedVariant} onFilter={id => toggleFilterById!(id)} />
								</div>
							</div>

							{#if allSupportedVariants.length > 1}
								<div class="variants" data-row="gap-1">
									{#each supportedVariants as variant}
										<button
											data-selected={variant === selectedVariant ? '' : undefined}
											aria-label={variants[variant].label}
											aria-pressed={variant === selectedVariant}
											onclick={event => {
												event.stopPropagation()
												toggleFilterById!(`variant-${variant}`, true)
											}}
										>
											<span
												class="icon"
												title={variants[variant].label}
												aria-hidden="true"
											>
												{@html variants[variant].icon}
											</span>
										</button>
									{/each}
								</div>
							{/if}
						</div>

						{#snippet ExpandedContent({ isInTooltip })}
							<div class="wallet-summary" data-card={isInTooltip ? 'radius p-sm' : undefined} data-column="gap-4">
								{#if selectedVariant && !wallet.variants[selectedVariant]}
									<p>
										{m.table_noVariant({ wallet: wallet.metadata.displayName, variant: variants[selectedVariant].label }, msgOptions)}
									</p>
								{/if}

								<div class="links" data-row="gap-3 start wrap">
									<a
										href={walletUrl}
										class="info-link"
									>
										<span aria-hidden="true">{@html ChartPieIcon}</span>
										{m.table_viewReport({}, msgOptions)}
									</a>

									{#if wallet.metadata.urls?.websites?.[0] !== undefined}
										<hr>

										<a
											href={getUrl(wallet.metadata.urls.websites[0])}
											target="_blank"
											rel="noopener noreferrer"
										>
											<span data-icon="wbicons-simple browser_integration"></span>
											{m.table_website({}, msgOptions)}
										</a>
									{/if}

									{#if wallet.metadata.urls?.repositories?.[0] !== undefined}
										<hr>

										<a
											href={getUrl(wallet.metadata.urls.repositories[0])}
											target="_blank"
											rel="noopener noreferrer"
										>
											<span data-icon="wbicons-simple code_repository"></span>
											{m.table_sourceCode({}, msgOptions)}
										</a>
									{/if}
								</div>
							</div>
						{/snippet}
					</TooltipOrAccordion>

				{:else}
					{@const selectedSliceId =
						selectedAttribute ?
							attributeGroupList.find(g => g.id in wallet.overall && selectedAttribute! in wallet.overall[g.id]) ?
								`attrGroup_${attributeGroupList.find(g => g.id in wallet.overall && selectedAttribute! in wallet.overall[g.id])!.id}__attr_${selectedAttribute}`
							:
								undefined
						:
							undefined
					}

					{@const activeSliceId =
						activeEntityId && activeEntityId.walletId === wallet.metadata.id ?
							activeEntityId.attributeId ?
								`attrGroup_${activeEntityId.attributeGroupId}__attr_${activeEntityId.attributeId}`
							:
								`attrGroup_${activeEntityId.attributeGroupId}`
						:
							undefined
					}

					{@const highlightedSliceId = selectedSliceId ?? activeSliceId}

					<!-- Overall rating -->
					{#if column.id === 'overall'}
						{@const score = getWalletRating(wallet)}
						{@const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)}

						<TooltipOrAccordion
							bind:isExpanded={
								() => isExpanded,
								setIsExpanded
							}
						>
							{@const overallFilteredAttributeIds = attributeActiveFilters.size > 0 ? new Set(
								filteredAttributes.map(a => `${a.attributeGroupId}.${a.attributeId}`)
							) : null}
							<Pie
								layout={PieLayout.FullTop}
								padding={overallRatingPiePadding}
								radius={overallRatingPieRadius}
								levels={overallRatingPieLevels(
											(summaryVisualization === SummaryVisualization.Score || summaryVisualization === SummaryVisualization.Icon) ?
												0.15
											: summaryVisualization === SummaryVisualization.Stage ?
												0.08
											:
												0.1
								)}

								slices={
									displayedAttributeGroups.map(attrGroup => {
										const evalGroup = wallet.overall[attrGroup.id]
										const groupScore = evalGroup ? calculateAttributeGroupScore(attrGroup, evalGroup) : null

										return {
											id: `attrGroup_${attrGroup.id}`,
											arcLabel: (groupScore !== null && groupScore.hasUnratedComponent) ? '*' : '',
											arcIconId: attrGroup.icon,
											ariaLabel: localizedAttributeGroupName(attrGroup.id, attrGroup.displayName, locale),
											color: (
												groupScore !== null ?
													scoreToColor(groupScore.score)
												:
													'var(--rating-unrated)'
											),
											gradient: attributeGroupFlowerGradient,
											weight: 1,
											...evalGroup && {
												children: (
													evaluatedAttributesEntries(evalGroup)
														.filter(([attributeId, attribute]) => (
															(
																attribute?.evaluation?.outcome?.rating !== Rating.EXEMPT
																|| !attributesExemptForAllWallets.has(`${attrGroup.id}.${attributeId}`)
															)
															&& (
																overallFilteredAttributeIds === null
																|| overallFilteredAttributeIds.has(`${attrGroup.id}.${attributeId}`)
															)
														))
														.map(([attributeId, attribute]) => ({
															id: `attrGroup_${attrGroup.id}__attr_${attributeId}`,
															color: ratingToColor(attribute.evaluation.outcome.rating),
															weight: (
																attrGroup.attributes.find(w => w.attribute.id === attributeId)
																			?.weight
																		?? 1
																	),
																	arcLabel: '',
																	arcIconId: attribute.attribute.icon,
																	ariaLabel: `${attribute.attribute.displayName}: ${localizedRatingLabel(attribute.evaluation.outcome.rating, locale)}`,
															...attribute.evaluation.outcome.rating === Rating.EXEMPT && {
																opacity: 0.33,
															},
														}))
												),
											},
										}
									})
								}

								{highlightedSliceId}
								onSliceClick={sliceId => {
									const [_attributeGroupId, attributeId] = sliceId.split('__').map(part => part.split('_')[1])

									selectedAttribute = attributeId && selectedAttribute === attributeId ? undefined : attributeId
								}}
								onSliceMouseEnter={sliceId => {
									const [attributeGroupId, attributeId] = sliceId.split('__').map(part => part.split('_')[1])

									if (
										attributeGroupId !== undefined
										&& isRatedEvaluationTreeGroup(attributeGroupId, wallet.overall)
									) {
										activeEntityId = {
											walletId: wallet.metadata.id,
											attributeGroupId,
											...(attributeId && { attributeId: attributeId }),
										}
									}
								}}
								onSliceMouseLeave={sliceId => {
									activeEntityId = undefined
								}}
							>
								{#snippet centerContentSnippet()}
									{#if summaryVisualization === SummaryVisualization.Icon}
										<img
											src={`/images/wallets/${wallet.metadata.id}.${wallet.metadata.iconExtension}`}
											width="40"
											height="40"
											alt=""
										/>
									{:else if summaryVisualization === SummaryVisualization.Score}
										<span>
											{formatScore(score)}
										</span>
									{:else if summaryVisualization === SummaryVisualization.ScoreDot}
										<span
											class="pie-center-dot"
											style:--pie-center-color={scoreToColor(score === null ? null : score.score)}
											title={score !== null && score.hasUnratedComponent ? m.table_partialScore({}, msgOptions) : undefined}
										></span>
									{/if}
								{/snippet}
							</Pie>

							{#snippet ExpandedContent({ isInTooltip }: { isInTooltip?: boolean })}
								{@const displayedAttribute = (
									activeEntityId?.walletId === wallet.metadata.id ?
										activeEntityId?.attributeId ?
											wallet.overall[activeEntityId.attributeGroupId][activeEntityId.attributeId]
										:
											undefined
									: selectedAttribute ?
										(() => {
											const g = attributeGroupList.find(
												gr => isRatedEvaluationTreeGroup(gr.id, wallet.overall)
													&& selectedAttribute! in wallet.overall[gr.id],
											)

											return (
												g !== undefined ?
													wallet.overall[g.id][selectedAttribute!]
												:
													undefined
											)
										})()
									:
										undefined
								)}

								{@const displayedGroup = (
									activeEntityId?.walletId === wallet.metadata.id ?
										attributeGroupList.find(g => g.id === activeEntityId!.attributeGroupId)
									: selectedAttribute ?
										attributeGroupList.find(
											g => isRatedEvaluationTreeGroup(g.id, wallet.overall)
												&& selectedAttribute! in wallet.overall[g.id],
										)
									:
										undefined
								)}

								{#if displayedAttribute}
									<WalletAttributeSummary
										{wallet}
										{ladders}
										attribute={displayedAttribute}
										variant={selectedVariant}
										summaryType={WalletAttributeSummaryType.Rating}
										{isInTooltip}
									/>
								{:else if displayedGroup}
									<WalletAttributeGroupSummary
										{wallet}
										attributeGroup={displayedGroup}
										summaryType={WalletAttributeGroupSummaryType.None}
										{isInTooltip}
									/>
								{:else}
									<WalletOverallSummary
										{wallet}
										{score}
										summaryType={showStage ? WalletSummaryType.Stage : WalletSummaryType.Score}
										{isInTooltip}
									/>
								{/if}
							{/snippet}
						</TooltipOrAccordion>

					<!-- Attribute group rating -->
					{:else if typeof column.id === 'string' && !column.id.includes('.')}
						{@const attrGroup = displayedAttributeGroups.find(attrGroup => attrGroup.id === column.id)}
						{#if attrGroup && wallet.overall[attrGroup.id]}
							{@const evalGroup = wallet.overall[attrGroup.id]}
						{@const groupScore = calculateAttributeGroupScore(attrGroup, evalGroup)}

						{@const filteredAttributeIds = attributeActiveFilters.size > 0 ? new Set(
							filteredAttributes.map(a => `${a.attributeGroupId}.${a.attributeId}`)
						) : null}
						{@const evalEntries = (
							evaluatedAttributesEntries(evalGroup)
								.filter(([attributeId, attribute]) => (
									(
										attribute?.evaluation?.outcome?.rating !== Rating.EXEMPT
										|| !attributesExemptForAllWallets.has(`${attrGroup.id}.${attributeId}`)
									)
									&& (
										filteredAttributeIds === null
										|| filteredAttributeIds.has(`${attrGroup.id}.${attributeId}`)
									)
								))
						)}

						{@const hasActiveAttribute = activeEntityId?.walletId === wallet.metadata.id && activeEntityId?.attributeGroupId === attrGroup.id}

						{@const _currentAttribute = (
							hasActiveAttribute && activeEntityId?.attributeId !== undefined ?
								evalGroup[activeEntityId.attributeId]
							: selectedAttribute ?
								evalGroup[selectedAttribute]
							:
								undefined
						)}

						<TooltipOrAccordion
							bind:isExpanded={
								() => isExpanded,
								setIsExpanded
							}
						>
							<Pie
								layout={PieLayout.FullTop}
								radius={44}
								levels={[
									{
										outerRadiusFraction: 1,
										innerRadiusFraction: (
											summaryVisualization === SummaryVisualization.ScoreDot ?
												0.33
											: (summaryVisualization === SummaryVisualization.Score || summaryVisualization === SummaryVisualization.Icon) ?
												0.3
											:
												0.166
										),
										gap: 3,
										angleGap: 0,
										outerCornerRadius: 12,
										innerCornerRadius: 12,
									}
								]}
								padding={4}

								slices={
									!isNonEmptyArray(evalEntries) ?
										[]

									: nonEmptyMap(
										evalEntries,
										([attributeId, attribute]) => {
											const tooltipSuffix = (() => {
												const variant = selectedVariant

												if(!variant || !wallet.variants[variant])
													return

												const specificity = attributeVariantSpecificity(wallet, variant, attribute.attribute)

												return (
													specificity === VariantSpecificity.UNIQUE_TO_VARIANT ?
														` (${variants[variant].label} only)`
													: specificity === VariantSpecificity.NOT_UNIVERSAL ?
														` (${variants[variant].label} specific)`
													:
														undefined
												)
											})()

											return {
												id: `attrGroup_${attrGroup.id}__attr_${attributeId.toString()}`,
												color: ratingToColor(attribute.evaluation.outcome.rating),
												weight: (
													attrGroup.attributes.find(w => w.attribute.id === attributeId)
														?.weight
													?? 1
												),
												arcLabel: '',
												arcIconId: attribute.attribute.icon,
												ariaLabel: `${attribute.attribute.displayName}${tooltipSuffix ?? ''}: ${localizedRatingLabel(attribute.evaluation.outcome.rating, locale)}`,
												...attribute.evaluation.outcome.rating === Rating.EXEMPT && {
													opacity: 0.33,
												},
											}
										}
									)
								}
								{highlightedSliceId}
								onSliceClick={sliceId => {
									const [_attributeGroupId, attributeId] = sliceId.split('__').map(part => part.split('_')[1])

									if (attributeId) {
										selectedAttribute = selectedAttribute === attributeId ? undefined : attributeId
									}
								}}
								onSliceMouseEnter={sliceId => {
									const [attributeGroupId, attributeId] = sliceId.split('__').map(part => part.split('_')[1])

									if (
										attributeId
										&& attributeGroupId !== undefined
										&& isRatedEvaluationTreeGroup(attributeGroupId, wallet.overall)
									) {
										activeEntityId = {
											walletId: wallet.metadata.id,
											attributeGroupId,
											attributeId: attributeId,
										}
									}
								}}
								onSliceMouseLeave={_sliceId => {
									activeEntityId = undefined
								}}
								onSliceFocus={sliceId => {
									const [attributeGroupId, attributeId] = sliceId.split('__').map(part => part.split('_')[1])

									if (
										attributeId
										&& attributeGroupId !== undefined
										&& isRatedEvaluationTreeGroup(attributeGroupId, wallet.overall)
									) {
										activeEntityId = {
											walletId: wallet.metadata.id,
											attributeGroupId,
											attributeId: attributeId,
										}
									}
								}}
								onSliceBlur={sliceId => {
									activeEntityId = undefined
								}}
							>
								{#snippet centerContentSnippet()}
									{#if summaryVisualization === SummaryVisualization.Icon}
										<span class="pie-center-icon" data-icon="wbicons-simple {attrGroup.icon}"></span>
									{:else if summaryVisualization === SummaryVisualization.Score}
										<span>
											{formatScore(groupScore)}
										</span>
									{:else if summaryVisualization === SummaryVisualization.ScoreDot}
										<span
											class="pie-center-dot"
											style:--pie-center-color={scoreToColor(groupScore === null ? null : groupScore.score)}
											title={groupScore !== null && groupScore.hasUnratedComponent ? m.table_partialScore({}, msgOptions) : undefined}
										></span>
									{/if}
								{/snippet}
							</Pie>

							{#snippet ExpandedContent({ isInTooltip }: { isInTooltip?: boolean })}
								{@const displayedAttribute =
									activeEntityId?.walletId === wallet.metadata.id && activeEntityId?.attributeGroupId === attrGroup.id ?
										activeEntityId.attributeId !== undefined ?
											evalGroup[activeEntityId.attributeId]
										:
											undefined
									: selectedAttribute ?
										evalGroup[selectedAttribute]
									:
										undefined
								}

								{#if displayedAttribute}
									<WalletAttributeSummary
										{wallet}
										{ladders}
										attribute={displayedAttribute}
										variant={selectedVariant}
										summaryType={WalletAttributeSummaryType.Rating}
										{isInTooltip}
									/>
								{:else}
									<WalletAttributeGroupSummary
										{wallet}
										attributeGroup={attrGroup}
										summaryType={WalletAttributeGroupSummaryType.None}
										{isInTooltip}
									/>
								{/if}
							{/snippet}
						</TooltipOrAccordion>
						{/if}

					<!-- Attribute rating -->
					{:else if typeof column.id === 'string' && column.id.includes('.')}
						{@const [attributeGroupId, attributeId] = column.id.split('.')}
						{@const _attrGroup = displayedAttributeGroups.find(attrGroup => attrGroup.id === attributeGroupId)!}
						{@const attribute = (
							isRatedEvaluationTreeGroup(attributeGroupId, wallet.overall) ?
								wallet.overall[attributeGroupId][attributeId]
							:
								undefined
						)}

						{#if attribute}
						<TooltipOrAccordion
							bind:isExpanded={
								() => isExpanded,
								setIsExpanded
							}
						>
							<Pie
								layout={PieLayout.HalfTop}
								radius={24}
								levels={
									[
										{
											outerRadiusFraction: 1,
											innerRadiusFraction: 0.3,
											offset: (
												attribute.evaluation.outcome.rating !== Rating.EXEMPT ?
													20
												:
													0
											),
											gap: 0,
											angleGap: 0,
											outerCornerRadius: 2,
											innerCornerRadius: 2,
										}
									]
								}
								padding={
									attribute.evaluation.outcome.rating !== Rating.EXEMPT ?
										4
									:
										24
								}

								centerLabel={localizedRatingLabel(attribute.evaluation.outcome.rating, locale)}

								slices={
									attribute.evaluation.outcome.rating !== Rating.EXEMPT ?
										[
											{
												id: `attrGroup_${attributeGroupId}__attr_${attributeId}`,
												color: ratingToColor(attribute.evaluation.outcome.rating),
												weight: 1,
												arcLabel: '',
												arcIconId: attribute.attribute.icon,
												ariaLabel: `${attribute.attribute.displayName}: ${localizedRatingLabel(attribute.evaluation.outcome.rating, locale)}`,
											}
										]
									:
										[]
								}
								{highlightedSliceId}

								class="wallet-attribute-rating-pie"
							/>

							{#snippet ExpandedContent({ isInTooltip }: { isInTooltip?: boolean })}
								<WalletAttributeSummary
									{wallet}
									{ladders}
									attribute={attribute}
									variant={selectedVariant}
									{isInTooltip}
								/>
							{/snippet}
						</TooltipOrAccordion>
					{/if}
				{/if}
				{/if}
			{/snippet}
		</Table>
	</div>

	<!-- Mobile wallet cards (shown only on mobile, replaces table) -->
	<div class="mobile-wallet-list">
		{#each filteredWallets.toSorted((walletA, walletB) => -walletStageThenScoreCompare(walletA, walletB)) as wallet, i}
			{@const { stage, ladderEvaluation } = getWalletStageAndLadder(wallet)}
			{@const score = getWalletScore(wallet)}
			{@const overallFilteredAttributeIds = attributeActiveFilters.size > 0 ? new Set(filteredAttributes.map(a => `${a.attributeGroupId}.${a.attributeId}`)) : null}
			{@const cardSupportedVariants = [Variant.BROWSER, Variant.MOBILE, Variant.DESKTOP, Variant.EMBEDDED, Variant.HARDWARE].filter(v => v in wallet.variants)}
			{@const walletUrl = getWalletUrl(wallet, { variant: selectedVariant })}

			<div class="mobile-wallet-card">
				<!-- Header: rank · logo · name + variant icons -->
				<div class="mobile-card-header">
					<span class="mobile-card-rank">{i + 1}.</span>

					<div class="mobile-card-logo-wrap">
						<img
							src={`/images/wallets/${wallet.metadata.id}.${wallet.metadata.iconExtension}`}
							alt={wallet.metadata.displayName}
							width="40" height="40"
						/>
					</div>

					<div class="mobile-name-and-variants">
						<h3 class="mobile-card-name">
							<a data-link="camouflaged" href={walletUrl}>{wallet.metadata.displayName}</a>
						</h3>

						{#if stage !== 'NOT_APPLICABLE' && stage !== null && ladderEvaluation !== null}
							<span class="mobile-card-stage">
								<WalletStageBadge
									{stage}
									{ladderEvaluation}
									{locale}
									size="medium"
								/>
							</span>
						{/if}

						<div class="mobile-card-variants">
							{#each cardSupportedVariants as variant}
								<button
									class="mobile-variant-btn"
									class:active={variant === selectedVariant}
									aria-label={variants[variant].label}
									aria-pressed={variant === selectedVariant}
									onclick={() => toggleFilterById?.(`variant-${variant}`, true)}
								>
									<span data-icon="wbicons-simple {variantWbIconIds[variant]}"></span>
								</button>
							{/each}
						</div>
					</div>
				</div>

				<!-- Full-size overall Pie -->
				<div class="mobile-card-pie">
					<Pie
						layout={PieLayout.FullTop}
						padding={8}
						radius={100}
						levels={[
							{
								outerRadiusFraction: 1,
								innerRadiusFraction: 0.08,
								gap: 5,
								angleGap: 5,
								offset: 4,
								outerCornerRadius: 35,
								innerCornerRadius: 10,
								labelSizeScale: 1.25,
							},
							{
								outerRadiusFraction: 0.45,
								innerRadiusFraction: 0.1,
								gap: 0,
								anglePadding: -20,
								angleGap: -30,
								offset: 100,
								outerCornerRadius: 10,
								innerCornerRadius: 10,
								labelSize: 9,
							}
						]}
						slices={
							displayedAttributeGroups.map(attrGroup => {
								const evalGroup = wallet.overall[attrGroup.id]
								const groupScore = evalGroup ? calculateAttributeGroupScore(attrGroup, evalGroup) : null
								return {
									id: `m_${wallet.metadata.id}_ag_${attrGroup.id}`,
									arcLabel: (groupScore !== null && groupScore.hasUnratedComponent) ? '*' : '',
									arcIconId: attrGroup.icon,
									ariaLabel: localizedAttributeGroupName(attrGroup.id, attrGroup.displayName, locale),
									color: groupScore !== null ? scoreToColor(groupScore.score) : 'var(--rating-unrated)',
									gradient: attributeGroupFlowerGradient,
									weight: 1,
									...evalGroup && {
										children: (
											evaluatedAttributesEntries(evalGroup)
												.filter(([attributeId, attribute]) => (
													(attribute?.evaluation?.outcome?.rating !== Rating.EXEMPT || !attributesExemptForAllWallets.has(`${attrGroup.id}.${attributeId}`))
													&& (overallFilteredAttributeIds === null || overallFilteredAttributeIds.has(`${attrGroup.id}.${attributeId}`))
												))
												.map(([attributeId, attribute]) => ({
													id: `m_${wallet.metadata.id}_ag_${attrGroup.id}_a_${attributeId}`,
													color: ratingToColor(attribute.evaluation.outcome.rating),
													weight: (
														attrGroup.attributes.find(w => w.attribute.id === attributeId)
															?.weight
														?? 1
													),
													arcLabel: '',
													arcIconId: attribute.attribute.icon,
													ariaLabel: `${attribute.attribute.displayName}: ${localizedRatingLabel(attribute.evaluation.outcome.rating, locale)}`,
													...attribute.evaluation.outcome.rating === Rating.EXEMPT && { opacity: 0.33 },
												}))
										),
									},
								}
							})
						}
					/>
				</div>
			</div>
		{/each}
	</div>
	{/if}
</section>


<style>
	.wallet-comparison {
		font-size: max(1rem, 13px);

		summary {
			padding-block: 0.875rem;
			cursor: pointer;
			font-weight: 600;
		}

		table {
			inline-size: 100%;
			border-collapse: collapse;
		}

		thead th {
			word-break: keep-all;
		}

		tbody th {
			overflow-wrap: anywhere;
		}

		th, td {
			border-block-end: var(--separator-width) solid var(--border-color);
			padding: 0.625rem 0.25rem;
			text-align: start;
		}

		tr > :last-child {
			text-align: end;
		}
	}

	section {
		&[data-sticky-container] {
			--scrollItem-inlineDetached-maxSize: 60.5rem;
			--scrollItem-inlineDetached-paddingStart: clamp(1.5rem, 0.04 * var(--scrollContainer-sizeInline), 3rem);
			--scrollItem-inlineDetached-paddingEnd: clamp(1.5rem, 0.04 * var(--scrollContainer-sizeInline), 3rem);
		}
	}

	:global {
		.wallet-table {
			tr {
				&:has(svg[height="52"]) {
					--walletTable-rowClosed-blockSize: 52px;
				}

				&:has(svg[height="96"]) {
					--walletTable-rowClosed-blockSize: 96px;
				}

				&:has(svg[height="176"]) {
					--walletTable-rowClosed-blockSize: 176px;
				}

				td {
					&:not(:has(details:open)) {
						transition-property: vertical-align;
						transition-delay: 0.25s;
					}

					&:has(details:open) {
						--table-cell-verticalAlign: top;
					}
				}

				details.wallet-info-details {
					summary {
						box-sizing: content-box;
						margin: calc(-1 * var(--table-cell-padding));

						transition-property: opacity, scale, min-block-size;
						min-block-size: var(--walletTable-rowClosed-blockSize);

						> * {
							padding: var(--table-cell-padding);
						}
					}

					&:open summary {
						min-block-size: 5rem;

						> * {
							padding-block-end: 0.25rem;
						}
					}
				}
			}
		}
	}

	.title-disclaimer {
		font-size: 0.9rem;
		color: var(--text-secondary);
	}

	:global(select.stage-list-select) {
		font-weight: 600;
	}

	.stage-list-menu {
		margin: 0;
		padding: 0.25rem;
		min-inline-size: 12rem;
		inset: unset;

		background: var(--background-primary);
		border: 1px solid var(--border-color);
		border-radius: 0.5rem;
		box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);

		button {
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			font-weight: 600;

			&[aria-selected='true'] {
				background-color: var(--accent-backgroundColor);
				border-color: var(--accent);
				color: var(--accent);
			}
		}
	}

	:global(.wallet-table .header-extra:has(.stage-list-menu:popover-open)) {
		--isExpanded: 1;
	}

	.wallet-info {
		block-size: 5rem;

		text-align: start;

		.row-count {
			width: 1.25em;
			height: 1.25em;

			text-align: center;
			font-weight: 600;
			color: var(--text-secondary);

			&::before {
				content: counter(TableRowCount);
			}

			:global([data-disabled]) &::before {
				content: '–';
			}
		}

		.wallet-icon {
			--icon-size: 2.25em;
		}

		.name-and-tags {
			font-size: 0.85em;

			.name {

				h3 {
					font-weight: 600;
				}
			}

			.variant {
				font-size: smaller;
				opacity: 0.6;
			}
		}

		.variants {
			margin-inline-start: auto;

			font-size: 1.25em;

			button {
				aspect-ratio: 1;
				padding: 0.33em;

				background-color: light-dark(rgba(255, 255, 255, 0.18), rgba(0, 0, 0, 0.18));
				border-radius: 50%;

				transition-property: background-color, opacity;

				&[data-selected] {
					background-color: var(--accent-backgroundColor);
					border-color: light-dark(rgba(0, 0, 0, 0.18), rgba(255, 255, 255, 0.33));
				}

				&:focus {
					border-color: var(--accent);
				}

				&:hover:not(:disabled) {
					filter: contrast(1.25) brightness(1.1);
				}

				&:disabled {
					opacity: 0.4;
				}

				.variants:has([data-selected]) &:not([data-selected]):not(:disabled) {
					opacity: 0.75;
				}
			}
		}
	}

	.wallet-summary {
		padding-inline: 1em;

		line-height: 1.6;
		text-align: start;

		&[data-card] {
			font-size: 0.75em;
		}

		.links {
			hr {
				margin: 0;
				width: 0;
				height: 1.25em;

				border: none;
				border-inline-start: var(--separator-width) solid currentColor;
				opacity: 0.5;
			}
		}
	}

	:global(.wallet-attribute-rating-pie) {
		margin-inline: -1em;
	}

	.pie-center-dot {
		display: inline-block;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background-color: var(--pie-center-color);
	}

	.pie-center-icon {
		font-size: 24px;
		line-height: 1;
	}

	button:has([data-badge]) {
		background: none;
		border: none;
		padding: 0;
	}

	/* ── Mobile filter UI ───────────────────────── */

	.mobile-filters {
		display: none;
		width: 100%;
	}

	/* Default: mobile-only elements hidden on desktop */
	.mobile-wallet-list {
		display: none;
	}

	@media (max-width: 1024px) {
		/* Show mobile filters, hide desktop filter strip */
		.mobile-filters {
			display: flex;
			flex-direction: column;
			gap: 1.5rem;
		}

		.filters {
			display: none;
		}

		:global(
			[data-scroll-container]
				[data-sticky-container]
				.desktop-table-container[data-scroll-item][data-scroll-item~="inline-attached"]
		) {
			display: none;
		}

		.mobile-wallet-list {
			---card-gutter: 1.25rem;

			display: flex;
			flex-direction: column;
			padding-inline: var(---card-gutter);
		}
	}

	.mobile-filter-row {
		display: flex;
		gap: 2.5rem;
		align-items: flex-start;
	}

	.mobile-filter-group {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;

		legend {
			font-size: 0.75em;
			font-family: var(--font-mono, monospace);
			letter-spacing: 0.05em;
			color: var(--text-secondary);
			padding: 0;
		}

		&.mobile-filter-group-centered {
			align-items: center;
			width: 100%;
		}
	}

	.mobile-filter-items {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.mobile-filter-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.375rem;
	}

	.filter-circle {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		border: 1px solid var(--icon-navigation-borderColor);
		background: none;
		color: inherit;
		padding: 0;
		cursor: pointer;
		transition-property: background-color, border-color, color;

		[data-icon~="wbicons-complex"], [data-icon~="wbicons-simple"] {
			font-size: 1.5rem;
		}

		&.active {
			background-color: var(--accent-backgroundColor);
			border-color: var(--accent);
			color: var(--accent);
		}

		&:hover:not(.active) {
			background-color: rgba(255, 255, 255, 0.06);
		}
	}

	.filter-circle-number {
		font-size: 1rem;
		font-weight: 600;
		font-family: var(--font-mono, monospace);
		line-height: 1;
	}

	.filter-circle-label {
		font-size: 0.625rem;
		letter-spacing: 0.05em;
		color: var(--text-secondary);
		text-align: center;
	}

	/* ── Mobile wallet cards ────────────────────── */

	.mobile-wallet-card {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding-block: 1.75rem;
		border-block-end: 1px solid rgba(255, 255, 255, 0.08);

		&:last-child {
			border-block-end: none;
		}
	}

	.mobile-card-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.mobile-card-rank {
		font-size: 1.25rem;
		font-weight: 600;
		color: var(--text-secondary);
		min-width: 2rem;
		flex-shrink: 0;
	}

	.mobile-card-logo-wrap {
		width: 2.75rem;
		height: 2.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;

		img {
			width: 100%;
			height: 100%;
			object-fit: contain;
		}
	}

	.mobile-name-and-variants {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.5rem;
		flex: 1;
		min-width: 0;
	}

	.mobile-card-name {
		font-size: 1.25rem;
		font-weight: 700;
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;

		&:focus-within {
			white-space: normal;
			overflow-wrap: anywhere;
			overflow: visible;
		}

		a {
			color: inherit;
			text-decoration: none;
		}
	}

	.mobile-card-stage {
		flex-shrink: 0;
	}

	.mobile-card-variants {
		display: flex;
		gap: 0.375rem;
		flex-shrink: 0;
	}

	.mobile-variant-btn {
		width: 2rem;
		height: 2rem;
		border: none;
		background: none;
		color: var(--text-secondary);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		padding: 0;
		transition-property: color;

		[data-icon~="wbicons-complex"], [data-icon~="wbicons-simple"] {
			font-size: 1.25rem;
		}

		&.active {
			color: var(--accent);
		}
	}

	.mobile-card-pie {
		display: flex;
		justify-content: center;
		margin-inline: calc(-1 * var(---card-gutter));
		container-type: inline-size;
		content-visibility: auto;
		/* Reserve the full chart height for cards outside the viewport. */
		contain-intrinsic-block-size: auto 306px;

		> :global(.pie-container) {
			---diameter: calc(2px * (var(--pie-maxR) + var(--pie-padding)));
			zoom: min(1, tan(atan2(100cqi, var(---diameter))));
		}
	}
</style>
