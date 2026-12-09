// Written by `pnpm coinspect:generate`; do not edit by hand.
import familyIos from '@/data/coinspect/current-reports/family-ios/family-ios.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.MOBILE]: [familyIos] })
