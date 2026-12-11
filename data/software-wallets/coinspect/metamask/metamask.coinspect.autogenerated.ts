// Written by `pnpm coinspect:generate`; do not edit by hand.
import metamaskAndroid from '@/data/coinspect/current-reports/metamask-android/metamask-android.json'
import metamaskBrowser from '@/data/coinspect/current-reports/metamask-browser/metamask-browser.json'
import metamaskIos from '@/data/coinspect/current-reports/metamask-ios/metamask-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [metamaskAndroid, metamaskIos],
	[Variant.BROWSER]: [metamaskBrowser],
})
