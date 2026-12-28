<script lang="ts">
	import type { ComponentProps } from 'svelte'
	import { rateWallet, type BaseWallet } from '@/schema/wallet'
	import { walletRatingInputs } from '@/schema/wallet-rating'
	import { walletTypesOf } from '@/schema/wallet-types'
	import { type CodeSnippetIndex, setCodeSnippetContext } from '@/utils/code-snippet-index'
	import WalletPage from './WalletPage.svelte'

	const { source, codeSnippets, ...report }: Pick<
		ComponentProps<typeof WalletPage<string>>,
		'walletIcon' | 'hardwareModels' | 'walletNews'
	> & {
		source: BaseWallet<string>
		codeSnippets: CodeSnippetIndex
	} = $props()

	setCodeSnippetContext(() => codeSnippets)

	const { attributeTree, ladders } = $derived(walletRatingInputs(walletTypesOf(source)))
	const wallet = $derived(rateWallet(attributeTree, ladders, source))
</script>

<WalletPage {...report} {ladders} {attributeTree} {wallet} />
