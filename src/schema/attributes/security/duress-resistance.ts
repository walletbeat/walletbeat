import {
	type Attribute,
	type Evaluation,
	EvaluationContext,
	exampleRating,
	Rating,
	Verifiability,
} from '@/schema/attributes'
import {
	type BasicUnlock,
	BasicUnlockMechanism,
	type BasicUnlockMechanismData,
	basicUnlockMechanismName,
	BasicUnlockMechanismSupport,
	DuressAction,
	duressActionDescription,
	duressActionName,
	type DuressMode,
} from '@/schema/features/security/duress-resistance'
import {
	isSupported,
	notSupported,
	type Support,
	type Supported,
	supported,
} from '@/schema/features/support'
import { refNotNecessary, type WithRef } from '@/schema/reference'
import { type AtLeastOneVariant, Variant } from '@/schema/variants'
import { verifiabilityRequiresAtLeastOneReference } from '@/schema/verifiability'
import { markdown, mdParagraph, paragraph, sentence } from '@/types/content'
import { commaListFormat, markdownListFormat } from '@/types/utils/text'

import { exempt, pickWorstRating, unrated } from '../common'

function noLockScreen(ctx: EvaluationContext): Evaluation {
	return ctx.build({
		outcome: {
			id: 'no_lock_screen',
			rating: Rating.FAIL,
			displayName: 'No lock screen',
			shortExplanation: sentence('{{WALLET_NAME}} has no PIN, password, or biometric lock.'),
		},
		details: paragraph(
			'{{WALLET_NAME}} does not require any authentication before granting access to funds. Anyone who picks up the device or opens the app can immediately access and transfer assets. This provides no protection against physical coercion or theft.',
		),
		howToImprove: paragraph(
			'{{WALLET_NAME}} should require a PIN, password, or biometric (Face ID, fingerprint) before granting access. This is the minimum bar for duress resistance and a prerequisite for any stronger protections such as a duress PIN or decoy wallet.',
		),
	})
}

function isRequired(mechanism: Support<BasicUnlockMechanismData>): boolean {
	return isSupported(mechanism) && mechanism.type === BasicUnlockMechanismSupport.REQUIRED
}

function hasRequiredNonBiometricMechanism(basicUnlock: WithRef<BasicUnlock>): boolean {
	return (
		isRequired(basicUnlock.mechanisms[BasicUnlockMechanism.PIN]) ||
		isRequired(basicUnlock.mechanisms[BasicUnlockMechanism.PASSWORD]) ||
		isRequired(basicUnlock.mechanisms[BasicUnlockMechanism.PATTERN])
	)
}

function weakLockOnly(ctx: EvaluationContext, basicUnlock: WithRef<BasicUnlock>): Evaluation {
	const mechNames = commaListFormat(
		Object.keys(basicUnlock.mechanisms)
			.filter(m => isSupported(basicUnlock.mechanisms[m]))
			.map(basicUnlockMechanismName),
	)

	return ctx.build({
		outcome: {
			id: 'weak_lock_only',
			rating: Rating.FAIL,
			displayName: 'Biometric-only or optional lock',
			shortExplanation: sentence(
				`{{WALLET_NAME}}'s lock screen (${mechNames}) does not require a PIN, password, or pattern.`,
			),
		},
		details: markdown(
			`{{WALLET_NAME}} protects access with ${mechNames}, but does not require a PIN,
			password, or pattern. A biometric-only or merely optional lock offers no plausible
			deniability. A forced PIN, password, or pattern entry leaves room for a decoy code
			that unlocks a decoy wallet or wipes the device. This is indistinguishable to the
			attacker from a genuine entry. An attacker cannot tell a user who has forgotten
			their credential from one who is only pretending to.`,
		),
		howToImprove: paragraph(
			'{{WALLET_NAME}} should require a PIN, password, or pattern to unlock the wallet, in addition to any optional biometric convenience unlock. This keeps such entry methods normalized across wallets, preserving plausible deniability for wallets that support decoy codes.',
		),
	})
}

