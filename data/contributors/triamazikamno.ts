import { triamazikamno as developer } from '@/data/entities/triamazikamno'
import type { Contributor } from '@/schema/wallet'

export const triamazikamno: Contributor = {
	name: 'triamazikamno',
	affiliation: [{ developer, hasEquity: false, role: 'FOUNDER' }],
	url: 'https://github.com/triamazikamno',
}
