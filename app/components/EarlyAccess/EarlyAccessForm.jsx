'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { trackCtaClick, trackWaitlistSubmit } from '@/lib/analytics';
import { buildWaitlistPayload, isValidEmail, submitWaitlist } from '@/lib/waitlist';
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
    if (status === 'submitting') return;

    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setStatus('invalid');
      return;
    }

    setStatus('submitting');
    trackWaitlistSubmit(location, pathname);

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
      const response = await submitWaitlist(payload, { signal: AbortSignal.timeout(12000) });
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
      if (!response.ok) {
        setStatus('error');
        return;
      }
      setStatus('success');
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

  const pending = status === 'submitting';

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-busy={pending}>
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
        disabled={pending}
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
        Company
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </label>
      <button className={styles.submit} type="submit" disabled={pending} aria-busy={pending}>
        {pending ? 'Sending…' : 'Get early access'}
      </button>
      {status === 'invalid' ? (
        <p className={styles.error} id={errorId} role="alert">Enter a valid email address.</p>
      ) : null}
      {status === 'error' ? (
        <p className={styles.error} id={errorId} role="alert">Couldn&apos;t send that. Try again.</p>
      ) : null}
      <p className={styles.note} id={noteId}>
        We&apos;ll email you when early access opens. No spam.{' '}
        <Link href="/privacy">Privacy</Link>
      </p>
    </form>
  );
}