function basicLockOnly(ctx: EvaluationContext, basicUnlock: WithRef<BasicUnlock>): Evaluation {
	const mechNames = commaListFormat(
		Object.keys(basicUnlock.mechanisms)
			.filter(m => isSupported(basicUnlock.mechanisms[m]))
			.map(basicUnlockMechanismName),
	)

	return ctx.build({
		outcome: {
			id: 'basic_lock_only',
			rating: Rating.PARTIAL,
			displayName: 'Lock screen only',
			shortExplanation: sentence(
				`{{WALLET_NAME}} has a lock screen (${mechNames}) but no duress mode.`,
			),
		},
		details: markdown(
			`{{WALLET_NAME}} protects access behind a lock screen (${mechNames}). 
			This slows down an opportunistic attacker, but does not protect against 
			a determined coercer who can watch you enter the credential or 
			physically force you to unlock the wallet.`,
		),
		howToImprove: markdown(`
			{{WALLET_NAME}} should implement a duress mode triggered by a separate duress PIN or passphrase. When entered, this should either:

			- Open a **decoy wallet** with a different set of accounts and balances (provides plausible deniability), or
			- **Wipe the wallet** (self-destruct), preventing the attacker from accessing funds, or
			- Trigger an **onchain lockdown**, preventing unauthorized transfers of funds, or
			- **Wipe and forward**, wiping the wallet and forwarding all funds to a preconfigured safe address.
		`),
	})
}

function hasDuressMode(
	ctx: EvaluationContext,
	basicUnlock: WithRef<BasicUnlock>,
	duressMode: Supported<WithRef<DuressMode>>,
): Evaluation {
	const mechNames = commaListFormat(
		Object.keys(basicUnlock.mechanisms)
			.filter(m => isSupported(basicUnlock.mechanisms[m]))
			.map(basicUnlockMechanismName),
	)
	const activeActions = Object.keys(duressMode.actions).filter(a => duressMode.actions[a])
	const actionNames = commaListFormat(activeActions.map(duressActionName))
	const actionDescriptions = activeActions.map(
		a => `entering a separate duress credential ${duressActionDescription(a)}`,
	)

	return ctx.build({
		outcome: {
			id: 'has_duress_mode',
			rating: Rating.PASS,
			displayName: actionNames,
			shortExplanation: sentence(`{{WALLET_NAME}} supports a duress mode: ${actionNames}.`),
		},
		details: mdParagraph(
			`{{WALLET_NAME}} protects access behind a lock screen (${mechNames}). It also implements a duress mode${markdownListFormat(
				actionDescriptions,
				{
					ifEmpty: { behavior: 'THROW_ERROR' },
					singleItemTemplate: ': ITEM.',
					uppercaseFirstCharacterOfListItems: true,
					multiItemPrefix: ':\n\n',
					multiItemTemplate: '\n- ITEM',
					multiItemSuffix: '\n',
				},
			)}`,
		),
	})
}

