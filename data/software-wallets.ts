import type { AttributeTree } from '@/schema/attribute-groups'
import { AttributeGroupId, attributeTreeForIds } from '@/schema/attribute-tree'
import type { WalletSoftwareFeatures } from '@/schema/features'
import { softwareLadders } from '@/schema/ladders'
import type { Variant } from '@/schema/variants'
import { type BaseWallet, type RatedWallet, rateWallet } from '@/schema/wallet'

import { oneInch } from './software-wallets/1inch'
import { ambire } from './software-wallets/ambire'
import { anonWallet } from './software-wallets/anon-wallet'
import { binanceWallet } from './software-wallets/binance-wallet'
import { bitget } from './software-wallets/bitget'
import { braveWallet } from './software-wallets/brave-wallet'
import { cakeWallet } from './software-wallets/cake-wallet'
import { casberi } from './software-wallets/casberi'
import { clearWallet } from './software-wallets/clear-wallet'
import { cloaked } from './software-wallets/cloaked'
import { coinWallet } from './software-wallets/coin-wallet'
import { coinbaseWallet } from './software-wallets/coinbase-wallet'
import { daimo } from './software-wallets/daimo'
import { edgeWallet } from './software-wallets/edge-wallet'
import { elytro } from './software-wallets/elytro'
import { enkrypt } from './software-wallets/enkrypt'
import { exodus } from './software-wallets/exodus'
import { family } from './software-wallets/family'
import { frame } from './software-wallets/frame'
import { gemwallet } from './software-wallets/gemwallet'
import { imtoken } from './software-wallets/imtoken'
import { infinex } from './software-wallets/infinex'
import { instantWallet } from './software-wallets/instant-wallet'
import { metamask } from './software-wallets/metamask'
import { mewWallet } from './software-wallets/mew-wallet'
import { mtpelerin } from './software-wallets/mtpelerin'
import { nufi } from './software-wallets/nufi'
import { oath } from './software-wallets/oath'
import { okx } from './software-wallets/okx'
import { onekeyApp } from './software-wallets/onekey-app'
import { phantom } from './software-wallets/phantom'
import { pillarx } from './software-wallets/pillarx'
import { rabby } from './software-wallets/rabby'
import { railoxide } from './software-wallets/railoxide'
import { railwayWallet } from './software-wallets/railway-wallet'
import { rainbow } from './software-wallets/rainbow'
import { safe } from './software-wallets/safe'
import { shapeshift } from './software-wallets/shapeshift'
import { taho } from './software-wallets/taho'
import { trustWallet } from './software-wallets/trust-wallet'
import { uniswapWallet } from './software-wallets/uniswap-wallet'
import { unratedTemplate as unratedSoftwareTemplate } from './software-wallets/unrated.tmpl'
import { walletchan } from './software-wallets/walletchan'
import { zengo } from './software-wallets/zengo'
import { zerion } from './software-wallets/zerion'
import { zeus } from './software-wallets/zeus'
import { zkxWallet } from './software-wallets/zkx-wallet'

const softwareWalletAttributeGroupIds = [
	AttributeGroupId.Security,
	AttributeGroupId.Privacy,
	AttributeGroupId.SelfSovereignty,
	AttributeGroupId.Transparency,
	AttributeGroupId.Ecosystem,
] as const

export type SoftwareAttributeGroupId = (typeof softwareWalletAttributeGroupIds)[number]

export const softwareWalletAttributeTree = attributeTreeForIds(
	softwareWalletAttributeGroupIds,
) satisfies AttributeTree<SoftwareAttributeGroupId>

/**
 * The interface used to describe software wallets.
 * This should only be used for data entry and in attribute rating logic,
 * never in UI code. UI code should only deal with fully-rated wallet data.
 * See `RatedWallet` instead.
 */
export type SoftwareWallet = BaseWallet<SoftwareAttributeGroupId> & {
	features: WalletSoftwareFeatures
	variants:
		| {
				[Variant.BROWSER]: true
		  }
		| {
				[Variant.DESKTOP]: true
		  }
		| {
				[Variant.MOBILE]: true
		  }
}

/** Set of all known software wallets. */
export const softwareWallets = {
	'1inch': oneInch,
	ambire,
	anonWallet,
	binanceWallet,
	bitget,
	braveWallet,
	cakeWallet,
	casberi,
	clearWallet,
	cloaked,
	coinbaseWallet,
	coinWallet,
	daimo,
	edgeWallet,
	elytro,
	enkrypt,
	exodus,
	family,
	frame,
	gemwallet,
	imtoken,
	infinex,
	instantWallet,
	metamask,
	mewWallet,
	mtpelerin,
	nufi,
	oath,
	okx,
	onekeyApp,
	phantom,
	pillarx,
	rabby,
	railoxide,
	railwayWallet,
	rainbow,
	safe,
	shapeshift,
	taho,
	trustWallet,
	uniswapWallet,
	walletchan,
	zengo,
	zerion,
	zeus,
	zkxWallet,
} as const satisfies Record<string, SoftwareWallet>

/** Type predicate for software wallet names. */
export function isValidSoftwareWalletName(name: string): name is keyof typeof softwareWallets {
	return Object.prototype.hasOwnProperty.call(softwareWallets, name)
}

/** All rated software wallets. */
export const ratedSoftwareWallets = Object.fromEntries(
	Object.entries(softwareWallets).map(([name, wallet]) => [
		name,
		rateWallet(softwareWalletAttributeTree, softwareLadders, wallet),
	]),
) satisfies Record<string, RatedWallet<SoftwareAttributeGroupId>>

/** The unrated software wallet as a rated wallet. */
export const unratedSoftwareWallet = rateWallet(
	softwareWalletAttributeTree,
	softwareLadders,
	unratedSoftwareTemplate,
)
