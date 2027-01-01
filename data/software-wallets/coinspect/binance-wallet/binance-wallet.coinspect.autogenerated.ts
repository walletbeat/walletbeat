// Written by `pnpm coinspect:generate`; do not edit by hand.
import binanceAndroid from '@/data/coinspect/current-reports/binance-android/binance-android.json'
import binanceBrowser from '@/data/coinspect/current-reports/binance-browser/binance-browser.json'
import binanceIos from '@/data/coinspect/current-reports/binance-ios/binance-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [binanceAndroid, binanceIos],
	[Variant.BROWSER]: [binanceBrowser],
})
