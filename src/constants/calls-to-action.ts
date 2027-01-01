import { repositoryUrl } from '@/constants'
import {
	navigationDonate,
	navigationStages,
	navigationTesting,
	navigationWalkaway,
	navigationWalletEips,
} from '@/constants/navigation'
import { eips } from '@/data/eips'
import { allRatedWalletsBySlug, attributeTreeForWallet } from '@/data/wallets'
import { type EipNumber, eipShortLabel } from '@/schema/eips'
import type { RatedWallet } from '@/schema/wallet'
import { mapWalletTypes, WalletType, walletTypes, walletTypeToUrlSlug } from '@/schema/wallet-types'
import type { WBIconID } from '@/styles/wbicons'
import { type NonEmptyArray, setItems } from '@/types/utils/non-empty'
import {
	type CollectionPage,
	collectionPages,
	flattenCollectionPages,
} from '@/utils/collection-utils'
import { getEipTrackerUrl, getWalletUrl } from '@/utils/urls'
import { walletOrderId, walletOrders, type WalletScope, walletScope } from '@/utils/wallet-browse'
import { compareWalletSortKeys, walletSortKey } from '@/utils/wallet-sort'

export const actions = {
	[WalletType.SOFTWARE]: {
		href: `/${walletTypeToUrlSlug(WalletType.SOFTWARE)}/summary/`,
		label: 'Compare software wallets',
		icon: 'wallet_software',
	},
	[WalletType.HARDWARE]: {
		href: `/${walletTypeToUrlSlug(WalletType.HARDWARE)}/summary/`,
		label: 'Compare hardware wallets',
		icon: 'wallet_hardware',
	},
	[WalletType.EMBEDDED]: {
		href: `/${walletTypeToUrlSlug(WalletType.EMBEDDED)}/summary/`,
		label: 'Compare embedded wallets',
		icon: 'wallet_embedded',
	},
	latest: { href: '#content', label: 'Latest reports', icon: 'newsletter' },
	results: { href: '#top', label: 'Back to results', icon: 'by_rating' },
	about: { href: '/about/', label: 'About Walletbeat', icon: 'about' },
	docs: { href: '/docs/', label: 'All docs', icon: 'graduate' },
	guides: { href: '/docs/contribute/', label: 'Contributor guides', icon: 'contribute' },
	governance: { href: '/governance/', label: 'Governance', icon: 'security_audits' },
	minutes: { href: '/governance/minutes/', label: 'All minutes', icon: 'checklist' },
	contribute: {
		href: '/docs/contribute/wallet-data/',
		label: 'Contribute data',
		icon: 'contribute',
	},
	methodology: {
		href: '/about/faq/#score-computation',
		label: 'How scoring works',
		icon: 'by_rating',
	},
	testing: { href: '/docs/wallet-testing/', label: 'Testing guides', icon: 'graduate' },
	playground: {
		href: navigationTesting.href,
		label: 'Open playground',
		icon: navigationTesting.icon,
	},
	standards: {
		href: navigationWalletEips.href,
		label: 'Wallet standards',
		icon: navigationWalletEips.icon,
	},
	stages: { href: navigationStages.href, label: 'Wallet stages', icon: 'stages' },
	walkaway: { href: navigationWalkaway.href, label: 'Walkaway test', icon: 'self_sovereignty' },
	impact: { href: '/about/impact/', label: 'See our impact', icon: 'ecosystem' },
	treasury: { href: '/governance/treasury/', label: 'View treasury', icon: 'funding_transparency' },
	donate: {
		href: navigationDonate.href,
		label: navigationDonate.title,
		icon: navigationDonate.icon,
	},
	discuss: {
		href: `${repositoryUrl}/discussions`,
		label: 'Join the discussion',
		icon: 'discuss',
	},
	issues: { href: `${repositoryUrl}/issues`, label: 'Browse issues', icon: 'bug' },
	pullRequest: {
		href: `${repositoryUrl}/compare`,
		label: 'Start a pull request',
		icon: 'code_repository',
	},
	incident: {
		href: `${repositoryUrl}/issues/new`,
		label: 'Share a report',
		icon: 'scam_prevention',
	},
} as const satisfies Record<string, { href: string; label: string; icon: WBIconID }>

type Destination = { href: string; label: string }
type Neighbor = Destination & { rel: 'prev' | 'next' }

export type CallToAction = {
	heading: string
	description?: string
	actions: NonEmptyArray<keyof typeof actions>
	sequences?: { id?: string; links: Neighbor[] }[]
}

const wallets = Object.values(allRatedWalletsBySlug)
// Each wallet belongs to one sequence per order so the reverse link returns to it.
const walletLists = mapWalletTypes(type => {
	const entries = wallets
		.filter(wallet => setItems(wallet.types)[0] === type)
		.map(wallet => ({
			href: getWalletUrl(wallet),
			label: wallet.metadata.tableName,
			scope: walletScope(wallet),
			key: walletSortKey(attributeTreeForWallet(wallet), wallet),
		}))

	// Table reverses the entire ascending list, including ties, for a descending sort.
	const ascending = {
		displayName: entries.toSorted((a, b) => a.label.localeCompare(b.label)),
		overall: entries.toSorted((a, b) => compareWalletSortKeys(b.key, a.key)),
		stage: entries.toSorted((a, b) => a.key.stageIndex - b.key.stageIndex),
	}
	const orders = walletOrders
		.filter(order => order.columnId !== 'stage' || entries.some(entry => entry.scope !== 'all'))
		.map(order => {
			const sorted = ascending[order.columnId]

			return { order, entries: order.direction === 'desc' ? sorted.toReversed() : sorted }
		})

	return { entries, orders }
})

