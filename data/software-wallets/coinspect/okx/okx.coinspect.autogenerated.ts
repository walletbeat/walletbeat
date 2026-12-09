// Written by `pnpm coinspect:generate`; do not edit by hand.
import okxAndroid from '@/data/coinspect/current-reports/okx-android/okx-android.json'
import okxBrowser from '@/data/coinspect/current-reports/okx-browser/okx-browser.json'
import okxIos from '@/data/coinspect/current-reports/okx-ios/okx-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [okxAndroid, okxIos],
	[Variant.BROWSER]: [okxBrowser],
})
