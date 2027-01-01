// Written by `pnpm coinspect:generate`; do not edit by hand.
import braveBrowser from '@/data/coinspect/current-reports/brave-browser/brave-browser.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.BROWSER]: [braveBrowser] })
