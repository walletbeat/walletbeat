// Written by `pnpm coinspect:generate`; do not edit by hand.
import mewWalletAndroid from '@/data/coinspect/current-reports/mew-wallet-android/mew-wallet-android.json'
import mewWalletIos from '@/data/coinspect/current-reports/mew-wallet-ios/mew-wallet-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [mewWalletAndroid, mewWalletIos] })
