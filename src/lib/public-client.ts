import { type Config, getPublicClient } from '@wagmi/core'

/** The public client that `config` has for `chainId`; throws if it has none. */
export function requirePublicClient(config: Config, chainId: number) {
	const client = getPublicClient(config, { chainId })

	if (client === undefined) {
		throw new Error(`The wagmi config does not include chain ${chainId}`)
	}

	return client
}
