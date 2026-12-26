// Written by `pnpm coinspect:generate`; do not edit by hand.
import ambireBrowser from '@/data/coinspect/current-reports/ambire-browser/ambire-browser.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.BROWSER]: [ambireBrowser] })
