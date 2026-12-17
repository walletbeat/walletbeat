import type { WithRef } from '@/schema/reference'

import type { Support } from '../support'

/**
 * Support for creating and sending EIP-8141 frame transactions.
 *
 * To test: send a transaction from the wallet, look it up in a block explorer,
 * and check whether its type is the EIP-8141 frame transaction type.
 */
export type FrameTransactionSupport = WithRef<Support>
