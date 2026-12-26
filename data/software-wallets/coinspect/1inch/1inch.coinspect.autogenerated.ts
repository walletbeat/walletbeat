// Written by `pnpm coinspect:generate`; do not edit by hand.
import report1inchAndroid from '@/data/coinspect/current-reports/1inch-android/1inch-android.json'
import report1inchIos from '@/data/coinspect/current-reports/1inch-ios/1inch-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [report1inchAndroid, report1inchIos] })
