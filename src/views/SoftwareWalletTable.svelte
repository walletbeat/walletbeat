<script lang="ts">
	// Types/constants
	import {
		ratedSoftwareWallets,
		softwareWalletAttributeTree,
	} from '@/data/software-wallets'
	import type { Locale } from '@/i18n'
	import { softwareLadders } from '@/schema/ladders'
	import WalletTable from './WalletTable.svelte'

	const wallets = Object.values(ratedSoftwareWallets)


	// Props
	let {
		sectionId,
		tableId,
		title,
		locale,
	}: {
		sectionId?: string
		tableId?: string
		title?: string
		locale?: Locale
	} = $props()
</script>

<WalletTable
	{sectionId}
	{tableId}
	{title}
	{locale}
	ladders={softwareLadders}
	{wallets}
	attributeTree={softwareWalletAttributeTree}
/>
