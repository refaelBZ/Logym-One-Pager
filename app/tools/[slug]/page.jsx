import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '../../components/blog/Breadcrumbs';
import CtaBlock from '../../components/blog/CtaBlock';
import Faq from '../../components/blog/Faq';
import JsonLd from '../../components/blog/JsonLd';
import { CTA_LOCATION } from '@/lib/analytics';
import { breadcrumbSchema, faqSchema, webApplicationSchema } from '@/lib/schema';
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT, SITE_NAME } from '@/lib/site';
import { getTool, TOOLS } from '@/lib/tools/catalog';
import { LIFTS, LEVELS, THRESHOLDS } from '@/lib/tools/strength-standards';
import ReferenceTables from '../ReferenceTables';
import ToolCalculator from '../ToolCalculator';
import styles from '../tools.module.scss';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  const canonical = `/tools/${tool.slug}`;
  const pageTitle = tool.metaTitle ?? tool.title;

  return {
    title: pageTitle,
    description: tool.description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      url: canonical,
      title: `${pageTitle} | ${SITE_NAME}`,
      description: tool.description,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: DEFAULT_OG_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | ${SITE_NAME}`,
      description: tool.description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

function titleCase(value) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StandardsTable() {
  return (
    <details className={styles.referenceDetails}>
      <summary>Full standards table</summary>
      <div className={styles.scrollTable}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Table</th>
                <th>Lift</th>
                {LEVELS.map((level) => (
                  <th key={level}>{titleCase(level)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {['male', 'female'].flatMap((sex) => LIFTS.map((lift) => (
                <tr key={`${sex}-${lift.id}`}>
                  <td>{titleCase(sex)}</td>
                  <td>{titleCase(lift.label)}</td>
                  {THRESHOLDS[sex][lift.id].map((cutoff) => (
                    <td key={cutoff}>{cutoff}</td>
                  ))}
                </tr>
              )))}
            </tbody>
          </table>
        </div>
        <p className={styles.swipeCue}>Swipe</p>
      </div>
    </details>
  );
}

export default async function ToolPage({ params }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Tools', path: '/tools' },
    { name: tool.title },
  ];

  return (
    <div className={`${styles.wrap} ${styles.page} ${styles.toolPage}`}>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqSchema(tool.faq)} />
      <JsonLd data={webApplicationSchema({
        name: tool.title,
        description: tool.description,
        path: `/tools/${tool.slug}`,
      })}
      />
      <Link className={styles.backLink} href="/tools">{'< Tools'}</Link>
      <div className={styles.desktopCrumbs}>
        <Breadcrumbs items={crumbs} />
      </div>
      <h1 className={styles.title}>{tool.title}</h1>
      <p className={styles.intro}>{tool.description}</p>
      <div className={styles.stage}>
        <section className={`${styles.section} ${styles.howTo}`} aria-labelledby="how-to-use">
          <h2 id="how-to-use" className={styles.sectionTitle}>How to use it</h2>
          <ol className={styles.steps}>
            {tool.howTo.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
        <div className={styles.calculatorSlot}>
          <ToolCalculator slug={tool.slug} />
        </div>
      </div>
      <ReferenceTables slug={tool.slug} />
      <section className={styles.section} aria-labelledby="how-calculated">
        <h2 id="how-calculated" className={styles.sectionTitle}>How it is calculated</h2>
        <ul className={styles.method}>
          {tool.method.map((line) => <li key={line}>{line}</li>)}
        </ul>
        {tool.slug === 'strength-standards-calculator' ? (
          <>
            <StandardsTable />
            <p className={styles.note}>
              Relative strength is commonly measured as the weight lifted divided by bodyweight.
              Peer-reviewed studies of competitive powerlifters report strength this way (
              <a href="https://pubmed.ncbi.nlm.nih.gov/39060209/" rel="noopener noreferrer" target="_blank">
                van den Hoek et al., 2024
              </a>
              ). Our levels are round estimates for general lifters, not values taken from these studies.
              A fixed bodyweight ratio is a simple comparison, but relative strength tends to decline as
              bodyweight rises, so the same ratio is not equally attainable at every bodyweight (
              <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13582683/" rel="noopener noreferrer" target="_blank">
                Montenegro et al., 2026
              </a>
              ).
            </p>
          </>
        ) : null}
      </section>
      <Faq items={tool.faq} />
      <section className={styles.section} aria-labelledby="related-guides">
        <h2 id="related-guides" className={styles.sectionTitle}>Related guides</h2>
        <ul className={styles.related}>
          {tool.related.map((post) => (
            <li key={post.href}>
              <Link href={post.href}>{post.title}</Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBlock location={CTA_LOCATION.toolPage}>{tool.cta}</CtaBlock>
      <p className={styles.note}>This is a training estimate, not medical advice.</p>
    </div>
  );
}
