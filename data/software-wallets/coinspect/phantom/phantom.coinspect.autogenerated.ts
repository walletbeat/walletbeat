// Written by `pnpm coinspect:generate`; do not edit by hand.
import phantomAndroid from '@/data/coinspect/current-reports/phantom-android/phantom-android.json'
import phantomBrowser from '@/data/coinspect/current-reports/phantom-browser/phantom-browser.json'
import phantomIos from '@/data/coinspect/current-reports/phantom-ios/phantom-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [phantomAndroid, phantomIos],
	[Variant.BROWSER]: [phantomBrowser],
})
