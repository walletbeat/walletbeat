/**
 * Print what Coinspect asserts for every wallet, variant and mapped check,
 * without references. Two runs that print the same text mean that a refresh
 * changed no feature value, only reference text such as dates and versions.
 */
import { coinspectVariantReports, coinspectWallet } from '@/schema/coinspect'
import { Variant } from '@/schema/variants'
import { coinspectReportsByWallet } from '@/tools/coinspect/coinspect-wallet-files'

const lines: string[] = []

for (const [id, reports] of coinspectReportsByWallet()) {
	const evidence = coinspectWallet(coinspectVariantReports(reports))

	for (const variant of Object.values(Variant)) {
		for (const finding of evidence.findings(variant)) {
			lines.push(`${id} ${variant} ${finding.checkUID} ${String(finding.value)}`)
		}
	}
}

process.stdout.write(`${lines.sort().join('\n')}\n`)
