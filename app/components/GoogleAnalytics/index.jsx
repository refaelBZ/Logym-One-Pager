import { shouldIncludeGaSnippet } from '@/lib/analytics';
import GoogleAnalyticsLoader from './GoogleAnalyticsLoader';

// Server gate: VERCEL_ENV is not available in the browser.
export default function GoogleAnalytics() {
  if (!shouldIncludeGaSnippet()) return null;
  return <GoogleAnalyticsLoader />;
}
