// Written by `pnpm coinspect:generate`; do not edit by hand.
import rabbyWalletAndroid from '@/data/coinspect/current-reports/rabby-wallet-android/rabby-wallet-android.json'
import rabbyWalletBrowser from '@/data/coinspect/current-reports/rabby-wallet-browser/rabby-wallet-browser.json'
import rabbyWalletIos from '@/data/coinspect/current-reports/rabby-wallet-ios/rabby-wallet-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [rabbyWalletAndroid, rabbyWalletIos],
	[Variant.BROWSER]: [rabbyWalletBrowser],
})
