import type { Entity, WalletDeveloper } from '@/schema/entity'

export const walletchanEntity: WalletDeveloper = {
	id: 'walletchan',
	name: 'WalletChan',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: false,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: false,
		offchainDataProvider: true,
		securityAuditor: false,
		transactionBroadcastProvider: true,
		walletDeveloper: true,
	},
	crunchbase: { type: 'NO_CRUNCHBASE_URL' },
	farcaster: { type: 'NO_FARCASTER_PROFILE' },
	icon: 'NO_ICON',
	jurisdiction: { type: 'UNKNOWN' },
	linkedin: { type: 'NO_LINKEDIN_URL' },
	privacyPolicy:
		'https://github.com/walletchan/walletchan/blob/9a39eccbeaf1b5531cbaf9fe4051aae3cb58d9d4/PRIVACY_POLICY.md#L36-L76',
	repoUrl: 'https://github.com/walletchan/walletchan',
	twitter: 'https://x.com/walletchan_',
	url: 'https://walletchan.com',
}

export const walletchanConfiguredRpcProviders: Entity = {
	id: 'walletchanConfiguredRpcProviders',
	name: 'Configured RPC providers',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: true,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: true,
		offchainDataProvider: false,
		securityAuditor: false,
		transactionBroadcastProvider: true,
		walletDeveloper: false,
	},
	crunchbase: {
		type: 'NO_CRUNCHBASE_URL',
	},
	farcaster: {
		type: 'NO_FARCASTER_PROFILE',
	},
	icon: 'NO_ICON',
	jurisdiction: {
		type: 'UNKNOWN',
	},
	linkedin: {
		type: 'NO_LINKEDIN_URL',
	},
	privacyPolicy: {
		type: 'NO_PRIVACY_POLICY',
	},
	repoUrl: {
		type: 'NO_REPO',
	},
	twitter: {
		type: 'NO_TWITTER_URL',
	},
	url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/constants/externalUrls.ts#L196-L231',
}

export const walletchanPrivacyRelayers: Entity = {
	id: 'walletchanPrivacyRelayers',
	name: 'Fast Relay and Cloaked Relay',
	legalName: 'NOT_A_LEGAL_ENTITY',
	type: {
		chainDataProvider: false,
		corporate: false,
		dataBroker: false,
		exchange: false,
		infrastructureProvider: true,
		offchainDataProvider: true,
		securityAuditor: false,
		transactionBroadcastProvider: false,
		walletDeveloper: false,
	},
	crunchbase: {
		type: 'NO_CRUNCHBASE_URL',
	},
	farcaster: {
		type: 'NO_FARCASTER_PROFILE',
	},
	icon: 'NO_ICON',
	jurisdiction: {
		type: 'UNKNOWN',
	},
	linkedin: {
		type: 'NO_LINKEDIN_URL',
	},
	privacyPolicy: {
		type: 'NO_PRIVACY_POLICY',
	},
	repoUrl: {
		type: 'NO_REPO',
	},
	twitter: {
		type: 'NO_TWITTER_URL',
	},
	url: 'https://github.com/walletchan/walletchan/blob/2ae14a166caf2fe0bf8eb96cc38725d89ecddd44/apps/extension/src/chrome/privacy/deployment/mainnetManifest.ts#L50-L60',
}
