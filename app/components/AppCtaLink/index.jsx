'use client';

import EarlyAccessButton from '@/app/components/EarlyAccess/EarlyAccessButton';

export default function AppCtaLink({ location, className, children = 'Get early access' }) {
  return (
    <EarlyAccessButton location={location} className={className}>
      {children}
    </EarlyAccessButton>
  );
}
