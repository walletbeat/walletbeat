import { ackee } from '@/data/entities/ackee'
import { alphabet } from '@/data/entities/alphabet'
import { ambireEntity } from '@/data/entities/ambire'
import { apple } from '@/data/entities/apple'
import { citrea } from '@/data/entities/citrea'
import { cloudflare } from '@/data/entities/cloudflare'
import { cloudinary } from '@/data/entities/cloudinary'
import { consensys } from '@/data/entities/consensys'
import { deBank } from '@/data/entities/debank'
import { flashbots } from '@/data/entities/flashbots'
import { github } from '@/data/entities/github'
import { horizontalSystems } from '@/data/entities/horizontal-systems'
import { hyperFoundation } from '@/data/entities/hyper-foundation'
import { monad } from '@/data/entities/monad'
import { quicknode } from '@/data/entities/quicknode'
import { rainbow } from '@/data/entities/rainbow'
import { rudderstack } from '@/data/entities/rudderstack'
import { segment } from '@/data/entities/segment'
import { sentry } from '@/data/entities/sentry'
import { sonicLabs } from '@/data/entities/sonic-labs'
import { trustWallet } from '@/data/entities/trust-wallet'
import { uniswapLabs } from '@/data/entities/uniswap-labs'
import { walletbeat } from '@/data/entities/walletbeat'
import { zerionEntity } from '@/data/entities/zerion'
import type { Entity } from '@/schema/entity'

/**
 * Set of all entities.
 * If you add an Entity, also add it here by ID.
 */
export const allEntities = {
	ackee,
	alphabet,
	ambire: ambireEntity,
	apple,
	citrea,
	cloudflare,
	cloudinary,
	consensys,
	debank: deBank,
	flashbots,
	github,
	horizontalSystems,
	hyperFoundation,
	monad,
	quicknode,
	rainbow,
	rudderstack,
	segment,
	sentry,
	sonicLabs,
	trustWallet,
	uniswapLabs,
	walletbeat,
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
