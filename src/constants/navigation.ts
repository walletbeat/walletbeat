// Types
import type { ComputedSlice } from '@/components/pie-geometry'
import { repositoryUrl } from '@/constants'
import type { WBIconEmoji, WBIconID } from '@/styles/wbicons'
import { type CollectionPage, collectionPages, isShownInNavigation } from '@/utils/collection-utils'

export type LucideNavigationIcon =
	| 'ICON_AT_SIGN'
	| 'ICON_BELL'
	| 'ICON_BOOK_OPEN'
	| 'ICON_CHART_BAR'
	| 'ICON_EYE_OFF'
	| 'ICON_FARCASTER'
	| 'ICON_FILE_CODE'
	| 'ICON_FOOTPRINTS'
	| 'ICON_CHART_PIE'
	| 'ICON_GLOBE'
	| 'ICON_HASH'
	| 'ICON_LAYERS'
	| 'ICON_LOG_IN'
	| 'ICON_PLUG'
	| 'ICON_RADAR'
	| 'ICON_SIGNATURE'
	| 'ICON_STAIRS'
	| 'ICON_TWITTER'
	| 'ICON_USER_COG'
	| 'ICON_WALLET'

export type WalletImageNavigationIcon = `ICON_WALLET_IMG:${string}`

export type NavigationIconID =
	WBIconID | WBIconEmoji | LucideNavigationIcon | WalletImageNavigationIcon

export type NavigationItem = {
	id: string
	title: string
	icon?: NavigationIconID
	accentColor?: string | null
	href?: string
	sliceStyle?: ComputedSlice['computed'] & { fill?: string; labelBackground?: string }
	children?: NavigationItem[]
}

function walletImageIcon(id: string, ext: string): WalletImageNavigationIcon {
	return `ICON_WALLET_IMG:/images/wallets/${id}.${ext}`
}

// Constants
import { eips } from '@/data/eips'
import { hardwareWallets } from '@/data/hardware-wallets'
import { softwareWallets } from '@/data/software-wallets'
import { representativeWalletForType } from '@/data/wallets'
import { type Locale, localizedAttributeGroupName, m } from '@/i18n'
import { mapNonExemptAttributeGroupsInTree } from '@/schema/attribute-groups'
import { attributeTree } from '@/schema/attribute-tree'
import { eipShortLabel } from '@/schema/eips'
import { allVariantsForWalletType, WalletType } from '@/schema/wallet-types'
import { setItems } from '@/types/utils/non-empty'
import { getEipTrackerUrl, getWalletUrl } from '@/utils/urls'

/**
 * Navigation entries for the per-EIP adoption tracker pages, limited to the
 * EIPs that apply to the given wallet type.
 */
function eipTrackerNavigationItems(
	idPrefix: string,
	walletType: WalletType,
	locale: Locale = 'en',
): NavigationItem[] {
	const variantsForType = allVariantsForWalletType(walletType)

	return Object.values(eips)
		.filter(eip => setItems(eip.appliesTo).some(v => variantsForType[v]))
		.map(eip => ({
			id: `${idPrefix}-eip-${eip.number}-tracker`,
			title: m.nav_eipTracker({ eip: eipShortLabel(eip) }, { locale }),
			href: getEipTrackerUrl(eip),
			icon: eip.icon,
		}))
}

export const navigationRepository = {
	id: 'code-repository',
	icon: 'repository',
	title: 'GitHub',
	href: repositoryUrl,
} as const satisfies NavigationItem

export const navigationTwitter = {
	id: 'twitter',
	icon: 'ICON_TWITTER',
	title: 'X',
	href: 'https://x.com/walletbeat',
} as const satisfies NavigationItem

export const navigationTesting = {
	id: 'testing-page',
	icon: 'wallet_test',
	title: 'Playground',
	href: '/test/',
} as const satisfies NavigationItem

export const navigationDonate = {
	id: 'donate',
	icon: 'donation',
	title: 'Donate',
	href: '/donate/',
} as const satisfies NavigationItem

export const navigationFarcasterChannel = {
	id: 'farcaster-channel',
	icon: 'ICON_FARCASTER',
	title: 'Farcaster',
	href: 'https://farcaster.xyz/~/channel/walletbeat',
} as const satisfies NavigationItem

export const navigationNews = {
	id: 'news',
	icon: 'newsletter',
	title: 'Security News',
	href: '/news/',
} as const satisfies NavigationItem

export const navigationWalletEips = {
	id: 'wallet-eips',
	icon: 'transaction_legibility',
	title: 'Standards',
	href: '/wallet-eips/',
} as const satisfies NavigationItem

export const navigationStages = {
	id: 'stages',
	icon: 'ICON_STAIRS',
	title: 'Stages',
	href: '/stages/',
} as const satisfies NavigationItem

export const navigationWalkaway = {
	id: 'walkaway',
	icon: 'ICON_FOOTPRINTS',
	title: 'Walkaway Test',
	href: '/walkaway/',
} as const satisfies NavigationItem

