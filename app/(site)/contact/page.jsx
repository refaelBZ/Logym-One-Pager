import Link from 'next/link';
import LegalDocument from '@/app/components/LegalDocument';
import {
  OPERATOR_NAME,
  PRIVACY_EMAIL,
  SUPPORT_EMAIL,
} from '@/lib/legal';
import { legalMetadata } from '@/lib/legal-pages';

export const metadata = legalMetadata({
  title: 'Contact',
  description: 'Contact Logym support and privacy teams.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <LegalDocument
      title="Contact"
      description="Reach the Logym team for support, privacy requests, or accessibility feedback."
      showOperator
    >
      <h2>Support</h2>
      <p>
        Product help and account questions:{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
      </p>

      <h2>Privacy</h2>
      <p>
        Data-subject and privacy requests:{' '}
        <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>
      </p>
      <p>
        Related documents:{' '}
        <Link href="/privacy">Privacy Policy</Link>,{' '}
        <Link href="/cookies">Cookie Policy</Link>,{' '}
        <Link href="/terms">Terms of Service</Link>.
      </p>

      <h2>Operator</h2>
      <p>
        Logym is operated by <strong>{OPERATOR_NAME}</strong>. For formal
        correspondence, use the email addresses above. A postal mailing address
        is not published on this site.
      </p>
    </LegalDocument>
  );
}
