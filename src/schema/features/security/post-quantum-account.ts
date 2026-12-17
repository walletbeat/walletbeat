import type { WithRef } from '@/schema/reference'

import type { Support } from '../support'

/** Signature schemes that remain secure against quantum computers. */
export enum PostQuantumSignatureScheme {
	/** Stateless hash-based scheme, optimized for verification on Ethereum. */
	LEAN_SPHINCS = 'LEAN_SPHINCS',

	/** Stateless hash-based scheme standardized as FIPS 205, also known as SPHINCS+. */
	SLH_DSA = 'SLH_DSA',

	/** Lattice-based scheme standardized as FIPS 204, also known as Dilithium. */
	ML_DSA = 'ML_DSA',

	/** Lattice-based scheme also known as Falcon. */
	FN_DSA = 'FN_DSA',
}

/** Human-readable names of post-quantum signature schemes. */
export const postQuantumSignatureSchemeNames: Record<PostQuantumSignatureScheme, string> = {
	[PostQuantumSignatureScheme.LEAN_SPHINCS]: 'leanSPHINCS',
	[PostQuantumSignatureScheme.SLH_DSA]: 'SLH-DSA',
	[PostQuantumSignatureScheme.ML_DSA]: 'ML-DSA',
	[PostQuantumSignatureScheme.FN_DSA]: 'FN-DSA',
}

/**
 * Whether an ECDSA key has authority over the account.
 */
export enum EcdsaAuthority {
	/** No ECDSA key ever had authority over the account. */
	NEVER_EXISTED = 'NEVER_EXISTED',

	/** An ECDSA key had authority over the account, and was permanently disabled. */
	PERMANENTLY_DISABLED = 'PERMANENTLY_DISABLED',

	/** An ECDSA key can still act on behalf of the account. */
	ACTIVE = 'ACTIVE',
}

/**
 * Support for accounts controlled by a post-quantum signature scheme.
 *
 * To test: create a new account in the wallet, look up the code that the
 * account runs, and check which signature schemes this code accepts.
 */
export interface PostQuantumAccount {
	/** The signature scheme that authorizes transactions from the account. */
	signatureScheme: PostQuantumSignatureScheme

	/**
	 * Are newly-created accounts post-quantum accounts, without the user
	 * having to change any setting?
	 */
	defaultForNewAccounts: boolean

	/**
	 * Can an ECDSA key still act on behalf of the account?
	 *
	 * To test: look up the code of the account. An account with an
	 * EIP-7702 delegation indicator starting with `0xef0100` still has an
	 * active ECDSA key. One starting with `0xef0101` (EIP-7851) does not.
	 */
	ecdsaAuthority: EcdsaAuthority

	/**
	 * Has the account's signature verification code been formally verified?
	 * The reference should point to the proofs or to the verification report.
	 */
	formalVerification: WithRef<Support>
}
