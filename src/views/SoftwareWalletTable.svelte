<script lang="ts">
	// Types/constants
	import {
		ratedSoftwareWallets,
		softwareWalletAttributeTree,
	} from '@/data/software-wallets'
	import { softwareLadders } from '@/schema/ladders'
	import WalletTable from './WalletTable.svelte'

	const wallets = Object.values(ratedSoftwareWallets).filter(
		wallet => wallet.metadata.discontinued === undefined,
	)


	// Props
	let {
		sectionId,
		tableId,
		title,
	}: {
		sectionId?: string
		tableId?: string
		title?: string
	} = $props()
</script>

<WalletTable
	{sectionId}
	{tableId}
	{title}
	ladders={softwareLadders}
	{wallets}
	attributeTree={softwareWalletAttributeTree}
/>
