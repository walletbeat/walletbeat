import type { NonEmptyArray } from '@/types/utils/non-empty'
import { Enum } from '@/utils/enum'

import type { WithRef } from '../../reference'
import type { Support } from '../support'

/** Key exchange that a TLS connection uses to agree on its encryption key. */
export enum TlsKeyExchange {
	/** Hybrid of X25519 and ML-KEM-768 (TLS group `0x11ec`). */
	X25519_ML_KEM_768 = 'X25519_ML_KEM_768',

	/** Hybrid of P-256 and ML-KEM-768 (TLS group `0x11eb`). */
	P256_ML_KEM_768 = 'P256_ML_KEM_768',

	/** Hybrid of P-384 and ML-KEM-1024 (TLS group `0x11ed`). */
	P384_ML_KEM_1024 = 'P384_ML_KEM_1024',

	/** Any key exchange without a post-quantum component, such as X25519 alone. */
	CLASSICAL = 'CLASSICAL',
}

/** Enum helper for `TlsKeyExchange`. */
export const tlsKeyExchange = new Enum<TlsKeyExchange>({
	[TlsKeyExchange.X25519_ML_KEM_768]: true,
	[TlsKeyExchange.P256_ML_KEM_768]: true,
	[TlsKeyExchange.P384_ML_KEM_1024]: true,
	[TlsKeyExchange.CLASSICAL]: true,
})

/**
 * Whether a quantum computer is unable to decrypt recorded traffic that was
 * encrypted using the given key exchange.
 */
export function isPostQuantumTlsKeyExchange(keyExchange: TlsKeyExchange): boolean {
	switch (keyExchange) {
		case TlsKeyExchange.X25519_ML_KEM_768:
		case TlsKeyExchange.P256_ML_KEM_768:
		case TlsKeyExchange.P384_ML_KEM_1024:
			return true
		case TlsKeyExchange.CLASSICAL:
			return false
	}
}

/** Type of the public key in a TLS certificate. */
export enum TlsCertificateKeyType {
	/** Elliptic-curve key, which a quantum computer can break. */
	ECDSA = 'ECDSA',

	/** RSA key, which a quantum computer can break. */
	RSA = 'RSA',

	/** Post-quantum lattice-based key, standardized as FIPS 204. */
	ML_DSA = 'ML_DSA',
}

/** Enum helper for `TlsCertificateKeyType`. */
export const tlsCertificateKeyType = new Enum<TlsCertificateKeyType>({
	[TlsCertificateKeyType.ECDSA]: true,
	[TlsCertificateKeyType.RSA]: true,
	[TlsCertificateKeyType.ML_DSA]: true,
})

/** TLS setup of an RPC endpoint, as collected by `pnpm collect:rpc <host>`. */
export interface TlsConnection {
	/**
	 * The key exchange that the endpoint picks for clients that support all of
	 * them. This determines whether traffic recorded today can be decrypted
	 * later.
	 */
	keyExchange: TlsKeyExchange

	/**
	 * The type of public key in the endpoint's certificate.
	 * This determines whether a quantum computer could impersonate the endpoint.
	 * It has no effect on traffic recorded before such a computer exists.
	 *
	 * To test: run
	 * `openssl s_client -connect <host>:443 -servername <host> </dev/null | openssl x509 -noout -text`
	 * and look at "Public Key Algorithm".
	 */
	certificateKeyType: TlsCertificateKeyType
}

/** An Ethereum L1 RPC endpoint that the wallet uses by default. */
export interface DefaultL1RpcEndpoint {
	/**
	 * Host name of the endpoint, without protocol, path, or API key.
	 * If the wallet reaches an RPC provider through a proxy, this is the host
	 * name of the proxy.
	 */
	host: string

	/** The TLS connection to the endpoint, or `NO_TLS` if it is not encrypted. */
	tls: TlsConnection | 'NO_TLS'
}

/**
 * The RPC endpoints that the wallet uses for Ethereum L1 (chain ID 1) when the
 * user has not changed any setting.
 *
 * RPC requests reveal the user's addresses and IP address. An attacker can
 * record this traffic today, and decrypt it once a quantum computer exists.
 *
 * To test: install the wallet fresh, create an account, and record network
 * traffic. Look for JSON-RPC requests about Ethereum L1, such as
 * `eth_getBalance`.
 */
export interface DefaultL1Rpc {
	/** All default endpoints, including the ones used as fallback. */
	endpoints: NonEmptyArray<DefaultL1RpcEndpoint>

	/**
	 * Does the wallet itself support post-quantum key exchange?
	 * Both the wallet and the endpoint must support it for it to be used.
	 */
	offersPostQuantumTls: Support
}

/**
 * Default Ethereum L1 RPC configuration.
 * `NO_DEFAULT_L1_RPC` means that the wallet makes no L1 RPC request until the
 * user chooses an endpoint.
 */
export type DefaultL1RpcConfiguration = WithRef<DefaultL1Rpc> | 'NO_DEFAULT_L1_RPC'