export function ratingsCallToAction(type: WalletType): CallToAction {
	const otherTypes = walletTypes.items.filter(
		other => other !== type && walletLists[other].entries.length > 0,
	)

	return {
		heading: 'What goes into a rating?',
		actions: ['methodology', 'contribute', ...otherTypes],
	}
}

function neighbors(pages: Destination[], href: string): Neighbor[] {
	const index = pages.findIndex(page => page.href === href)

	if (index < 0) {
		return []
	}

	const previous = pages[index - 1]
	const next = pages[index + 1]
	const links: Neighbor[] = []

	if (previous) {
		links.push({ ...previous, rel: 'prev' })
	}

	if (next) {
		links.push({ ...next, rel: 'next' })
	}

	return links
}

export function walletCallToAction(wallet: RatedWallet<string>): CallToAction {
	const types = setItems(wallet.types)
	const { entries, orders } = walletLists[types[0]]
	const scope = walletScope(wallet)
	const href = getWalletUrl(wallet)
	const scopes: WalletScope[] = ['all']

	if (scope !== 'all' && entries.some(entry => entry.scope === scope && entry.href !== href)) {
		scopes.push(scope)
	}

	return {
		heading: `How does ${wallet.metadata.displayName} compare?`,
		actions: [...types, 'contribute'],
		sequences: scopes.flatMap(group =>
			orders.map(({ order, entries }) => {
				const id = walletOrderId(order, group)
				const matches = group === 'all' ? entries : entries.filter(entry => entry.scope === group)

				return {
					id,
					links: neighbors(matches, href).map(link => ({ ...link, href: link.href + '#' + id })),
				}
			}),
		),
	}
}

const trackers = Object.values(eips).map(eip => ({
	href: getEipTrackerUrl(eip),
	label: eipShortLabel(eip),
}))

export function trackerCallToAction(number: EipNumber): CallToAction {
	return {
		heading: 'Has wallet support changed?',
		actions: ['contribute', 'standards'],
		sequences: [{ links: neighbors(trackers, getEipTrackerUrl(number)) }],
	}
}

const meetings = collectionPages
	.flatMap(flattenCollectionPages)
	.filter(page => page.href.startsWith(actions.minutes.href) && page.source.kind === 'markdown')
	.map(({ href, slug }) => ({ href, label: slug.slice(slug.lastIndexOf('/') + 1) }))

export function collectionCallToAction({ collection, slug, href }: CollectionPage): CallToAction {
	switch (collection) {
		case 'about':
			if (slug === 'social-proof') {
				return { heading: 'What changed for wallet users?', actions: ['impact', 'about'] }
			}

			return {
				heading: 'Help check wallet ratings',
				description: 'Test a wallet or send a correction with a source others can check.',
				actions: ['contribute', 'testing', 'donate'],
			}
		case 'governance':
			if (slug === 'treasury') {
				return { heading: 'Support Walletbeat', actions: ['donate', 'impact'] }
			}

			if (slug.startsWith('minutes/')) {
				return {
					heading: 'More contributor syncs',
					actions: ['minutes', 'discuss'],
					sequences: [{ links: neighbors(meetings, href) }],
				}
			}

			if (slug.startsWith('grants')) {
				return { heading: 'How Walletbeat is funded', actions: ['governance', 'donate'] }
			}

			if (slug !== '' && slug !== 'minutes') {
				return { heading: 'More about Walletbeat governance', actions: ['governance'] }
			}

			return { heading: 'Have a question for contributors?', actions: ['discuss'] }
		case 'docs':
			if (slug === 'wallet-testing' || slug.startsWith('wallet-testing/')) {
				return {
					heading: 'Try the tests yourself',
					actions: ['playground', 'contribute', slug === 'wallet-testing' ? 'docs' : 'testing'],
				}
			}

			switch (slug) {
				case 'contribute/wallet-data':
				case 'contribute/ui':
					return { heading: 'Ready to share your changes?', actions: ['pullRequest', 'discuss'] }
				case 'contribute/setup':
					return { heading: 'Find a task', actions: ['issues', 'guides'] }
				case 'contribute':
					return {
						heading: 'Wallet watchers wanted',
						description: 'Help check how wallets work. Pick an issue or ask where to start.',
						actions: ['issues', 'discuss'],
					}
				case 'css-attribute-authoring':
					return { heading: 'More developer guides', actions: ['docs'] }
				case 'questionnaire':
					return { heading: 'Share your wallet details', actions: ['contribute', 'discuss'] }
				case 'features':
					return {
						heading: 'How do features affect ratings?',
						actions: ['methodology', 'contribute'],
					}
				default:
					return { heading: 'Try a wallet test', actions: ['playground', 'contribute'] }
			}
	}
}
