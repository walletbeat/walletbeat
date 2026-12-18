import type { Support } from '../support'

/**
 * How the wallet migrates existing EOAs to post-quantum accounts.
 *
 * To test: import an EOA into the wallet and migrate it to a post-quantum
 * account. Count the transactions that the wallet asks to sign, then look up
 * the address and code of the resulting account.
 */
export interface PostQuantumMigration {
	/** Can users complete the whole migration by signing a single transaction? */
	singleTransaction: Support

	/**
	 * Does the account keep its address?
	 * If not, users need to move each of their assets to a new account.
	 */
	keepsAddress: Support

	/**
	 * Does the migration permanently disable the ECDSA key of the account?
	 * With EIP-7851, the code of such an account starts with `0xef0101`.
	 *
	 * To test: after the migration, call `eth_getCode` on the account. Code
	 * that starts with `0xef0100` is an EIP-7702 delegation, which leaves the
	 * ECDSA key active. Then sign a transaction with the old ECDSA key (from
	 * another wallet that holds the same seed phrase) and send it. The network
	 * must reject it. Also try an EIP-7702 authorization signed with the old
	 * key, which must not change the code of the account.
	 */
	disablesEcdsaKey: Support
}
