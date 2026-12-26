// Written by `pnpm coinspect:generate`; do not edit by hand.
import gemAndroid from '@/data/coinspect/current-reports/gem-android/gem-android.json'
import gemIos from '@/data/coinspect/current-reports/gem-ios/gem-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [gemAndroid, gemIos] })
