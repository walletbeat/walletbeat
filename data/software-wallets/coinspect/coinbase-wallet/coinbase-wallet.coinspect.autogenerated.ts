// Written by `pnpm coinspect:generate`; do not edit by hand.
import coinbaseWalletAndroid from '@/data/coinspect/current-reports/coinbase-wallet-android/coinbase-wallet-android.json'
import coinbaseWalletBrowser from '@/data/coinspect/current-reports/coinbase-wallet-browser/coinbase-wallet-browser.json'
import coinbaseWalletIos from '@/data/coinspect/current-reports/coinbase-wallet-ios/coinbase-wallet-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [coinbaseWalletAndroid, coinbaseWalletIos],
	[Variant.BROWSER]: [coinbaseWalletBrowser],
})
