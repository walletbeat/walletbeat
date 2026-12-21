/** Set of icons mapped to their emoji. */
export const wbIconEmojiSequences = {
	about: 'ℹ️',
	account_abstraction: '👤',
	account_portability: '🧳',
	account_recovery: '🛟',
	account_type: '🪪',
	account_unruggability: '🪚',
	address_resolution: '📇',
	app_isolation: '🏝️',
	browser_integration: '🌐',
	bug: '🐞',
	by_rating: '⭐',
	by_wallet: '👛',
	chain_abstraction: '🌉',
	chain_verification: '⚓',
	checklist: '📋',
	code_repository: '🐙',
	contribute: '🤝',
	dark_light_mode: '🌗',
	discuss: '💬',
	donation: '🎁',
	duress_resistance: '🔧',
	ecosystem: '🌳',
	eip_trackers: '📌',
	faq: '❓',
	fee_transparency: '💸',
	flower: '✿',
	free_and_open_source_license: '❤️',
	funding_transparency: '💰',
	graduate: '🎓',
	hardware_wallet_interoperability: '🧱',
	hardware_wallet_support: '🗝️',
	l1_provider_independence: '🏠',
	multi_address_privacy: '🖇️',
	newsletter: '📰',
	orderflow_transparency: '🔀',
	passkey_verification: '🫆',
	permissions_management: '🔑',
	poo: '💩',
	privacy: '😎',
	privacy_hygiene: '🧼',
	private_token_transfers: '📨',
	question_mark: '❔',
	release_process_transparency: '📦',
	repository: '🐱',
	scam_prevention: '🚨',
	security: '🔒',
	security_audits: '📜',
	self_sovereignty: '🏰',
	sharpener: '✏️',
	stage_0: '🌱',
	stage_0_5: '🌿',
	stage_1: '🪴',
	stage_2: '🌾',
	stage_none: '🏜️',
	stages: '🌸',
	transaction_batching: '🧺',
	transaction_inclusion: '📡',
	transaction_legibility: '🧾',
	transparency: '🕵️',
	user_privacy: '🕶️',
	walkaway_test: '🚶',
	wallet_address_privacy: '🔗',
	wallet_browser: '🧩',
	wallet_desktop: '🖥️',
	wallet_embedded: '🧬',
	wallet_hardware: '📟',
	wallet_mobile: '📱',
	wallet_software: '💻',
	wallet_test: '🧪',
} as const

/** Icon ID for WBIcon. */
export type WBIconID = keyof typeof wbIconEmojiSequences

/** Emoji of a WBIcon, the form in which content refers to an icon. */
export type WBIconEmoji = (typeof wbIconEmojiSequences)[WBIconID]

/** The icon ID rendered for each WBIcon emoji. */
export const wbIconIDsByEmoji: ReadonlyMap<string, WBIconID> = new Map(
	Object.entries(wbIconEmojiSequences).map(([id, emoji]) => [emoji, id]),
)

/** The wbicons data-icon variant markers. */
export const wbiconsMarkers = new Set(['wbicons-complex', 'wbicons-simple'])

/** Every valid WBIconID for the wbicons font. */
export const wbiconsIDs = new Set(Object.keys(wbIconEmojiSequences))

/** Icons that have only a single variant, mapped to that variant. */
export const knownSingleVariantIcons: Partial<Record<WBIconID, string>> = {
	bug: 'simple',
	by_rating: 'simple',
	by_wallet: 'simple',
	contribute: 'simple',
	eip_trackers: 'simple',
	flower: 'simple',
	poo: 'simple',
	stages: 'simple',
	discuss: 'complex',
	faq: 'complex',
	walkaway_test: 'complex',
}
