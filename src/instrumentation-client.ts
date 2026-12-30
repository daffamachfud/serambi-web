import * as Sentry from '@sentry/nextjs'

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim()
const produksi = process.env.NODE_ENV === 'production'

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  tracesSampleRate: produksi ? 0.1 : 1,
  dataCollection: { userInfo: false },
  integrations: [Sentry.replayIntegration()],
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1,
})

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
