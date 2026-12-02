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

  function onSubmit(event) {
    event.preventDefault();

    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setStatus('invalid');
      return;
    }

    setStatus('success');
    trackWaitlistSubmit(location, pathname);

    if (company) return;

    const payload = buildWaitlistPayload({
      email: trimmed,
      source: location,
      page: pathname,
      company: '',
      search: window.location.search,
    });

    submitWaitlist(payload)
      .then(async (response) => {
        if (response.status !== 400) return;
        let body = null;
        try {
          body = await response.json();
        } catch {
          body = null;
        }
        if (body?.error === 'invalid_email') setStatus('invalid');
      })
      .catch(() => {});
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
        value={email}
        aria-invalid={status === 'invalid'}
        aria-describedby={status === 'invalid' ? `${errorId} ${noteId}` : noteId}
        onFocus={markOpened}
        onChange={(event) => {
          setEmail(event.target.value);
          if (status === 'invalid') setStatus('idle');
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
      <button className={styles.submit} type="submit">Get early access</button>
      {status === 'invalid' ? (
        <p className={styles.error} id={errorId} role="alert">Enter a valid email address.</p>
      ) : null}
      <p className={styles.note} id={noteId}>
        We&apos;ll email you when early access opens. No spam.{' '}
        <Link href="/privacy">Privacy</Link>
      </p>
    </form>
  );
}
