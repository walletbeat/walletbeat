import { type NonEmptyArray, nonEmptyMapToRecord } from '@/types/utils/non-empty'
import { Enum } from '@/utils/enum'

import type { LabeledUrl } from '../../url'
import type { AtLeastOneSupported } from '../support'

/**
 * Known Ethereum L1 light client implementations a wallet may embed.
 * Sometimes visible in the UI, but more reliably identified by checking the
 * wallet's documentation for light client claims, or by searching the source
 * code for imports of helios, colibri, or similar libraries.
 */
export enum EthereumL1LightClient {
	/** Helios: a fast, trustless Ethereum light client written in Rust. */
	helios = 'helios',

	/** Helios-Mobi: a mobile-optimized port of Helios. */
	heliosMobi = 'heliosMobi',

	/** Colibri: a stateless Ethereum light client that verifies proofs on demand. */
	colibri = 'colibri',
}

/**
 * Human-friendly name for a given L1 light client.
 */
export function ethereumL1LightClientName(l1LightClient: EthereumL1LightClient): string {
	switch (l1LightClient) {
		case EthereumL1LightClient.helios:
			return 'Helios'
		case EthereumL1LightClient.heliosMobi:
			return 'Helios-Mobi'
		case EthereumL1LightClient.colibri:
			return 'Colibri'
	}
}

/**
 * External URL for a given L1 light client.
 */
export function ethereumL1LightClientUrl(l1LightClient: EthereumL1LightClient): LabeledUrl {
	switch (l1LightClient) {
		case EthereumL1LightClient.helios:
			return {
				url: 'https://helios.a16zcrypto.com/',
				label: ethereumL1LightClientName(l1LightClient),
			}
		case EthereumL1LightClient.heliosMobi:
			return {
				url: 'https://github.com/hsyodyssey/helios-mobi',
				label: ethereumL1LightClientName(l1LightClient),
			}
		case EthereumL1LightClient.colibri:
			return {
				url: 'https://www.corpuscore.tech/colibri',
				label: ethereumL1LightClientName(l1LightClient),
			}
	}
}

/**
 * Kinds of Ethereum L1 chain data a wallet uses and may verify with a light
 * client.
 */
export enum EthereumL1ChainData {
	/** Native and token balances shown to the user. */
	balances = 'balances',

	/** Resolution of human-readable names to addresses. */
	nameResolution = 'nameResolution',

	/** Transaction receipts and the user's transaction history. */
	transactionHistory = 'transactionHistory',

	/** The chain state used to simulate transactions before signing. */
	transactionSimulation = 'transactionSimulation',

	/** Token and NFT metadata, such as names, symbols, decimals, and images. */
	tokenMetadata = 'tokenMetadata',

	/** Prices, swap quotes, and bridge quotes. */
	quotes = 'quotes',
}

export const ethereumL1ChainData = new Enum<EthereumL1ChainData>({
	[EthereumL1ChainData.balances]: true,
	[EthereumL1ChainData.nameResolution]: true,
	[EthereumL1ChainData.transactionHistory]: true,
	[EthereumL1ChainData.transactionSimulation]: true,
	[EthereumL1ChainData.tokenMetadata]: true,
	[EthereumL1ChainData.quotes]: true,
})

/**
 * Human-friendly name for a kind of Ethereum L1 chain data, usable mid-sentence.
 */
export function ethereumL1ChainDataName(chainData: EthereumL1ChainData): string {
	switch (chainData) {
		case EthereumL1ChainData.balances:
			return 'balances'
		case EthereumL1ChainData.nameResolution:
			return 'name resolution'
		case EthereumL1ChainData.transactionHistory:
			return 'transaction history'
		case EthereumL1ChainData.transactionSimulation:
			return 'transaction simulations'
		case EthereumL1ChainData.tokenMetadata:
			return 'token metadata'
		case EthereumL1ChainData.quotes:
			return 'price quotes'
	}
}

/**
 * Whether a light client verifies a given kind of chain data.
 */
export enum ChainDataVerification {
	/** The wallet has no feature that uses this data, e.g. it cannot resolve names. */
	FEATURE_NOT_IMPLEMENTED = 'FEATURE_NOT_IMPLEMENTED',

