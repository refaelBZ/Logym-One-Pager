'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { trackCtaClick, trackWaitlistSubmit } from '@/lib/analytics';
import { PRIVACY_EMAIL } from '@/lib/legal';
import { buildWaitlistPayload, isValidEmail, submitWaitlist } from '@/lib/waitlist';
import buttonStyles from '@/app/components/Button/style.module.scss';
import styles from './style.module.scss';

export default function EarlyAccessForm({ location, layout = 'inline' }) {
  const pathname = usePathname() || '/';
  const emailId = useId();
  const noteId = useId();
  const errorId = useId();
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState('idle');
  const [opened, setOpened] = useState(false);

  function markOpened() {
    if (opened || layout !== 'inline') return;
    setOpened(true);
    trackCtaClick(location, pathname);
  }

  async function onSubmit(event) {
    event.preventDefault();

    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setStatus('invalid');
      return;
    }

    setStatus('sending');

    if (company) {
      setStatus('success');
      return;
    }

    const payload = buildWaitlistPayload({
      email: trimmed,
      source: location,
      page: pathname,
      company: '',
      search: window.location.search,
    });

    try {
      const response = await submitWaitlist(payload);
      if (response.ok) {
        trackWaitlistSubmit(location, pathname);
        setStatus('success');
        return;
      }
      if (response.status === 400) {
        let body = null;
        try {
          body = await response.json();
        } catch {
          body = null;
        }
        if (body?.error === 'invalid_email') {
          setStatus('invalid');
          return;
        }
      }
      setStatus('error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <p className={styles.success} role="status">
        <svg className={styles.successMark} aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
          <circle cx="10" cy="10" r="10" />
          <path d="M5.5 10.2 8.4 13.1 14.5 7" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        You&apos;re on the list.
      </p>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <label className={styles.label} htmlFor={emailId}>Email</label>
      <input
        id={emailId}
        className={styles.input}
        type="email"
        name="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="send"
        maxLength={254}
        required
        disabled={status === 'sending'}
        value={email}
        aria-invalid={status === 'invalid'}
        aria-describedby={status === 'invalid' || status === 'error' ? `${errorId} ${noteId}` : noteId}
        onFocus={markOpened}
        onChange={(event) => {
          setEmail(event.target.value);
          if (status === 'invalid' || status === 'error') setStatus('idle');
        }}
      />
      <label className={styles.honeypot} aria-hidden="true">
        Leave this empty
        <input
          type="text"
          name="lg_hp"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </label>
      <p className={styles.reassurance}>No spam. To unsubscribe, email {PRIVACY_EMAIL}.</p>
      <button className={`${buttonStyles.button} ${buttonStyles.block} ${styles.submit}`} type="submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>
        {status === 'sending' ? 'Sending...' : 'Join the waitlist'}
      </button>
      {status === 'invalid' ? (
        <p className={styles.error} id={errorId} role="alert">Enter a valid email address.</p>
      ) : null}
      {status === 'error' ? (
        <p className={styles.error} id={errorId} role="alert">Couldn&apos;t send that. Try again.</p>
      ) : null}
      <p className={styles.note} id={noteId}>
        We&apos;ll email you when early access opens.{' '}
        <Link href="/privacy">Privacy</Link>
      </p>
    </form>
  );
}
