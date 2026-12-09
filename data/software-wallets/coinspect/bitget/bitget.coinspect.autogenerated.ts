// Written by `pnpm coinspect:generate`; do not edit by hand.
import bitgetAndroid from '@/data/coinspect/current-reports/bitget-android/bitget-android.json'
import bitgetBrowser from '@/data/coinspect/current-reports/bitget-browser/bitget-browser.json'
import bitgetIos from '@/data/coinspect/current-reports/bitget-ios/bitget-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [bitgetAndroid, bitgetIos],
	[Variant.BROWSER]: [bitgetBrowser],
})