export const duressResistance: Attribute = {
	id: 'duressResistance',
	icon: 'duress_resistance',
	displayName: 'Duress resistance',
	wording: {
		midSentenceName: 'duress resistance',
	},
	question: sentence(
		'Does {{WALLET_NAME}} protect users from being physically coerced into surrendering their funds?',
	),
	why: markdown(`
		A ["wrench attack"](https://xkcd.com/538/) is when an adversary physically coerces a user into handing over their funds.
		Unlike remote attacks, no amount of cryptographic security can stop an attacker who is standing
		next to you with a weapon.

		Wallets can mitigate this threat by:

		1. **Lock screen (basic)**: Requiring a PIN, password, or pattern before granting access.
		   Biometrics (Face ID, fingerprint) may be offered as an optional convenience, but must
		   not be the only option, since they offer no plausible deniability. A forced
		   PIN/password/pattern entry leaves room for a decoy code that unlocks a decoy wallet or
		   wipes the device. This is indistinguishable to the attacker from a genuine entry.
		   An attacker cannot tell a user who has genuinely forgotten their credential from one
		   who is only pretending to.

		2. **Duress mode (stronger)**: A separate duress PIN or passphrase that, when entered,
		   either opens a decoy wallet (providing plausible deniability) or wipes the device and
		   immediately forwards all funds to a preconfigured address not controlled by the user alone.

		This attribute is only evaluated for **hardware wallets** and **mobile app wallets**, as
		desktop and browser extension wallets do not meaningfully face this threat model.
	`),
	methodology: markdown(`
		Wallets are rated based on the strongest duress protection they provide, such as support for a lock screen and duress actions.
	`),
	ratingScale: {
		display: 'pass-fail',
		exhaustive: false,
		pass: [
			exampleRating(
				mdParagraph(
					'The wallet supports a duress PIN that opens a separate decoy wallet with different accounts and balances.',
				),
				hasDuressMode(
					EvaluationContext.forTest(() => duressResistance),
					{
						mechanisms: {
							[BasicUnlockMechanism.PIN]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
							[BasicUnlockMechanism.PASSWORD]: notSupported,
							[BasicUnlockMechanism.BIOMETRIC]: notSupported,
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
						ref: refNotNecessary,
					},
					{
						support: 'SUPPORTED',
						actions: {
							[DuressAction.DECOY_WALLET]: true,
							[DuressAction.SELF_DESTRUCT]: false,
							[DuressAction.ONCHAIN_LOCKDOWN]: false,
							[DuressAction.WIPE_AND_FORWARD]: false,
						},
						ref: refNotNecessary,
					},
				),
			),
		],
		partial: [
			exampleRating(
				mdParagraph(
					'The wallet has a lock screen (PIN, password, or biometric) but no dedicated duress PIN or decoy wallet.',
				),
				basicLockOnly(
					EvaluationContext.forTest(() => duressResistance),
					{
						mechanisms: {
							[BasicUnlockMechanism.PIN]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
							[BasicUnlockMechanism.PASSWORD]: notSupported,
							[BasicUnlockMechanism.BIOMETRIC]: notSupported,
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
						ref: refNotNecessary,
					},
				),
			),
		],
		fail: [
			exampleRating(
				mdParagraph('The wallet has no lock screen and is accessible to anyone who opens it.'),
				noLockScreen(EvaluationContext.forTest(() => duressResistance)),
			),
			exampleRating(
				mdParagraph(
					'The wallet only offers a biometric unlock, with no PIN, password, or pattern required.',
				),
				weakLockOnly(
					EvaluationContext.forTest(() => duressResistance),
					{
						mechanisms: {
							[BasicUnlockMechanism.PIN]: notSupported,
							[BasicUnlockMechanism.PASSWORD]: notSupported,
							[BasicUnlockMechanism.BIOMETRIC]: supported({
								type: BasicUnlockMechanismSupport.REQUIRED,
							}),
							[BasicUnlockMechanism.PATTERN]: notSupported,
						},
						ref: refNotNecessary,
					},
				),
			),
		],
	},
	aggregate: (perVariant: AtLeastOneVariant<Evaluation>) => pickWorstRating(perVariant),
	evaluate: (ctx: EvaluationContext): Evaluation => {
		ctx.setVerifiability(
			verifiabilityRequiresAtLeastOneReference({ referenceCountsAs: Verifiability.VERIFIABLE }),
		)

		// Only applicable to hardware and mobile wallets.
		if (
			ctx.features.variant === Variant.BROWSER ||
			ctx.features.variant === Variant.DESKTOP ||
			ctx.features.variant === Variant.EMBEDDED
		) {
			return exempt(
				ctx,
				sentence(
					'Duress resistance is not applicable to browser extension, desktop, and embedded wallets.',
				),
			)
		}

		const feature = ctx.features.security.duressResistance

		if (feature === null) {
			return unrated(ctx)
		}

		if (feature.basicUnlock === 'NOT_APPLICABLE') {
			throw new Error(
				`Attempted to rate the ${ctx.features.variant} variant of a wallet with features.security.duressResistance.basicUnlock set to NOT_APPLICABLE`,
			)
		}

		if (feature.basicUnlock === null || feature.basicUnlock === 'NO_LOCK_MECHANISM') {
			ctx.addRef(feature.duressMode)

			return noLockScreen(ctx)
		}

		ctx.addRef(feature.basicUnlock)

		if (!hasRequiredNonBiometricMechanism(feature.basicUnlock)) {
			return weakLockOnly(ctx, feature.basicUnlock)
		}

		if (!isSupported(feature.duressMode)) {
			ctx.addRef(feature.duressMode)

			return basicLockOnly(ctx, feature.basicUnlock)
		}

		ctx.addRef(feature.duressMode)

		return hasDuressMode(ctx, feature.basicUnlock, feature.duressMode)
	},
}
