// Written by `pnpm coinspect:generate`; do not edit by hand.
import trustWalletAndroid from '@/data/coinspect/current-reports/trust-wallet-android/trust-wallet-android.json'
import trustWalletBrowser from '@/data/coinspect/current-reports/trust-wallet-browser/trust-wallet-browser.json'
import trustWalletIos from '@/data/coinspect/current-reports/trust-wallet-ios/trust-wallet-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [trustWalletAndroid, trustWalletIos],
	[Variant.BROWSER]: [trustWalletBrowser],
})
