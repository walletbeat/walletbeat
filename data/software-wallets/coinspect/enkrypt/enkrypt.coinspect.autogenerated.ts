// Written by `pnpm coinspect:generate`; do not edit by hand.
import enkryptBrowser from '@/data/coinspect/current-reports/enkrypt-browser/enkrypt-browser.json'
import { coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'

export default coinspectWallet({ [Variant.BROWSER]: [enkryptBrowser] })
