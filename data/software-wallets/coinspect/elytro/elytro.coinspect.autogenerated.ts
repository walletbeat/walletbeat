// Written by `pnpm coinspect:generate`; do not edit by hand.
import elytroBrowser from '@/data/coinspect/current-reports/elytro-browser/elytro-browser.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.BROWSER]: [elytroBrowser] })
