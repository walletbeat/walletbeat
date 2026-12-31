import type { Contributor } from '@/schema/wallet'

import { anyonyxTeam } from '../entities/anyonyx'

export const anyonyx: Contributor = {
	name: 'Anyonyx',
	affiliation: [
		{
			developer: anyonyxTeam,
			hasEquity: true,
			role: 'FOUNDER',
		},
	],
	url: 'https://github.com/Anyonyxhq',
}
