// Written by `pnpm coinspect:generate`; do not edit by hand.
import uniswapAndroid from '@/data/coinspect/current-reports/uniswap-android/uniswap-android.json'
import uniswapBrowser from '@/data/coinspect/current-reports/uniswap-browser/uniswap-browser.json'
import uniswapIos from '@/data/coinspect/current-reports/uniswap-ios/uniswap-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({
	[Variant.MOBILE]: [uniswapAndroid, uniswapIos],
	[Variant.BROWSER]: [uniswapBrowser],
})
