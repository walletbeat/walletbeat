import { oneInchEntity } from '@/data/entities/1inch'
import { ackee } from '@/data/entities/ackee'
import { alphabet } from '@/data/entities/alphabet'
import { ambireEntity } from '@/data/entities/ambire'
import { andrei0x309 } from '@/data/entities/andrei0x309'
import { apple } from '@/data/entities/apple'
import { buidlGuidl } from '@/data/entities/buidlguidl'
import { cakeLabs } from '@/data/entities/cake-labs'
import { citrea } from '@/data/entities/citrea'
import { cloakedTechnologies } from '@/data/entities/cloaked'
import { cloudflare } from '@/data/entities/cloudflare'
import { cloudinary } from '@/data/entities/cloudinary'
import { club48 } from '@/data/entities/club48'
import { coingeckoService } from '@/data/entities/coingecko-service'
import { consensys } from '@/data/entities/consensys'
import { deBank } from '@/data/entities/debank'
import { edgeEntity } from '@/data/entities/edge'
import { exodusEntity } from '@/data/entities/exodus'
import { flashbots } from '@/data/entities/flashbots'
import { github } from '@/data/entities/github'
import { gridplus } from '@/data/entities/gridplus'
import { hyperFoundation } from '@/data/entities/hyper-foundation'
import { libertySwap } from '@/data/entities/liberty-swap'
import { monad } from '@/data/entities/monad'
import { myEtherWallet } from '@/data/entities/myetherwallet'
import { quicknode } from '@/data/entities/quicknode'
import { rainbow } from '@/data/entities/rainbow'
import { relayService } from '@/data/entities/relay-service'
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
import {
	bankrService,
	ensLimoService,
	fastRelayService,
	fourbyteService,
	gnsGatewayService,
	privacyAssociationService,
	reownService,
	safeService,
	sourcifyService,
	walletchanConfiguredRpcProviders,
	walletchanPrivacyRelayers,
	web3GatewayService,
} from '@/data/entities/walletchan-services'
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
	bankrService,
	buidlGuidl,
	cakeLabs,
	citrea,
	cloakedTechnologies,
	cloudflare,
	cloudinary,
	club48,
	coingeckoService,
	consensys,
	debank: deBank,
	edge: edgeEntity,
	ensLimoService,
	exodus: exodusEntity,
	fastRelayService,
	flashbots,
	fourbyteService,
	github,
	gnsGatewayService,
	gridplus,
	hyperFoundation,
	libertySwap,
	monad,
	myEtherWallet,
	privacyAssociationService,
	quicknode,
	rainbow,
	relayService,
	reownService,
	rightToPrivacyFoundation,
	rudderstack,
	safeService,
	segment,
	sentry,
	shapeshift: shapeshiftDao,
	sonicLabs,
	sourcifyService,
	thesis,
	triamazikamno,
	trustWallet,
	uniswapLabs,
	walletbeat,
	walletchan: walletchanEntity,
	walletchanConfiguredRpcProviders,
	walletchanPrivacyRelayers,
	web3GatewayService,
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
