// Written by `pnpm coinspect:generate`; do not edit by hand.
import rainbowAndroid from '@/data/coinspect/current-reports/rainbow-android/rainbow-android.json'
import rainbowBrowser from '@/data/coinspect/current-reports/rainbow-browser/rainbow-browser.json'
import rainbowIos from '@/data/coinspect/current-reports/rainbow-ios/rainbow-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [rainbowAndroid, rainbowIos],
	[Variant.BROWSER]: [rainbowBrowser],
})
