import { oneInchEntity } from '@/data/entities/1inch'
import { ackee } from '@/data/entities/ackee'
import { alphabet } from '@/data/entities/alphabet'
import { ambireEntity } from '@/data/entities/ambire'
import { andrei0x309 } from '@/data/entities/andrei0x309'
import { apple } from '@/data/entities/apple'
import { binance } from '@/data/entities/binance'
import { braveSoftware } from '@/data/entities/brave-software'
import { buidlGuidl } from '@/data/entities/buidlguidl'
import { cakeLabs } from '@/data/entities/cake-labs'
import { citrea } from '@/data/entities/citrea'
import { cloudflare } from '@/data/entities/cloudflare'
import { cloudinary } from '@/data/entities/cloudinary'
import { consensys } from '@/data/entities/consensys'
import { deBank } from '@/data/entities/debank'
import { edgeEntity } from '@/data/entities/edge'
import { exodusEntity } from '@/data/entities/exodus'
import { flashbots } from '@/data/entities/flashbots'
import { foxWalletEntity } from '@/data/entities/foxwallet'
import { github } from '@/data/entities/github'
import { hyperFoundation } from '@/data/entities/hyper-foundation'
import { libertySwap } from '@/data/entities/liberty-swap'
import { monad } from '@/data/entities/monad'
import { myEtherWallet } from '@/data/entities/myetherwallet'
import { oneKey } from '@/data/entities/onekey'
import { quicknode } from '@/data/entities/quicknode'
import { rainbow } from '@/data/entities/rainbow'
import { rightToPrivacyFoundation } from '@/data/entities/right-to-privacy-foundation'
import { rudderstack } from '@/data/entities/rudderstack'
import { segment } from '@/data/entities/segment'
import { sentry } from '@/data/entities/sentry'
import { shapeshiftDao } from '@/data/entities/shapeshift'
import { sonicLabs } from '@/data/entities/sonic-labs'
import { thesis } from '@/data/entities/thesis'
import { triamazikamno } from '@/data/entities/triamazikamno'
import { trustWallet } from '@/data/entities/trust-wallet'
import { uniswapLabs } from '@/data/entities/uniswap-labs'
import { walletbeat } from '@/data/entities/walletbeat'
import { walletchanEntity } from '@/data/entities/walletchan'
import { zengoEntity } from '@/data/entities/zengo'
import { zerionEntity } from '@/data/entities/zerion'
import type { Entity } from '@/schema/entity'

/**
 * Set of all entities.
 * If you add an Entity, also add it here by ID.
 */
export const allEntities = {
	'1inch': oneInchEntity,
	ackee,
	alphabet,
	ambire: ambireEntity,
	andrei0x309,
	apple,
	binance,
	braveSoftware,
	buidlGuidl,
	cakeLabs,
	citrea,
	cloudflare,
	cloudinary,
	consensys,
	debank: deBank,
	edge: edgeEntity,
	exodus: exodusEntity,
	flashbots,
	foxwallet: foxWalletEntity,
	github,
	hyperFoundation,
	libertySwap,
	monad,
	myEtherWallet,
	onekey: oneKey,
	quicknode,
	rainbow,
	rightToPrivacyFoundation,
	rudderstack,
	segment,
	sentry,
	shapeshift: shapeshiftDao,
	sonicLabs,
	thesis,
	triamazikamno,
	trustWallet,
	uniswapLabs,
	walletbeat,
	walletchan: walletchanEntity,
	zengo: zengoEntity,
	zerion: zerionEntity,
}

/** A valid Entity ID. */
export type EntityId = keyof typeof allEntities

/** Type predicate for EntityId. */
export function isValidEntityId(entityId: string): entityId is EntityId {
	return Object.prototype.hasOwnProperty.call(allEntities, entityId)
}

/** Assert that the given string is an entity ID. */
export function assertValidEntityId(entityId: string): EntityId {
	if (!isValidEntityId(entityId)) {
		throw new Error(`invalid entity ID: "${entityId}"`)
	}

	return entityId
}

/**
 * Look up an entity by ID.
 */
export function entityById(entityId: EntityId): Entity {
	const entity = allEntities[entityId]

	if (entity.id !== entityId) {
		throw new Error(`Mismatching entity ID: ${entity.id} != ${entityId}`)
	}

	return entity
}
