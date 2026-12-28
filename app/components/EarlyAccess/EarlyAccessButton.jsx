'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { trackCtaClick } from '@/lib/analytics';
import EarlyAccessDialog from './EarlyAccessDialog';

export default function EarlyAccessButton({ location, className, children = 'Join the waitlist' }) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          trackCtaClick(location, pathname);
          setOpen(true);
        }}
      >
        {children}
      </button>
      {open ? <EarlyAccessDialog location={location} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
