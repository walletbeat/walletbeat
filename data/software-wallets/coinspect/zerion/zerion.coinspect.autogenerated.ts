// Written by `pnpm coinspect:generate`; do not edit by hand.
import zerionAndroid from '@/data/coinspect/current-reports/zerion-android/zerion-android.json'
import zerionBrowser from '@/data/coinspect/current-reports/zerion-browser/zerion-browser.json'
import zerionIos from '@/data/coinspect/current-reports/zerion-ios/zerion-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [zerionAndroid, zerionIos],
	[Variant.BROWSER]: [zerionBrowser],
})
