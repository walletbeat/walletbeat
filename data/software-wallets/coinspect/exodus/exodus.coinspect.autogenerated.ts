// Written by `pnpm coinspect:generate`; do not edit by hand.
import exodusAndroid from '@/data/coinspect/current-reports/exodus-android/exodus-android.json'
import exodusIos from '@/data/coinspect/current-reports/exodus-ios/exodus-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [exodusAndroid, exodusIos] })
