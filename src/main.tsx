import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { TDSMobileAITProvider } from '@toss/tds-mobile-ait'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { initAnalytics, trackPageView } from './shared/lib/analytics'
import { captureSharedTestId } from './shared/lib/sharedLink'
import './index.css'

initAnalytics()
// 인트로→발견 탭 replace 이동으로 쿼리가 사라지기 전에 공유 링크 정보를 잡아 둔다.
captureSharedTestId()

const router = createRouter({ routeTree })

router.subscribe('onResolved', ({ toLocation }) => {
  trackPageView(toLocation.href)
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TDSMobileAITProvider>
      <RouterProvider router={router} />
    </TDSMobileAITProvider>
  </StrictMode>,
)
