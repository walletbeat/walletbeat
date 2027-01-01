import type { Support } from '../support'

/**
 * How the wallet migrates existing accounts of a given type to post-quantum
 * accounts.
 *
 * To test: import or create an account of this type that is controlled by an
 * ECDSA key, and migrate it to a post-quantum account. Count the transactions that the wallet asks to sign, then look up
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
	 * Does the migration permanently disable every ECDSA key that has authority
	 * over the account?
	 * For EOAs, this is the key that the address derives from. With EIP-7851,
	 * the code of such an account starts with `0xef0101`.
	 * For smart accounts, this covers all owners, validators, and modules.
	 *
	 * To test on an EOA: after the migration, call `eth_getCode` on the account. Code
	 * that starts with `0xef0100` is an EIP-7702 delegation, which leaves the
	 * ECDSA key active. Then sign a transaction with the old ECDSA key (from
	 * another wallet that holds the same seed phrase) and send it. The network
	 * must reject it. Also try an EIP-7702 authorization signed with the old
	 * key, which must not change the code of the account.
	 *
	 * To test on a smart account: after the migration, list the owners,
	 * validators, and modules of the account contract. Then try to execute a
	 * transaction signed with each of the old ECDSA keys. The contract must
	 * reject it.
	 */
	disablesEcdsaKey: Support
}