	/**
	 * The wallet uses this data but gets it from an offchain source, e.g. quotes
	 * from an offchain API, so the light client cannot verify it.
	 */
	NOT_READ_FROM_CHAIN = 'NOT_READ_FROM_CHAIN',

	/** The light client never verifies this data. */
	NEVER_VERIFIED = 'NEVER_VERIFIED',

	/** The light client verifies this data only after the user opts in, e.g. by toggling a setting. */
	NOT_VERIFIED_BY_DEFAULT = 'NOT_VERIFIED_BY_DEFAULT',

	/** The light client verifies this data without any user action. */
	VERIFIED_BY_DEFAULT = 'VERIFIED_BY_DEFAULT',
}

/** All chain data verification statuses, strongest verification first. */
export const chainDataVerification = new Enum<ChainDataVerification>({
	[ChainDataVerification.VERIFIED_BY_DEFAULT]: true,
	[ChainDataVerification.NOT_VERIFIED_BY_DEFAULT]: true,
	[ChainDataVerification.NEVER_VERIFIED]: true,
	[ChainDataVerification.NOT_READ_FROM_CHAIN]: true,
	[ChainDataVerification.FEATURE_NOT_IMPLEMENTED]: true,
})

/**
 * Human-friendly label for a chain data verification status.
 */
export function chainDataVerificationLabel(verification: ChainDataVerification): string {
	switch (verification) {
		case ChainDataVerification.FEATURE_NOT_IMPLEMENTED:
			return 'Not applicable, because the wallet does not have this feature'
		case ChainDataVerification.NOT_READ_FROM_CHAIN:
			return 'Not read from the chain, so it relies on an offchain provider'
		case ChainDataVerification.NEVER_VERIFIED:
			return 'Not verified, so it relies on the RPC provider'
		case ChainDataVerification.NOT_VERIFIED_BY_DEFAULT:
			return 'Verified only after the user turns it on'
		case ChainDataVerification.VERIFIED_BY_DEFAULT:
			return 'Verified by default'
	}
}

/**
 * Which kinds of chain data a light client verifies.
 */
export type EthereumL1LightClientCoverage = Record<EthereumL1ChainData, ChainDataVerification>

export type EthereumL1LightClientSupport = AtLeastOneSupported<
	EthereumL1LightClient,
	EthereumL1LightClientCoverage
>

/**
 * The strongest verification any of the given light clients provides for one
 * kind of chain data.
 */
function combinedChainDataVerification(
	coverages: NonEmptyArray<EthereumL1LightClientCoverage>,
	chainData: EthereumL1ChainData,
): ChainDataVerification {
	const verifications = coverages.map(coverage => coverage[chainData])

	// These describe the wallet, not the light client, so all light clients must agree.
	const walletWideStatuses = [
		ChainDataVerification.FEATURE_NOT_IMPLEMENTED,
		ChainDataVerification.NOT_READ_FROM_CHAIN,
	]

	for (const status of walletWideStatuses) {
		if (verifications.every(verification => verification === status)) {
			return status
		}

		if (verifications.includes(status)) {
			throw new Error(`Light clients disagree on whether ${chainData} is ${status}`)
		}
	}

	const strongestFirst = [
		ChainDataVerification.VERIFIED_BY_DEFAULT,
		ChainDataVerification.NOT_VERIFIED_BY_DEFAULT,
	]

	return (
		strongestFirst.find(verification => verifications.includes(verification)) ??
		ChainDataVerification.NEVER_VERIFIED
	)
}

/**
 * Combine the coverage of all the light clients a wallet uses into the
 * coverage the wallet gets for each kind of chain data.
 */
export function combinedEthereumL1LightClientCoverage(
	coverages: NonEmptyArray<EthereumL1LightClientCoverage>,
): EthereumL1LightClientCoverage {
	return ethereumL1ChainData.fullRecord(
		nonEmptyMapToRecord(ethereumL1ChainData.items, chainData =>
			combinedChainDataVerification(coverages, chainData),
		),
		ChainDataVerification.NEVER_VERIFIED,
	)
}

/**
 * The kinds of chain data with the given verification status, in canonical order.
 */
export function ethereumL1ChainDataWith(
	coverage: EthereumL1LightClientCoverage,
	verification: ChainDataVerification,
): EthereumL1ChainData[] {
	return ethereumL1ChainData.items.filter(chainData => coverage[chainData] === verification)
}
