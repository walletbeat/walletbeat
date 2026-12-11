// Written by `pnpm coinspect:generate`; do not edit by hand.
import nuFiBrowser from '@/data/coinspect/current-reports/nu-fi-browser/nu-fi-browser.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.BROWSER]: [nuFiBrowser] })
