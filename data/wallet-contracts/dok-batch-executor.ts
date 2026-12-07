import type { SmartWalletContract } from '@/schema/contracts'
import { featureSupported, notSupported } from '@/schema/features/support'

export const dokBatchExecutorContract: SmartWalletContract = {
	name: 'DOK BatchExecutor',
	address: '0x18057ce3aef55c63cc7fd0500a4c09d1850b2c22',
	eip7702Delegatable: true,
	methods: {
		isValidSignature: featureSupported,
		validateUserOp: notSupported,
	},
	sourceCode: {
		ref: {
			explanation:
				'The Ethereum mainnet delegate used for batch transactions. Its source code is verified on Etherscan with an exact match.',
			label: 'Verified source code on Etherscan',
			url: 'https://etherscan.io/address/0x18057ce3aef55c63cc7fd0500a4c09d1850b2c22#code',
		},
		available: true,
	},
}
