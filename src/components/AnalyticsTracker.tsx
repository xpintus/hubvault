import { getRouteMetadata, isKnownBrowserRoute, RouterType, trackPageView } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface AnalyticsTrackerProps {
  routerType: RouterType;
}

const ROUTE_TRACK_DELAY_MS = 60;

export default function AnalyticsTracker({ routerType }: AnalyticsTrackerProps) {
  const location = useLocation();
  const { loading } = useAuth();

  useEffect(() => {
    const metadata = getRouteMetadata(location.pathname);

    if (metadata.isRedirectOnly) return;
    if (routerType === 'browser' && !isKnownBrowserRoute(location.pathname)) return;
    if (metadata.isAuthGated && loading) return;

    // Short delay coalesces synchronous <Navigate replace /> redirects,
    // React StrictMode double-mounts, and allows Helmet to update document.title.
    const timer = window.setTimeout(() => {
      trackPageView(location.pathname, location.search, routerType);
    }, ROUTE_TRACK_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [location.pathname, location.search, loading, routerType]);

  return null;
}
