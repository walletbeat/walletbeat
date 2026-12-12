<script lang="ts">
	// Types/constants
	import type { EthereumL1LightClient, EthereumL1LightClientCoverage } from '@/schema/features/security/light-client'
	import { ChainDataVerification, chainDataVerificationLabel, ethereumL1ChainDataName, ethereumL1ChainDataWith, ethereumL1LightClientName, ethereumL1LightClientUrl } from '@/schema/features/security/light-client'
	import type { FullyQualifiedReference } from '@/schema/reference'
	import type { WalletMetadata } from '@/schema/wallet'
	import { ContentType } from '@/types/content'
	import type { NonEmptyArray } from '@/types/utils/non-empty'
	import { commaListFormat, commaListPrefix } from '@/types/utils/text'


	// Props
	const {
		wallet,
		lightClients,
		coverage,
		refs,
	}: {
		wallet: { metadata: WalletMetadata }
		lightClients?: NonEmptyArray<EthereumL1LightClient>
		coverage?: EthereumL1LightClientCoverage
		refs?: FullyQualifiedReference[]
	} = $props()


	// Derived
	const dataNames = (verification: ChainDataVerification): string => (
		coverage ? commaListFormat(ethereumL1ChainDataWith(coverage, verification).map(ethereumL1ChainDataName)) : ''
	)

	const displayedVerifications = [
		ChainDataVerification.VERIFIED_BY_DEFAULT,
		ChainDataVerification.NOT_VERIFIED_BY_DEFAULT,
		ChainDataVerification.NEVER_VERIFIED,
	]

	const coverageLines = $derived(displayedVerifications.flatMap(verification => {
		const names = dataNames(verification)

		return names === '' ? [] : [`- **${chainDataVerificationLabel(verification)}**: ${names}.`]
	}))


	// Components
	import Typography from '@/components/Typography.svelte'
	import ReferenceLinks from '@/views/ReferenceLinks.svelte'
</script>


<Typography
	content={{
		contentType: ContentType.MARKDOWN,
		markdown: (
			!lightClients || lightClients.length === 0 ?
				'**{{WALLET_NAME}}** does not perform L1 chain state verification.'
			:
				`**{{WALLET_NAME}}** performs L1 chain state verification using ${lightClients.map((client: EthereumL1LightClient, i: number) => {
					const clientUrl = ethereumL1LightClientUrl(client)

					return `${commaListPrefix(i, lightClients.length)}[${ethereumL1LightClientName(client)}](${typeof clientUrl === 'string' ? clientUrl : clientUrl.url})`
				}).join('')}${lightClients.length === 1 ? ' light client.' : ' light clients.'}${coverageLines.length === 0 ? '' : `\n\n${coverageLines.join('\n')}`}`
		)
	}}
	strings={{ WALLET_NAME: wallet.metadata.displayName }}
/>

{#if refs && refs.length > 0}
	<ReferenceLinks references={refs} />
{/if}
