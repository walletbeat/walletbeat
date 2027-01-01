// Written by `pnpm coinspect:generate`; do not edit by hand.
import zengoAndroid from '@/data/coinspect/current-reports/zengo-android/zengo-android.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [zengoAndroid] })
