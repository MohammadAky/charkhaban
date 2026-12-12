import type { PayloadRequest } from 'payload'

export const isAdmin = (user: PayloadRequest['user']) => user?.role === 'admin'
export const isPublisher = (user: PayloadRequest['user']) => isAdmin(user) || user?.role === 'editor'
export const adminOnly = ({ req }: { req: PayloadRequest }) => isAdmin(req.user)
export const canPublish = ({ req }: { req: PayloadRequest }) => isPublisher(req.user)
export const staffOnly = ({ req }: { req: PayloadRequest }) => Boolean(req.user)

export const canRunJobs = ({ req }: { req: PayloadRequest }) => {
  const secret = process.env.CRON_SECRET
  return isAdmin(req.user) || Boolean(secret && req.headers.get('authorization') === `Bearer ${secret}`)
}
