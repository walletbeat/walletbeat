// Written by `pnpm coinspect:generate`; do not edit by hand.
import bridgeWalletAndroid from '@/data/coinspect/current-reports/bridge-wallet-android/bridge-wallet-android.json'
import bridgeWalletIos from '@/data/coinspect/current-reports/bridge-wallet-ios/bridge-wallet-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [bridgeWalletAndroid, bridgeWalletIos] })
