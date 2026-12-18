import { type Eip, EipPrefix, EipStatus } from '@/schema/eips'
import { variantEnum } from '@/schema/variants'

export const erc6538: Eip = {
	friendlyName: 'Stealth Meta-Address Registry',
	formalTitle: 'Stealth Meta-Address Registry',
	appliesTo: variantEnum.set,
	// "Move to Final" commit: https://github.com/ethereum/ERCs/commit/7cd433ae635636fd9ae2859c0e58a9c53881543b
	finalizedDate: '2024-06-25',
	icon: 'ICON_BOOK_OPEN',
	noteMarkdown: `
		This registry builds on [ERC-5564](https://eips.ethereum.org/EIPS/eip-5564).
		Wallets that support ERC-5564 but only accept pasted meta-addresses
		do not support this ERC.
	`,
	number: '6538',
	prefix: EipPrefix.ERC,
	status: EipStatus.FINAL,
	summaryMarkdown: `
		A canonical contract where users register stealth meta-addresses,
		directly or through a relayer using signatures. Anyone can then
		look up a recipient's stealth meta-address and use it to generate a
		stealth address for them.
	`,
	whyItMattersMarkdown: `
		Stealth addresses only work if a sender can find the recipient's
		stealth meta-address. A shared registry lets any wallet pay a user
		who registered in a different wallet, instead of each app keeping its
		own private list of meta-addresses.
	`,
}
