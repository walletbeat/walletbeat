// Written by `pnpm coinspect:generate`; do not edit by hand.
import imTokenAndroid from '@/data/coinspect/current-reports/im-token-android/im-token-android.json'
import imTokenIos from '@/data/coinspect/current-reports/im-token-ios/im-token-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [imTokenAndroid, imTokenIos] })
