'use client';

import EarlyAccessButton from '@/app/components/EarlyAccess/EarlyAccessButton';

export default function AppCtaLink({ location, className, children = 'Join the waitlist' }) {
  return (
    <EarlyAccessButton location={location} className={className}>
      {children}
    </EarlyAccessButton>
  );
}
