import type { Payload } from 'payload'

const MAX_BATCH_SIZE = 1_000

/** Delete expired inquiry throttling slots in a single bounded batch. */
export async function cleanupInquiryLimits(
  payload: Payload,
  now: Date = new Date(),
  batchSize = MAX_BATCH_SIZE,
): Promise<number> {
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > MAX_BATCH_SIZE) {
    throw new RangeError(`batchSize must be an integer between 1 and ${MAX_BATCH_SIZE}`)
  }

  const { docs } = await payload.find({
    collection: 'inquiry-limits',
    depth: 0,
    limit: batchSize,
    pagination: false,
    overrideAccess: true,
    where: { expiresAt: { less_than: now.toISOString() } },
    sort: 'expiresAt',
  })

  if (docs.length === 0) return 0

  const result = await payload.delete({
    collection: 'inquiry-limits',
    overrideAccess: true,
    where: { id: { in: docs.map(({ id }) => id) } },
  })

  return result.docs.length
}
