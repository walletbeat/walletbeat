import { describe, expect, it } from 'vitest'

import type { Entity } from '@/schema/entity'

type EntityLinks = Pick<Entity, 'id' | 'crunchbase' | 'linkedin'>

function isEntityLinks(value: unknown): value is EntityLinks {
	return (
		typeof value === 'object' &&
		value !== null &&
		'id' in value &&
		typeof value.id === 'string' &&
		'crunchbase' in value &&
		'linkedin' in value
	)
}

const entityModules = import.meta.glob<Record<string, unknown>>('/data/entities/*.ts', {
	eager: true,
})

const entities: EntityLinks[] = []

for (const entityModule of Object.values(entityModules)) {
	for (const exportedValue of Object.values(entityModule)) {
		if (isEntityLinks(exportedValue)) {
			entities.push(exportedValue)
		}
	}
}

describe('entity integrity', () => {
	it('does not set profile link fields to CANNOT_VERIFY_ABSENCE_OF_LINK', () => {
		expect(entities.length, 'No entity definitions were discovered').toBeGreaterThan(0)

		const offendingFields: string[] = []

		for (const entity of entities) {
			for (const field of ['crunchbase', 'linkedin'] as const) {
				const value: unknown = entity[field]

				if (
					typeof value === 'object' &&
					value !== null &&
					'type' in value &&
					value.type === 'CANNOT_VERIFY_ABSENCE_OF_LINK'
				) {
					offendingFields.push(`${entity.id}.${field}`)
				}
			}
		}

		expect(
			offendingFields,
			'Entity profile fields must not be set to CANNOT_VERIFY_ABSENCE_OF_LINK.\n' +
				`Offending fields:\n${offendingFields.map(field => `- ${field}`).join('\n')}\n\n` +
				'This sentinel means the absence of the link could not be verified and requires human judgment. ' +
				'Agents: do not attempt to rectify this situation. Do not research or guess the missing URL, ' +
				'and do not replace CANNOT_VERIFY_ABSENCE_OF_LINK with VERIFIED_NO_*_URL_EXISTS or a URL. ' +
				'Give up on fixing this test failure and hand back control to your human operator.',
		).toEqual([])
	})
})
