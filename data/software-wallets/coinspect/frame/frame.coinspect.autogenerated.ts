// Written by `pnpm coinspect:generate`; do not edit by hand.
import frameBrowser from '@/data/coinspect/current-reports/frame-browser/frame-browser.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.BROWSER]: [frameBrowser] })
