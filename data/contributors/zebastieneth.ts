import type { Contributor } from '@/schema/wallet'

import { zerionEntity } from '../entities/zerion'

export const zebastieneth: Contributor = {
	name: 'zebastieneth',
	affiliation: [
		{
			developer: zerionEntity,
			hasEquity: true,
			role: 'EMPLOYEE',
		},
	],
	url: 'https://github.com/zebastieneth',
}
