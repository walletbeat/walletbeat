// Written by `pnpm coinspect:generate`; do not edit by hand.
import oneKeyAndroid from '@/data/coinspect/current-reports/one-key-android/one-key-android.json'
import oneKeyBrowser from '@/data/coinspect/current-reports/one-key-browser/one-key-browser.json'
import oneKeyIos from '@/data/coinspect/current-reports/one-key-ios/one-key-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [oneKeyAndroid, oneKeyIos],
	[Variant.BROWSER]: [oneKeyBrowser],
})
