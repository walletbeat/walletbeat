import type { Support } from '../support'

/**
 * Warnings about what may break or remain exposed when an account moves away
 * from ECDSA signatures.
 */
export interface PostQuantumRiskWarnings {
	/**
	 * Does the wallet warn users when disabling their ECDSA key could lock
	 * them out of their account, or out of contracts that rely on this key?
	 *
	 * To test: use an account whose key is an owner of a contract that only
	 * accepts `ecRecover` signatures, such as a multisig with a fixed list of
	 * owners. Start disabling the ECDSA key and check whether the wallet warns
	 * about this contract.
	 */
	accountDependencyWarning: Support

	/**
	 * Does the wallet warn users when they interact with a contract that relies
	 * on quantum-vulnerable cryptography, particularly one that cannot be
	 * upgraded?
	 *
	 * To test: start a deposit into a contract with an immutable elliptic-curve
	 * proof verifier, such as a Tornado Cash pool, and check whether the wallet
	 * shows a warning before signing.
	 */
	contractInteractionWarning: Support

	/**
	 * Does the wallet warn users about assets that signatures from their old
	 * ECDSA key can still move after the account has migrated?
	 *
	 * To test: use an account that holds a token with ERC-2612 `permit`
	 * support. Start the migration and check whether the wallet lists this token
	 * as still exposed.
	 */
	residualKeyExposureWarning: Support
}
