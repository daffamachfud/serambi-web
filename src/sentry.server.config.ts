import * as Sentry from '@sentry/nextjs'

const dsn =
  process.env.SENTRY_DSN?.trim() || process.env.NEXT_PUBLIC_SENTRY_DSN?.trim()
const produksi = process.env.NODE_ENV === 'production'

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  tracesSampleRate: produksi ? 0.1 : 1,
  dataCollection: { userInfo: false },
  _experiments: { agentSetupComplete: true },
})
