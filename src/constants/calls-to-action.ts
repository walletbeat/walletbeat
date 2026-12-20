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
import {
	walletOrderId,
	walletOrders,
	type WalletScope,
	walletScope,
	walletScopes,
} from '@/utils/wallet-browse'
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
	stageOverview: { href: '#top', label: 'Stage overview', icon: 'stages' },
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
	description: string
	actions: NonEmptyArray<keyof typeof actions>
	shortcuts?: (keyof typeof actions | Neighbor)[]
	wallets?: {
		label: string
		orders: { id: string; label: string; description: string; links: Neighbor[] }[]
	}[]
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
		wallet: entries.toSorted((a, b) => a.label.localeCompare(b.label)),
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

export function ratingsCallToAction(type?: WalletType): CallToAction {
	return {
		heading: 'What the ratings mean',
		description:
			'Walletbeat scores wallets from recorded feature data. See how scoring works, or contribute the data behind a rating.',
		actions: ['methodology', 'contribute'],
		shortcuts: type
			? walletTypes.items.filter(other => other !== type && walletLists[other].entries.length > 0)
			: ['docs'],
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
	const scopes: WalletScope[] = []

	if (entries.length > 1) {
		scopes.push('all')
	}

	if (scope !== 'all' && entries.some(entry => entry.scope === scope && entry.href !== href)) {
		scopes.push(scope)
	}

	return {
		heading: 'Compare this wallet',
		description: `See how ${wallet.metadata.displayName} compares with other wallets of its type, or contribute feature data for it.`,
		actions: [...types, 'contribute'],
		wallets: scopes.map(group => ({
			label: walletScopes[group],
			orders: orders.map(({ order, entries }) => {
				const id = walletOrderId(order, group)
				const matches = group === 'all' ? entries : entries.filter(entry => entry.scope === group)

				return {
					id,
					label: order.label,
					description: order.description,
					links: neighbors(matches, href).map(link => ({ ...link, href: link.href + '#' + id })),
				}
			}),
		})),
	}
}

const trackers = Object.values(eips).map(eip => ({
	href: getEipTrackerUrl(eip),
	label: eipShortLabel(eip),
}))

export function trackerCallToAction(number: EipNumber): CallToAction {
	return {
		heading: 'Keep support data current',
		description:
			'Wallet support for this standard is recorded here. Send an update when it changes, or see other tracked standards.',
		actions: ['contribute', 'standards'],
		shortcuts: neighbors(trackers, getEipTrackerUrl(number)),
	}
}

const meetings = collectionPages
	.flatMap(flattenCollectionPages)
	.filter(page => page.href.startsWith(actions.minutes.href) && page.source.kind === 'markdown')
	.map(({ href, slug }) => ({ href, label: slug.slice(slug.lastIndexOf('/') + 1) }))

export function collectionCallToAction({ collection, slug, href }: CollectionPage): CallToAction {
	switch (collection) {
		case 'about':
			if (slug === 'impact') {
				return {
					heading: 'What wallets changed',
					description:
						'Wallet teams have fixed issues after Walletbeat published its findings and tests. Contribute data or support the work.',
					actions: ['contribute', 'donate'],
					shortcuts: ['about'],
				}
			}

			if (slug === 'social-proof') {
				return {
					heading: 'Wall of love',
					description:
						'Wallet teams, researchers, and users have mentioned Walletbeat in public posts. See what the work led to.',
					actions: ['about'],
					shortcuts: ['impact'],
				}
			}

			if (slug === 'mission') {
				return {
					heading: 'Why Walletbeat exists',
					description:
						'Walletbeat brings Ethereum security, privacy, self-custody, and openness to the wallet layer. Contribute data, test wallets, or support the project.',
					actions: ['contribute', 'donate'],
					shortcuts: ['about', 'testing'],
				}
			}

			return {
				heading: 'Get involved',
				description:
					'Walletbeat is an open project that rates wallets from verifiable data. Contribute data, test wallets, or support the work.',
				actions: ['contribute', 'donate'],
				shortcuts: ['testing'],
			}
		case 'governance': {
			if (slug === 'treasury') {
				return {
					heading: 'Where the funds go',
					description:
						'Walletbeat publishes its addresses and operating history, including expenses. Support the work or see what it produced.',
					actions: ['donate', 'impact'],
					shortcuts: ['governance'],
				}
			}

			if (slug === 'minutes' || slug.startsWith('minutes/')) {
				const isMinutesPage = slug.startsWith('minutes/')

				return {
					heading: 'Contributor syncs',
					description: isMinutesPage
						? 'Walletbeat contributors record their discussions in these notes. Read another sync or join the discussion.'
						: 'Walletbeat contributors record their discussions in these notes. Join the discussion.',
					actions: isMinutesPage ? ['discuss', 'minutes'] : ['discuss'],
					shortcuts: isMinutesPage ? neighbors(meetings, href) : ['governance'],
				}
			}

			if (slug.startsWith('grants')) {
				return {
					heading: 'How Walletbeat is funded',
					description:
						'Grant applications and reports record the funding behind Walletbeat. Browse other governance documents or support the work.',
					actions: ['governance', 'donate'],
				}
			}

			if (slug.startsWith('roadmap')) {
				return {
					heading: 'What Walletbeat plans next',
					description: 'Annual roadmaps set out the objectives Walletbeat works toward.',
					actions: ['governance'],
				}
			}

			if (slug.startsWith('decisions')) {
				return {
					heading: 'Governance decisions',
					description:
						'Walletbeat records policy decisions, such as hosting and contributor travel, in these documents.',
					actions: ['governance'],
				}
			}

			if (slug.startsWith('communications')) {
				return {
					heading: 'Talking with wallet teams',
					description:
						'Walletbeat publishes the policy it follows when contacting wallet teams and the channels it uses for those conversations.',
					actions: ['governance'],
				}
			}

			return {
				heading: 'How Walletbeat is run',
				description:
					'Decisions, grants, sync notes, roadmaps, communications, and treasury records are published here. Join the discussion to weigh in.',
				actions: ['discuss'],
			}
		}
		case 'docs':
			if (slug === 'wallet-testing' || slug.startsWith('wallet-testing/')) {
				return {
					heading: 'Test a wallet',
					description:
						'These guides show how to check wallet behavior against Walletbeat criteria. Try the playground or ask contributors for help.',
					actions: ['contribute', 'discuss'],
					shortcuts: [slug === 'wallet-testing' ? 'docs' : 'testing', 'playground'],
				}
			}

			switch (slug) {
				case 'contribute/wallet-data':
					return {
						heading: 'Add wallet data',
						description:
							'Test a wallet or read its code, then record what you find as objective feature data. Ask contributors for help before opening a pull request.',
						actions: ['pullRequest', 'discuss'],
						shortcuts: ['guides'],
					}
				case 'contribute/ui':
					return {
						heading: 'Improve the site',
						description:
							'Some attribute details need custom UI components. Send changes for review or ask other contributors for help.',
						actions: ['pullRequest', 'discuss'],
						shortcuts: ['guides'],
					}
				case 'contribute/setup':
					return {
						heading: 'Start contributing',
						description:
							'Set up a development copy of the site, then pick an issue or ask the community about an idea.',
						actions: ['issues', 'discuss'],
						shortcuts: ['guides'],
					}
				case 'contribute':
					return {
						heading: 'Help rate wallets',
						description:
							'Walletbeat needs objective data on how wallets behave. Pick a task, or ask the community where to start.',
						actions: ['issues', 'discuss'],
						shortcuts: ['docs'],
					}
				case 'css-attribute-authoring':
					return {
						heading: 'Write CSS attributes',
						description:
							'Read the authoring method before changing CSS attributes. CSS annotations own each attribute API.',
						actions: ['docs'],
					}
				case 'questionnaire':
					return {
						heading: 'Send us your wallet details',
						description:
							'Wallet teams can fill out this form to give Walletbeat the basic information it needs to rate their wallet.',
						actions: ['contribute', 'discuss'],
						shortcuts: ['docs'],
					}
				case 'features':
					return {
						heading: 'What Walletbeat records',
						description:
							'Ratings come from feature data. See which wallet feature types Walletbeat defines, or contribute values for a wallet.',
						actions: ['methodology', 'contribute'],
						shortcuts: ['docs'],
					}
				default:
					return {
						heading: 'Put the guides to work',
						description: 'Test a wallet in the playground, then contribute what you find.',
						actions: ['playground', 'contribute'],
					}
			}
	}
}