export const topbarNavigationItems = [
	navigationRepository,
	navigationTwitter,
	navigationFarcasterChannel,
] as const satisfies NavigationItem[]

export function getTopbarNavigationItems(
	currentHref: string,
	locale: Locale = 'en',
): NavigationItem[] {
	const options = { locale }
	const titles = new Map([
		['/about/', m.nav_about({}, options)],
		['/about/mission/', m.nav_mission({}, options)],
		['/about/faq/', m.nav_faq({}, options)],
		['/docs/', m.nav_documentation({}, options)],
		['/docs/contribute/', m.nav_contribute({}, options)],
		['/docs/contribute/setup/', m.nav_setup({}, options)],
		['/governance/', m.nav_governance({}, options)],
	])

	const collectionNavigationItem = (page: CollectionPage): NavigationItem => ({
		id: page.href,
		title: titles.get(page.href) ?? page.shortTitle,
		href: page.href,
		...(page.icon === null ? {} : { icon: page.icon }),
		children: page.children
			.filter(child => isShownInNavigation(child, currentHref))
			.map(collectionNavigationItem),
	})

	return [...collectionPages.map(collectionNavigationItem), ...topbarNavigationItems]
}

export function getDefaultNavigationItems(locale: Locale = 'en'): NavigationItem[] {
	const options = { locale }

	return [
		{
			id: 'software-wallets',
			title: m.nav_softwareWallets({}, options),
			href: '/wallet/summary/',
			icon: 'wallet_software',
			children: [
				{
					id: 'software-by-rating',
					title: m.nav_byRating({}, options),
					icon: 'ICON_CHART_PIE',
					children: mapNonExemptAttributeGroupsInTree(
						attributeTree,
						representativeWalletForType(WalletType.SOFTWARE).overall,
						(attrGroup, _evalGroup) => ({
							id: `software-${attrGroup.id}`,
							title: localizedAttributeGroupName(attrGroup.id, attrGroup.displayName, locale),
							icon: attrGroup.icon,
							iconVariant: 'emoji' as const,
							href: `/wallet/${attrGroup.id}/`,
						}),
					),
				},
				{
					id: 'software-by-wallet',
					title: m.nav_byWallet({}, options),
					icon: 'ICON_WALLET',
					children: Object.entries(softwareWallets).map(([key, wallet]) => ({
						id: key,
						title: wallet.metadata.displayName,
						href: getWalletUrl(wallet),
						icon: walletImageIcon(wallet.metadata.id, wallet.metadata.iconExtension),
					})),
				},
				{
					id: 'software-eip-trackers',
					title: m.nav_eipTrackers({}, options),
					icon: 'ICON_CHART_BAR',
					children: eipTrackerNavigationItems('software', WalletType.SOFTWARE, locale),
				},
			],
		},
		{
			id: 'hardware-wallets',
			title: m.nav_hardwareWallets({}, options),
			href: '/hww/summary/',
			icon: 'wallet_hardware',
			children: [
				{
					id: 'hardware-by-rating',
					title: m.nav_byRating({}, options),
					icon: 'ICON_CHART_PIE',
					children: [
						...mapNonExemptAttributeGroupsInTree(
							attributeTree,
							representativeWalletForType(WalletType.HARDWARE).overall,
							(attrGroup, _evalGroup) => ({
								id: `hardware-${attrGroup.id}`,
								title: localizedAttributeGroupName(attrGroup.id, attrGroup.displayName, locale),
								icon: attrGroup.icon,
								iconVariant: 'emoji' as const,
								href: `/hww/${attrGroup.id}/`,
							}),
						),
					],
				},
				{
					id: 'hardware-by-wallet',
					title: m.nav_byWallet({}, options),
					icon: 'ICON_WALLET',
					children: Object.entries(hardwareWallets).map(([key, wallet]) => ({
						id: key,
						title: wallet.metadata.displayName.replace(' Wallet', ''),
						href: getWalletUrl(wallet),
						icon: walletImageIcon(wallet.metadata.id, wallet.metadata.iconExtension),
					})),
				},
				{
					id: 'hardware-eip-trackers',
					title: m.nav_eipTrackers({}, options),
					icon: 'ICON_CHART_BAR',
					children: eipTrackerNavigationItems('hardware', WalletType.HARDWARE, locale),
				},
			],
		},
		{ ...navigationStages, title: m.nav_stages({}, options) },
		{ ...navigationWalkaway, title: m.nav_walkawayTest({}, options) },
		{ ...navigationNews, title: m.nav_securityNews({}, options) },
		{ ...navigationWalletEips, title: m.nav_standards({}, options) },
		{ ...navigationTesting, title: m.nav_playground({}, options) },
		{ ...navigationDonate, title: m.nav_donate({}, options) },
	]
}

export const defaultNavigationItems: NavigationItem[] = getDefaultNavigationItems('en')
