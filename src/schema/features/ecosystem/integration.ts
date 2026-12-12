import type { WithRef } from '../../reference'
import type { Support } from '../support'

/**
 * EIPs related to web browser integration standards.
 */
export type BrowserIntegrationEip = '1193' | '2700' | '6963'

/**
 * Browser-level integration of a wallet.
 * Should be set to 'NOT_A_BROWSER_WALLET' if the wallet has no browser
 * version.
 * Should be set to 'WEB_BASED_WALLET' if the browser version of the wallet
 * is a website rather than a browser extension. Such wallets cannot inject a
 * provider into other web pages, so browser integration standards do not
 * apply to them.
 *
 * Use the Walletbeat test page to verify support: https://walletbeat.eth.limo/test/
 * It tests EIP-1193, EIP-2700, and EIP-6963 directly in the browser.
 */
export type WalletBrowserIntegration =
	| 'NOT_A_BROWSER_WALLET'
	| 'WEB_BASED_WALLET'
	| WithRef<Record<BrowserIntegrationEip, Support | null>>

/**
 * Level of integration of a wallet within browsers, mobile phones, etc.
 */
export interface WalletIntegration {
	/**
	 * Browser-level integrations.
	 * Should be set to 'NOT_A_BROWSER_WALLET' if the wallet has no browser
	 * version.
	 * Should be set to 'WEB_BASED_WALLET' if the browser version of the wallet
	 * is a website rather than a browser extension.
	 *
	 * Use the Walletbeat test page to verify support: https://walletbeat.eth.limo/test/
	 * It tests EIP-1193, EIP-2700, and EIP-6963 directly in the browser.
	 */
	browser: WalletBrowserIntegration
}

/** EIP-5792 Wallet Call API support. */
export interface WalletCallIntegration {
	/**
	 * `atomic` capability as reported by wallet_getCapabilities.
	 * This allows apps to execute multiple transactions atomically.
	 * https://eips.ethereum.org/EIPS/eip-5792#atomic-capability
	 * For the purpose of this attribute, we only look at support on L1.
	 * A reported value of 'ready' or 'supported' qualifies as supported.
	 */
	atomicMultiTransactions: Support
}

/** A WalletIntegration stand-in used for non-software wallets. */
export const notApplicableWalletIntegration: WalletIntegration = {
	browser: 'NOT_A_BROWSER_WALLET',
}
