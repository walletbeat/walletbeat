import { ratedEmbeddedWallets } from '../../../data/embedded-wallets.ts'
import { ratedHardwareWallets } from '../../../data/hardware-wallets.ts'
import { ratedSoftwareWallets } from '../../../data/software-wallets.ts'
import { walletQualifiesForStageZero } from '../../../src/utils/stage.ts'
import { displayedAttributeIdsForWalletType } from '../../schema/wallet-navigation.ts'
import { WalletType, walletTypes, walletTypeToUrlSlug } from '../../schema/wallet-types.ts'

const walletsByType = {
	[WalletType.SOFTWARE]: Object.values(ratedSoftwareWallets),
	[WalletType.HARDWARE]: Object.values(ratedHardwareWallets),
	[WalletType.EMBEDDED]: Object.values(ratedEmbeddedWallets),
}

process.stdout.write(
	JSON.stringify(
		walletTypes.items.flatMap(walletType => {
			const wallets = walletsByType[walletType]
			const initial = wallets.filter(walletQualifiesForStageZero)
			const names = wallets.map(wallet => wallet.metadata.displayName).toSorted()
			const initialNames =
				initial.length > 0 ? initial.map(wallet => wallet.metadata.displayName).toSorted() : names

			return ['summary', ...displayedAttributeIdsForWalletType(walletType)].map(group => ({
				path: `/${walletTypeToUrlSlug(walletType)}/${group}/`,
				names,
				initialNames,
			}))
		}),
	),
)
