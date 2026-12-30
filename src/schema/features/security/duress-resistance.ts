import type { WithRef } from '@/schema/reference'

import type { Support } from '../support'

/**
 * Basic unlock mechanisms a wallet may use to prevent unauthorized access.
 * This is a prerequisite for any meaningful duress resistance.
 */
export enum BasicUnlockMechanism {
	/** A numeric PIN code entered on-device or in-app. */
	PIN = 'PIN',

	/** An alphanumeric password or passphrase. */
	PASSWORD = 'PASSWORD',

	/** Biometric authentication (Face ID, fingerprint, etc.). */
	BIOMETRIC = 'BIOMETRIC',

	/** A drawn swipe pattern. */
	PATTERN = 'PATTERN',
}

/** Returns a human-readable label for a BasicUnlockMechanism. */
export function basicUnlockMechanismName(m: BasicUnlockMechanism): string {
	switch (m) {
		case BasicUnlockMechanism.PIN:
			return 'PIN code'
		case BasicUnlockMechanism.PASSWORD:
			return 'password'
		case BasicUnlockMechanism.BIOMETRIC:
			return 'biometric (Face ID / fingerprint)'
		case BasicUnlockMechanism.PATTERN:
			return 'swipe pattern'
	}
}

/**
 * Whether a given unlock mechanism is supported, and if so, whether the
 * wallet requires it or merely offers it as one of several optional choices.
 */
export enum BasicUnlockMechanismSupport {
	/** The wallet supports this unlock mechanism as an optional choice. */
	OPTIONAL = 'OPTIONAL',

	/** The wallet requires this unlock mechanism to unlock the wallet. */
	REQUIRED = 'REQUIRED',
}

/** Data about a supported unlock mechanism: whether it is required or optional. */
export interface BasicUnlockMechanismData {
	/** Whether the wallet requires this unlock mechanism, or merely offers it as an option. */
	type: BasicUnlockMechanismSupport
}

/**
 * Information about how the wallet locks itself against unauthorized access.
 */
export interface BasicUnlock {
	/**
	 * Which unlock mechanisms the wallet supports, and whether each one is
	 * required or merely optional.
	 */
	mechanisms: Record<BasicUnlockMechanism, Support<BasicUnlockMechanismData>>
}

/**
 * The action triggered when a duress PIN or passphrase is entered.
 *
 * Requires a dedicated duress credential (PIN, passphrase, etc.)
 * that is distinct from the normal unlock credential.
 *
 * Note: This enum is not limited to decoy wallets. As more wallets implement
 * different forms of duress actions, new variants should be added here.
 */
export enum DuressAction {
	/** Opens a decoy wallet with a separate set of accounts, hiding the real wallet. */
	DECOY_WALLET = 'DECOY_WALLET',

	/** Wipes wallet data, preventing access to funds or private keys. */
	SELF_DESTRUCT = 'SELF_DESTRUCT',

	/** Freezes the smart contract onchain, preventing unauthorized transfers. */
	ONCHAIN_LOCKDOWN = 'ONCHAIN_LOCKDOWN',

	/** Wipes wallet data and forwards all funds to a preconfigured safe address. */
	WIPE_AND_FORWARD = 'WIPE_AND_FORWARD',
}

/** Returns a human-readable label for a DuressAction. */
export function duressActionName(action: DuressAction): string {
	switch (action) {
		case DuressAction.DECOY_WALLET:
			return 'decoy wallet'
		case DuressAction.ONCHAIN_LOCKDOWN:
			return 'onchain lockdown'
		case DuressAction.SELF_DESTRUCT:
			return 'self-destruct'
		case DuressAction.WIPE_AND_FORWARD:
			return 'wipe and forward'
	}
}

/** Returns a human-readable description of what a DuressAction does. */
export function duressActionDescription(action: DuressAction): string {
	switch (action) {
		case DuressAction.DECOY_WALLET:
			return 'opens a separate decoy wallet with a distinct set of accounts and balances, giving the user plausible deniability under coercion'
		case DuressAction.ONCHAIN_LOCKDOWN:
			return 'triggers an onchain lockdown, preventing unauthorized transfers of funds'
		case DuressAction.SELF_DESTRUCT:
			return 'wipes the wallet, preventing the attacker from accessing funds'
		case DuressAction.WIPE_AND_FORWARD:
			return 'wipes the wallet and forwards all funds to a preconfigured safe address'
	}
}

/**
 * Information about a wallet's duress mode.
 */
export interface DuressMode {
	/**
	 * Which actions are triggered when duress credentials are entered.
	 * Set each action to `true` if triggered, `false` if not.
	 */
	actions: Record<DuressAction, boolean>
}

/**
 * Duress resistance features of a wallet.
 *
 * Covers the full spectrum from basic lock-screen protection through
 * full duress-pin-triggered decoy wallets or self-destruct mechanisms.
 * This feature helps protect users against "wrench attacks" — physical
 * coercion to hand over funds.
 */
export interface DuressResistance {
	/**
	 * The basic unlock mechanism protecting the wallet from unauthorized access.
	 * Set to 'NO_LOCK_MECHANISM' if the wallet has no lock screen at all.
	 * Set to 'NOT_APPLICABLE' if the wallet does not store signing keys and
	 * relies on external wallets to sign, as signing is then protected by the
	 * lock screen of those wallets. Mobile and hardware wallets need a lock
	 * screen in all cases, so they cannot use 'NOT_APPLICABLE'.
	 * A non-null value is a prerequisite for any meaningful duress resistance.
	 */
	basicUnlock: WithRef<BasicUnlock> | 'NO_LOCK_MECHANISM' | 'NOT_APPLICABLE'

	/**
	 * A dedicated duress mode triggered by a separate duress credential.
	 * Use `notSupported` when the wallet has no duress mode.
	 * Use `supported({ action: ..., ref: ... })` when a duress mode exists.
	 */
	duressMode: Support<WithRef<DuressMode>>
}
