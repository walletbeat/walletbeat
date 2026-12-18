import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import type { PostQuantumRiskWarnings } from '@/schema/features/security/post-quantum-risk-warnings'
import {
	featureSupported,
	isSupported,
	notSupported,
	type Support,
	supported,
} from '@/schema/features/support'
import { refNotNecessary, type WithRef } from '@/schema/reference'
import { WalletType } from '@/schema/wallet-types'
import { markdown, paragraph, sentence } from '@/types/content'
import type { NonEmptyArray } from '@/types/utils/non-empty'
import { commaListFormat } from '@/types/utils/text'

import { exempt, pickWorstRating, unrated } from '../common'

const warnings: NonEmptyArray<{
	id: string
	feature: keyof PostQuantumRiskWarnings
	subject: string
}> = [
	{
		id: 'account',
		feature: 'accountDependencyWarning',
		subject: 'accounts and contracts that still depend on their ECDSA key',
	},
	{
		id: 'contract',
		feature: 'contractInteractionWarning',
		subject: 'contracts that rely on quantum-vulnerable cryptography',
	},
	{
		id: 'residual',
		feature: 'residualKeyExposureWarning',
		subject: 'assets that their old ECDSA key can still move after migration',
	},
]

function evaluateRiskWarnings(
	ctx: EvaluationContext,
	riskWarnings: Support<WithRef<PostQuantumRiskWarnings>>,
): Evaluation {
	ctx.addRef(riskWarnings)

	const isShown = (feature: keyof PostQuantumRiskWarnings): boolean =>
		isSupported(riskWarnings) && isSupported(riskWarnings[feature])
	const present = warnings.filter(({ feature }) => isShown(feature))
	const missing = warnings.filter(({ feature }) => !isShown(feature))
	const presentText = commaListFormat(present.map(({ subject }) => subject))
	const missingText = commaListFormat(missing.map(({ subject }) => subject))

	if (missing.length === 0) {
		return ctx.build({
			outcome: {
				id: 'all_risk_warnings',
				rating: Rating.PASS,
				displayName: 'Warns about post-quantum risks',
				shortExplanation: sentence(
					'{{WALLET_NAME}} warns users about all the post-quantum risks that Walletbeat looks for.',
				),
			},
			details: paragraph(`{{WALLET_NAME}} warns users about ${presentText}.`),
		})
	}

	const howToImprove = paragraph(`{{WALLET_NAME}} should warn users about ${missingText}.`)

	if (present.length === 0) {
		return ctx.build({
			outcome: {
				id: 'no_risk_warnings',
				rating: Rating.FAIL,
				displayName: 'No post-quantum risk warnings',
				shortExplanation: sentence('{{WALLET_NAME}} does not warn users about post-quantum risks.'),
			},
			details: paragraph(`{{WALLET_NAME}} does not warn users about ${missingText}.`),
			howToImprove,
		})
	}

	return ctx.build({
		outcome: {
			id: `missing_risk_warnings_${missing.map(({ id }) => id).join('_')}`,
			rating: Rating.PARTIAL,
			displayName: 'Some post-quantum risk warnings',
			shortExplanation: sentence(
				'{{WALLET_NAME}} warns users about some post-quantum risks, but not all of them.',
			),
		},
		details: paragraph(
			`{{WALLET_NAME}} warns users about ${presentText}. It does not warn users about ${missingText}.`,
		),
		howToImprove,
	})
}

export const postQuantumRiskWarnings: Attribute = {
	id: 'postQuantumRiskWarnings',
	icon: 'scam_prevention',
	displayName: 'PQ risk warnings',
	wording: {
		midSentenceName: 'post-quantum risk warnings',
	},
	question: sentence('Does the wallet warn users about post-quantum risks?'),
	why: markdown(`
		Ethereum accounts need to move away from ECDSA signatures before a
		quantum computer can forge them. This move carries risks of its own:

		- **Lockout**: With [EIP-8151](https://eips.ethereum.org/EIPS/eip-8151),
		  \`ecRecover\` stops accepting signatures from accounts that disabled
		  their ECDSA key. Contracts that only accept these signatures, such as a
		  multisig with a fixed list of owners, can lock users out.
		- **Vulnerable contracts**: Some contracts rely on cryptography that a
		  quantum computer can break. If such a contract cannot be upgraded, the
		  funds inside it stay at risk.
		- **Residual access**: Disabling an ECDSA key does not stop contracts that
		  verify ECDSA signatures in their own code. An attacker who recovers the
		  old key could still use such signatures, such as token permits, to move
		  assets after the account has migrated.

		Users cannot be expected to know which of these risks apply to them. The
		wallet knows the account, its assets, and the transaction about to be
		signed, so it is in the best place to warn them.
	`),
	// TODO: Remove the last line once EIP-7851 and EIP-8151 are both live.
	methodology: markdown(`
		Walletbeat checks whether the wallet proactively warns users about:

		- **Account dependencies**: whether disabling their ECDSA key could lock
		  them out of their account, or out of contracts that rely on that key.
		- **Contract interactions**: whether they are interacting with a contract
		  that relies on quantum-vulnerable cryptography, particularly one that
		  cannot be upgraded.
		- **Migration risks**: whether signatures from their old ECDSA key can
		  still move any of their assets after migration.

		Wallets must show all three warnings to get a passing rating. Wallets that
		show only some of them get a partial rating.

		Wallets are rated as if [EIP-7851](https://eips.ethereum.org/EIPS/eip-7851)
		and [EIP-8151](https://eips.ethereum.org/EIPS/eip-8151) were live on
		Ethereum.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: true,
		pass: exampleRating(
			sentence('The wallet shows all three warnings.'),
			evaluateRiskWarnings(
				EvaluationContext.forTest(() => postQuantumRiskWarnings),
				supported({
					ref: refNotNecessary,
					accountDependencyWarning: featureSupported,
					contractInteractionWarning: featureSupported,
					residualKeyExposureWarning: featureSupported,
				}),
			),
		),
		partial: exampleRating(
			sentence('The wallet shows one or two of the three warnings.'),
			evaluateRiskWarnings(
				EvaluationContext.forTest(() => postQuantumRiskWarnings),
				supported({
					ref: refNotNecessary,
					accountDependencyWarning: notSupported,
					contractInteractionWarning: featureSupported,
					residualKeyExposureWarning: notSupported,
				}),
			),
		),
		fail: exampleRating(
			sentence('The wallet shows none of the three warnings.'),
			evaluateRiskWarnings(
				EvaluationContext.forTest(() => postQuantumRiskWarnings),
				notSupported,
			),
		),
	},
	evaluate: ctx => {
		ctx.setVerifiability(Verifiability.VERIFIABLE) // Self-testable.

		// TODO: Rate hardware and embedded wallets once their post-quantum
		// requirements are defined (e.g. PQ signing in hardware wallet firmware).
		if (ctx.features.type !== WalletType.SOFTWARE) {
			return exempt(ctx, sentence('This attribute only covers software wallets.'))
		}

		if (ctx.features.security.postQuantumRiskWarnings === null) {
			return unrated(ctx)
		}

		return evaluateRiskWarnings(ctx, ctx.features.security.postQuantumRiskWarnings)
	},
	aggregate: pickWorstRating,
}
